import Link from "next/link";
import { notFound } from "next/navigation";
import { BlockButton, DeleteScanButton, ToggleMonitorButton } from "@/components/admin/AdminButtons";
import BarChart from "@/components/admin/BarChart";
import Meter from "@/components/admin/Meter";
import StatusDot from "@/components/monitor/StatusDot";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

type Day = { day: string; n: number };
interface Stats {
  users: { total: number; today: number; week: number; active_week: number; blocked: number; by_provider: Record<string, number>; by_day: Day[] };
  scans: {
    total: number; today: number; guest: number; signed_in: number; failed: number; running: number; avg_seconds: number | null; by_day: Day[];
    top_domains: { domain: string; n: number; avg_score: number | null }[];
    recent_failed: { id: string; domain: string; error: string | null; created_at: string }[];
  };
  monitoring: { total: number; active: number; down_now: { id: string; name: string; url: string }[]; open_incidents: number; incidents_week: number; checks_today: number; last_cron: string | null };
  usage_today: { pagespeed: number; ai: number; ai_failed: number; emails: number; emails_failed: number; db_bytes: number };
  sharing: { active_links: number; links_created: number; total_views: number; views_week: number; top: { id: string; domain: string; share_views: number }[] };
  traffic: { views_today: number; views_week: number; visitors_week: number; by_day: Day[]; countries: { country: string; n: number }[]; referrers: { ref: string; n: number }[]; pages: { path: string; n: number }[] };
}
interface UserRow {
  id: string; email: string | null; full_name: string | null; provider: string | null; is_admin: boolean; is_blocked: boolean;
  created_at: string; last_active_at: string | null; last_sign_in_at: string | null; scan_count: number;
  monitors: { id: string; name: string; url: string; status: string | null; active: boolean }[];
}

const SECTIONS = [["users", "Users"], ["scans", "Scans"], ["monitoring", "Monitoring"], ["limits", "Free limits"], ["traffic", "Traffic"], ["sharing", "Sharing"]];

function ago(iso: string | null) {
  if (!iso) return "never";
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}
function flag(code: string) {
  return /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐";
}

