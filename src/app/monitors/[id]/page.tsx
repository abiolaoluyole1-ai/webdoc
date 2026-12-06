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
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/dashboard" className="text-sm text-ink-soft hover:text-ink">← Dashboard</Link>
      <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <StatusDot status={m.last_status} active={m.is_active} />
          <h1 className="font-display text-5xl mt-2 break-all">{m.name}</h1>
          <p className="font-mono text-sm text-ink-soft break-all">{m.url}</p>
          <p className="text-xs text-ink-soft mt-1">
            Checked every {m.interval_minutes} minutes{m.last_checked_at ? ` · last check ${new Date(m.last_checked_at).toLocaleString()}` : " · first check in progress"}
          </p>
        </div>
        <MonitorControls id={m.id} active={m.is_active} redirectAfterDelete="/dashboard" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-xs text-ink-soft">{s.label}</p>
            <p className={`font-mono text-2xl mt-1 ${s.value == null ? "text-ink-soft" : s.value >= 99 ? "text-vital" : s.value >= 95 ? "text-warn" : "text-crit"}`}>{s.value != null ? `${s.value}%` : "–"}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs text-ink-soft">Avg response 24h</p>
          <p className="font-mono text-2xl mt-1">{avg != null ? `${avg} ms` : "–"}</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-5">
        <p className="text-sm font-medium mb-3">Response time, last 48 hours</p>
        <ResponseChart checks={last48h} />
      </div>

      <h2 className="font-display text-3xl mt-10 mb-4">Outages</h2>
      {!incidents?.length ? (
        <p className="rounded-2xl border border-line bg-white p-6 text-ink-soft">No outages recorded. 🎉</p>
      ) : (
        <ul className="rounded-2xl border border-line bg-white divide-y divide-line">
          {incidents.map((i) => (
            <li key={i.id} className="p-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${i.resolved_at ? "bg-vital/10 text-vital-deep" : "bg-crit/10 text-crit"}`}>{i.resolved_at ? "Resolved" : "Ongoing"}</span>
              <span>{new Date(i.started_at).toLocaleString()}</span>
              <span className="text-ink-soft">Lasted {duration(i.started_at, i.resolved_at)}</span>
              <span className="text-ink-soft flex-1">{i.cause}</span>
              <span className="text-xs text-ink-soft">{i.down_alert_sent ? "Email sent" : "No email"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
