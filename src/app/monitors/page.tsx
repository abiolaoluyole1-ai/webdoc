import { Activity, ArrowRight, BellRing, Clock } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import AddMonitor from "@/components/monitor/AddMonitor";
import StatusDot from "@/components/monitor/StatusDot";
import { getViewer } from "@/lib/auth";
import { avgResponse, checksFor, uptime } from "@/lib/monitor/stats";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Monitors" };

/** Tiny 24h uptime bar: one block per check. */
function UptimeBar({ checks }: { checks: { is_up: boolean; checked_at: string }[] }) {
  const last = checks.slice(-48);
  const pad = Array.from({ length: Math.max(0, 48 - last.length) });
  return (
    <div className="flex gap-[3px] h-7 items-end" aria-hidden="true">
      {pad.map((_, i) => <span key={`p${i}`} className="flex-1 h-full rounded-[3px] bg-[#edf2ef]" />)}
      {last.map((c) => <span key={c.checked_at} title={new Date(c.checked_at).toLocaleString()} className={`flex-1 h-full rounded-[3px] ${c.is_up ? "bg-mint-400" : "bg-crit"}`} />)}
    </div>
  );
}

export default async function MonitorsPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/monitors");
  const { data } = await createAdminClient()
    .from("wd_monitors")
    .select("id,name,url,is_active,last_status,last_checked_at,last_response_ms")
    .eq("user_id", viewer.id)
    .order("created_at");
  const monitors = data || [];
  const checks = await checksFor(monitors.map((m) => m.id), 1);

  return (
    <div>
      <section className="glow-hero">
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-8 rise">
          <p className="eyebrow"><Activity size={15} /> 24/7 monitoring</p>
          <h1 className="h-display text-4xl sm:text-5xl mt-2">Monitors</h1>
          <p className="mt-2 text-muted max-w-xl">We check each site every 30 minutes and email you if it goes down, and again when it&apos;s back. Free accounts can watch {monitors.length}/3 sites.</p>
          <div className="mt-6 card-lg p-5 sm:p-6 max-w-2xl"><AddMonitor disabled={monitors.length >= 3} /></div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 mt-8">
        {monitors.length === 0 ? (
          <div className="card-lg p-10 text-center">
            <span className="inline-grid place-items-center w-16 h-16 rounded-3xl bg-mint-50 text-mint-600"><BellRing size={28} /></span>
            <p className="mt-5 text-xl font-extrabold tracking-tight">No sites watched yet</p>
            <p className="mt-1 text-muted">Add one above. Your first check runs straight away.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {monitors.map((m) => {
              const c = checks.get(m.id) || [];
              const up = uptime(c, 24);
              const avg = avgResponse(c, 24);
              return (
                <Link key={m.id} href={`/monitors/${m.id}`} className="card-lg p-5 sm:p-6 hover:-translate-y-0.5 transition block">
                  <div className="flex items-start gap-3">
                    <span className={`grid place-items-center shrink-0 w-12 h-12 rounded-2xl ${m.last_status === "down" && m.is_active ? "bg-crit-bg text-crit" : "bg-mint-50 text-mint-600"}`}><Activity size={21} /></span>
                    <div className="flex-1 min-w-0">
                      <p className="text-lg font-extrabold tracking-tight truncate">{m.name}</p>
                      <p className="font-mono text-xs text-muted truncate">{m.url}</p>
                    </div>
                    <StatusDot status={m.last_status} active={m.is_active} />
                  </div>
                  <div className="mt-5"><UptimeBar checks={c} /></div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl bg-mint-50/60 py-2.5"><p className="text-lg font-extrabold tnum">{up != null ? `${up}%` : "–"}</p><p className="text-[11px] font-semibold text-muted">Uptime 24h</p></div>
                    <div className="rounded-2xl bg-mint-50/60 py-2.5"><p className="text-lg font-extrabold tnum">{avg != null ? `${avg}ms` : "–"}</p><p className="text-[11px] font-semibold text-muted">Avg response</p></div>
                    <div className="rounded-2xl bg-mint-50/60 py-2.5"><p className="text-sm font-extrabold mt-1 flex items-center justify-center gap-1"><Clock size={13} />{m.last_checked_at ? new Date(m.last_checked_at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "Soon"}</p><p className="text-[11px] font-semibold text-muted mt-0.5">Last check</p></div>
                  </div>
                  <p className="mt-4 text-sm font-bold text-mint-600 inline-flex items-center gap-1">See history <ArrowRight size={15} /></p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