function Card({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="font-mono text-3xl mt-1">{value}</p>
      {sub && <p className="text-xs text-ink-soft mt-1">{sub}</p>}
    </div>
  );
}
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 mt-12">
      <h2 className="font-display text-3xl mb-4">{title}</h2>
      {children}
    </section>
  );
}
function TopList({ rows, empty }: { rows: { label: React.ReactNode; n: number }[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-ink-soft">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="space-y-2">
      {rows.map((r, i) => (
        <li key={i} className="text-sm">
          <div className="flex justify-between gap-3"><span className="truncate">{r.label}</span><span className="font-mono">{r.n}</span></div>
          <div className="h-1.5 mt-1 rounded-full bg-paper-2"><div className="h-full rounded-full bg-ink/70" style={{ width: `${(r.n / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default async function AdminPage() {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) notFound();
  const db = createAdminClient();
  const [{ data: statsData }, { data: usersData }, { data: recentScans }, { data: monitorsData }] = await Promise.all([
    db.rpc("wd_admin_stats"),
    db.rpc("wd_admin_users"),
    db.from("wd_scans").select("id,domain,status,scores,user_id,created_at,duration_ms").order("created_at", { ascending: false }).limit(15),
    db.from("wd_monitors").select("id,name,url,user_id,is_active,last_status,last_checked_at,last_response_ms").order("created_at", { ascending: false }).limit(100),
  ]);
  const s = statsData as Stats;
  const users = (usersData || []) as UserRow[];
  const emailOf = new Map(users.map((u) => [u.id, u.email]));
  const u = s.usage_today;
  const cronOk = s.monitoring.last_cron && Date.now() - new Date(s.monitoring.last_cron).getTime() < 15 * 60_000;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-crit">Admin · only you can see this</p>
      <h1 className="font-display text-5xl mt-2">Control room</h1>
      <p className="text-sm text-ink-soft mt-1">Live numbers · &quot;today&quot; means since midnight UTC (1am Lagos time)</p>

      <nav className="mt-6 flex flex-wrap gap-2 sticky top-16 z-30 bg-paper/95 py-2 backdrop-blur">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-line px-3 py-1 text-sm hover:border-ink">{label}</a>
        ))}
      </nav>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card label="Users" value={s.users.total} sub={`+${s.users.today} today · +${s.users.week} this week`} />
        <Card label="Checkups" value={s.scans.total} sub={`${s.scans.today} today`} />
        <Card label="Sites monitored" value={s.monitoring.active} sub={`${s.monitoring.down_now.length} down right now`} />
        <Card label="Visitors this week" value={s.traffic.visitors_week} sub={`${s.traffic.views_week} page views`} />
      </div>

      {/* USERS */}
      <Section id="users" title="Users">
        <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
          <div className="rounded-2xl border border-line bg-white p-5"><BarChart data={s.users.by_day} label="New sign-ups per day" /></div>
          <div className="rounded-2xl border border-line bg-white p-5 space-y-3">
            <p className="text-sm font-medium">How people signed up</p>
            <TopList rows={Object.entries(s.users.by_provider).map(([k, n]) => ({ label: k === "google" ? "Google" : k === "email" ? "Email & password" : k, n }))} empty="No users yet" />
            <p className="text-xs text-ink-soft pt-2">{s.users.active_week} active this week · {s.users.blocked} blocked</p>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-ink-soft border-b border-line">
              <tr><th className="p-3">User</th><th className="p-3">Joined</th><th className="p-3">Last active</th><th className="p-3">Checkups</th><th className="p-3">Monitoring</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {users.map((x) => (
                <tr key={x.id} className={`border-b border-line last:border-0 align-top ${x.is_blocked ? "bg-crit/5" : ""}`}>
                  <td className="p-3">
                    <p className="font-medium">{x.full_name || x.email}</p>
                    <p className="text-xs text-ink-soft">{x.email} · {x.provider === "google" ? "Google" : "Email"}{x.is_admin ? " · admin" : ""}{x.is_blocked ? " · blocked" : ""}</p>
                  </td>
                  <td className="p-3 whitespace-nowrap">{new Date(x.created_at).toLocaleDateString()}</td>
                  <td className="p-3 whitespace-nowrap">{ago(x.last_active_at || x.last_sign_in_at)}</td>
                  <td className="p-3 font-mono">{x.scan_count}</td>
                  <td className="p-3">
                    {x.monitors.length ? x.monitors.map((m) => (
                      <p key={m.id} className="flex items-center gap-2 text-xs"><StatusDot status={m.status} active={m.active} /> <span className="truncate max-w-40">{m.name}</span></p>
                    )) : <span className="text-xs text-ink-soft">None</span>}
                  </td>
                  <td className="p-3">{!x.is_admin && <BlockButton id={x.id} blocked={x.is_blocked} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* SCANS */}
      <Section id="scans" title="Checkups">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card label="Guest checkups" value={s.scans.guest} />
          <Card label="Signed-in checkups" value={s.scans.signed_in} />
          <Card label="Average time" value={s.scans.avg_seconds != null ? `${s.scans.avg_seconds}s` : "–"} />
          <Card label="Failed" value={s.scans.failed} sub={s.scans.running ? `${s.scans.running} running now` : undefined} />
        </div>
        <div className="mt-4 grid lg:grid-cols-[2fr_1fr] gap-4">
          <div className="rounded-2xl border border-line bg-white p-5"><BarChart data={s.scans.by_day} label="Checkups per day" /></div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Most-checked websites</p>
            <TopList rows={s.scans.top_domains.map((d) => ({ label: <>{d.domain} <span className="text-ink-soft">· avg {d.avg_score ?? "–"}</span></>, n: d.n }))} empty="No checkups yet" />
          </div>
        </div>
        <div className="mt-4 grid lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Latest checkups</p>
            <ul className="divide-y divide-line text-sm">
              {(recentScans || []).map((r) => (
                <li key={r.id} className="py-2 flex items-center gap-3">
                  <span className="font-mono w-8">{(r.scores as Record<string, number>)?.overall ?? "–"}</span>
                  <Link href={`/report/${r.id}`} className="flex-1 min-w-0 hover:underline">
                    <span className="block truncate">{r.domain}</span>
                    <span className="block text-xs text-ink-soft truncate">{r.user_id ? emailOf.get(r.user_id) : "Guest"} · {ago(r.created_at)} · {r.status}</span>
                  </Link>
                  <DeleteScanButton id={r.id} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Recent failures</p>
            {s.scans.recent_failed.length ? (
              <ul className="space-y-2 text-sm">
                {s.scans.recent_failed.map((f) => (
                  <li key={f.id}><span className="font-medium">{f.domain}</span> <span className="text-xs text-ink-soft">· {ago(f.created_at)}</span><p className="text-xs text-crit">{f.error}</p></li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink-soft">No failed checkups.</p>}
          </div>
        </div>
      </Section>

      {/* MONITORING */}
      <Section id="monitoring" title="Monitoring">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card label="Active monitors" value={s.monitoring.active} sub={`${s.monitoring.total} total`} />
          <Card label="Down right now" value={s.monitoring.down_now.length} />
          <Card label="Outages this week" value={s.monitoring.incidents_week} sub={`${s.monitoring.open_incidents} still open`} />
          <Card label="Checks today" value={s.monitoring.checks_today} />
        </div>
        <p className={`mt-3 text-sm ${cronOk ? "text-vital-deep" : "text-crit"}`}>
          {cronOk ? "●" : "▲"} Scheduler last ran {ago(s.monitoring.last_cron)}{cronOk ? " (runs every 5 minutes)" : ". It should run every 5 minutes, so check the Supabase cron job."}
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-ink-soft border-b border-line">
              <tr><th className="p-3">Status</th><th className="p-3">Site</th><th className="p-3">Owner</th><th className="p-3">Last check</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {(monitorsData || []).map((m) => (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <td className="p-3"><StatusDot status={m.last_status} active={m.is_active} /></td>
                  <td className="p-3"><Link href={`/monitors/${m.id}`} className="hover:underline font-medium">{m.name}</Link><p className="text-xs text-ink-soft font-mono truncate max-w-56">{m.url}</p></td>
                  <td className="p-3 text-xs">{emailOf.get(m.user_id)}</td>
                  <td className="p-3 text-xs whitespace-nowrap">{ago(m.last_checked_at)}{m.last_response_ms ? ` · ${m.last_response_ms} ms` : ""}</td>
                  <td className="p-3"><ToggleMonitorButton id={m.id} active={m.is_active} /></td>
                </tr>
              ))}
              {!monitorsData?.length && <tr><td colSpan={5} className="p-4 text-ink-soft">No monitors yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Section>

      {/* LIMITS */}
      <Section id="limits" title="Free limits today">
        <div className="grid md:grid-cols-2 gap-3">
          <Meter label="Google PageSpeed requests" value={u.pagespeed} limit={25000} note="Free quota: 25,000 a day. One per checkup." />
          <Meter label="Brevo alert emails" value={u.emails} limit={300} note={`Free plan: 300 a day.${u.emails_failed ? ` ${u.emails_failed} failed today.` : ""}`} />
          <Meter label="Gemini AI requests" value={u.ai} note={`${u.ai_failed} failed today. Google sets the daily cap per model; see AI Studio → Rate limits. Resets at midnight Pacific.`} />
          <Meter label="Supabase database" value={Math.round(u.db_bytes / 1024 / 1024)} limit={500} unit=" MB" note="Free plan: 500 MB. Old check history is cleaned up automatically." />
        </div>
      </Section>

      {/* TRAFFIC */}
      <Section id="traffic" title="Traffic">
        <div className="grid grid-cols-3 gap-3">
          <Card label="Page views today" value={s.traffic.views_today} />
          <Card label="Page views (7 days)" value={s.traffic.views_week} />
          <Card label="Visitors (7 days)" value={s.traffic.visitors_week} />
        </div>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5"><BarChart data={s.traffic.by_day} label="Page views per day" /></div>
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Countries (30 days)</p>
            <TopList rows={s.traffic.countries.map((c) => ({ label: <>{flag(c.country)} {c.country}</>, n: c.n }))} empty="No visits yet" />
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Where they came from</p>
            <TopList rows={s.traffic.referrers.map((r) => ({ label: r.ref, n: r.n }))} empty="No visits yet" />
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Top pages</p>
            <TopList rows={s.traffic.pages.map((p) => ({ label: <span className="font-mono text-xs">{p.path}</span>, n: p.n }))} empty="No visits yet" />
          </div>
        </div>
      </Section>

      {/* SHARING */}
      <Section id="sharing" title="Shared reports">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card label="Active share links" value={s.sharing.active_links} />
          <Card label="Links ever created" value={s.sharing.links_created} />
          <Card label="Total views" value={s.sharing.total_views} />
          <Card label="Views this week" value={s.sharing.views_week} />
        </div>
        {s.sharing.top.length > 0 && (
          <div className="mt-4 rounded-2xl border border-line bg-white p-5">
            <p className="text-sm font-medium mb-3">Most-viewed shared reports</p>
            <TopList rows={s.sharing.top.map((t) => ({ label: <Link href={`/report/${t.id}`} className="hover:underline">{t.domain}</Link>, n: t.share_views }))} empty="" />
          </div>
        )}
      </Section>
    </div>
  );
}
