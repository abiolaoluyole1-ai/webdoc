import "server-only";
import { timedFetch } from "@/lib/scanner/fetcher";
import { assertPublicUrl } from "@/lib/scanner/safety";
import { createAdminClient } from "@/lib/supabase/admin";
import { alertHtml, sendEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://iblox-webdoc.vercel.app";

interface Monitor { id: string; user_id: string; name: string | null; url: string; interval_minutes: number; last_status: string | null }
interface CheckResult { is_up: boolean; status_code: number | null; response_ms: number | null; error: string | null }

async function probe(url: string): Promise<CheckResult> {
  try {
    await assertPublicUrl(url);
  } catch (e) {
    return { is_up: false, status_code: null, response_ms: null, error: (e as Error).message };
  }
  try {
    const { res, ms } = await timedFetch(url, { method: "GET", timeoutMs: 10000 });
    res.body?.cancel().catch(() => {});
    return { is_up: res.status < 400, status_code: res.status, response_ms: ms, error: res.status < 400 ? null : `HTTP ${res.status}` };
  } catch (e) {
    return { is_up: false, status_code: null, response_ms: null, error: (e as Error).name === "AbortError" ? "No response within 10 seconds" : "Couldn't connect" };
  }
}

/** Checks one monitor, records the result and opens/closes incidents (with emails). */
export async function checkMonitor(m: Monitor) {
  const db = createAdminClient();
  let r = await probe(m.url);
  if (!r.is_up) {
    // confirm before raising an alarm, to avoid false alerts from a single blip
    await new Promise((ok) => setTimeout(ok, 3000));
    r = await probe(m.url);
  }
  const now = new Date().toISOString();
  await db.from("wd_monitor_checks").insert({ monitor_id: m.id, ...r, checked_at: now });
  await db.from("wd_monitors").update({ last_status: r.is_up ? "up" : "down", last_checked_at: now, last_response_ms: r.response_ms }).eq("id", m.id);

  const { data: open } = await db.from("wd_incidents").select("id,started_at").eq("monitor_id", m.id).is("resolved_at", null).order("started_at", { ascending: false }).limit(1).maybeSingle();
  const label = m.name || new URL(m.url).hostname;
  const link = `${SITE}/monitors/${m.id}`;

  if (!r.is_up && !open) {
    const { data: inc } = await db.from("wd_incidents").insert({ monitor_id: m.id, cause: r.error }).select("id").single();
    const owner = await ownerOf(m.user_id);
    if (owner?.email && inc) {
      const sent = await sendEmail(owner, `🔴 ${label} is down`, alertHtml({
        title: `${label} is down`,
        color: "#cf3f3f",
        lines: [`We couldn't reach <b>${m.url}</b>.`, `Reason: ${r.error ?? "unknown"}.`, "We'll keep checking and email you as soon as it's back."],
        ctaUrl: link, ctaLabel: "See details",
      }), "down_alert");
      if (sent) await db.from("wd_incidents").update({ down_alert_sent: true }).eq("id", inc.id);
    }
  } else if (r.is_up && open) {
    await db.from("wd_incidents").update({ resolved_at: now }).eq("id", open.id);
    const mins = Math.max(1, Math.round((Date.now() - new Date(open.started_at).getTime()) / 60000));
    const owner = await ownerOf(m.user_id);
    if (owner?.email) {
      const sent = await sendEmail(owner, `✅ ${label} is back up`, alertHtml({
        title: `${label} is back up`,
        color: "#08734f",
        lines: [`<b>${m.url}</b> is responding again${r.response_ms ? ` (${r.response_ms} ms)` : ""}.`, `It was down for about ${mins} minute${mins === 1 ? "" : "s"}.`],
        ctaUrl: link, ctaLabel: "See uptime history",
      }), "up_alert");
      if (sent) await db.from("wd_incidents").update({ up_alert_sent: true }).eq("id", open.id);
    }
  }
  return r;
}

async function ownerOf(userId: string) {
  const { data } = await createAdminClient().from("wd_profiles").select("email,full_name,is_blocked").eq("id", userId).single();
  if (!data || data.is_blocked || /\.example$/i.test(data.email || "")) return null;
  return { email: data.email as string, name: data.full_name as string | null };
}

/** Runs every monitor that is due. Called by the Supabase cron job every 5 minutes. */
export async function runDueMonitors() {
  const db = createAdminClient();
  const { data } = await db.from("wd_monitors").select("id,user_id,name,url,interval_minutes,last_status,last_checked_at").eq("is_active", true).limit(200);
  const due = (data || []).filter((m) => !m.last_checked_at || Date.now() - new Date(m.last_checked_at).getTime() >= (m.interval_minutes * 60 - 60) * 1000);
  const results = await Promise.all(due.map((m) => checkMonitor(m as Monitor).catch(() => null)));
  // keep the free database small: drop check history older than 30 days
  await db.from("wd_monitor_checks").delete().lt("checked_at", new Date(Date.now() - 30 * 86400_000).toISOString());
  // and page-view logs older than 90 days
  await db.from("wd_events").delete().eq("type", "page_view").lt("created_at", new Date(Date.now() - 90 * 86400_000).toISOString());
  return { checked: due.length, down: results.filter((r) => r && !r.is_up).length };
}
