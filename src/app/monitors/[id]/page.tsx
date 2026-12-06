import { ArrowLeft, CheckCircle2, Mail, MailX, Timer } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import MonitorControls from "@/components/monitor/MonitorControls";
import ResponseChart from "@/components/monitor/ResponseChart";
import StatusDot from "@/components/monitor/StatusDot";
import { getViewer } from "@/lib/auth";
import { avgResponse, checksFor, uptime } from "@/lib/monitor/stats";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Monitor", robots: { index: false } };

function duration(a: string, b: string | null) {
  const mins = Math.max(1, Math.round(((b ? new Date(b).getTime() : Date.now()) - new Date(a).getTime()) / 60000));
  return mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`;
}
const upTone = (v: number | null) => (v == null ? "text-muted" : v >= 99 ? "text-mint-600" : v >= 95 ? "text-warn" : "text-crit");

export default async function MonitorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=/monitors/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data: m } = await db.from("wd_monitors").select("*").eq("id", id).maybeSingle();
  if (!m || (m.user_id !== viewer.id && !viewer.isAdmin)) notFound();
  const [checksMap, { data: incidents }] = await Promise.all([
    checksFor([id], 30),
    db.from("wd_incidents").select("*").eq("monitor_id", id).order("started_at", { ascending: false }).limit(20),
  ]);
  const checks = checksMap.get(id) || [];
  const last48h = checks.filter((c) => Date.now() - new Date(c.checked_at).getTime() < 48 * 3600_000);
  const stats = [
    { label: "Uptime 24h", value: uptime(checks, 24) },
    { label: "Uptime 7 days", value: uptime(checks, 24 * 7) },
    { label: "Uptime 30 days", value: uptime(checks, 24 * 30) },
  ];
  const avg = avgResponse(checks, 24);

  return (
    <div>
      <section className="glow-hero">
        <div className="mx-auto max-w-5xl px-5 pt-6 pb-8 rise">
          <Link href="/monitors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} /> Monitors</Link>
          <div className="mt-4 card-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="min-w-0">
              <StatusDot status={m.last_status} active={m.is_active} />
              <h1 className="h-display text-3xl sm:text-4xl mt-2 break-all">{m.name}</h1>
              <p className="font-mono text-sm text-muted break-all">{m.url}</p>
              <p className="text-xs text-muted mt-2">Checked every {m.interval_minutes} minutes{m.last_checked_at ? ` · last check ${new Date(m.last_checked_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}` : " · first check in progress"}</p>
            </div>
            <MonitorControls id={m.id} active={m.is_active} redirectAfterDelete="/monitors" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            {stats.map((s) => (
              <div key={s.label} className="card p-4">
                <p className="text-xs font-semibold text-muted">{s.label}</p>
                <p className={`text-2xl font-extrabold tracking-tight tnum mt-1 ${upTone(s.value)}`}>{s.value != null ? `${s.value}%` : "–"}</p>
              </div>
            ))}
            <div className="card p-4">
              <p className="text-xs font-semibold text-muted">Avg response 24h</p>
              <p className="text-2xl font-extrabold tracking-tight tnum mt-1">{avg != null ? `${avg} ms` : "–"}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5">
        <div className="card-lg p-5 sm:p-6 mt-6">
          <p className="font-bold flex items-center gap-2"><Timer size={18} className="text-mint-600" /> Response time, last 48 hours</p>
          <div className="mt-4"><ResponseChart checks={last48h} /></div>
        </div>

        <h2 className="h-section text-2xl mt-10 mb-4">Outages</h2>
        {!incidents?.length ? (
          <div className="card p-8 text-center">
            <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-mint-50 text-mint-600"><CheckCircle2 size={26} /></span>
            <p className="mt-4 font-bold">No outages recorded</p>
            <p className="text-sm text-muted">If this site goes down, it&apos;ll show up here and you&apos;ll get an email.</p>
          </div>
        ) : (
          <ol className="relative border-l-2 border-line ml-3 space-y-4">
            {incidents.map((i) => (
              <li key={i.id} className="ml-6">
                <span className={`absolute -left-[9px] mt-5 w-4 h-4 rounded-full border-4 border-bg ${i.resolved_at ? "bg-mint-500" : "bg-crit"}`} />
                <div className="card p-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
                  <span className={`badge ${i.resolved_at ? "badge-ok" : "badge-crit"}`}>{i.resolved_at ? "Resolved" : "Ongoing"}</span>
                  <span className="font-semibold">{new Date(i.started_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span className="text-muted">Down for {duration(i.started_at, i.resolved_at)}</span>
                  <span className="text-muted flex-1 min-w-40">{i.cause}</span>
                  <span className="text-xs text-muted inline-flex items-center gap-1">{i.down_alert_sent ? <><Mail size={13} /> Email sent</> : <><MailX size={13} /> No email</>}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
