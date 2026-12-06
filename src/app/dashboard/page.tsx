import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Globe, HeartPulse, Plus, RotateCw, Stethoscope, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ScanForm from "@/components/ScanForm";
import ScoreRing, { scoreTone } from "@/components/ScoreRing";
import StatusDot from "@/components/monitor/StatusDot";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import DeleteScan from "./DeleteScan";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

interface Row { id: string; domain: string; url: string; status: string; scores: Record<string, number>; summary: { counts?: Record<string, number> }; issue_count: number; created_at: string; share_token: string | null }

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Dashboard() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/dashboard");
  const db = createAdminClient();
  const [{ data }, { data: monitorsData }] = await Promise.all([
    db.from("wd_scans").select("id,domain,url,status,scores,summary,issue_count,created_at,share_token").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(200),
    db.from("wd_monitors").select("id,name,url,is_active,last_status,last_response_ms").eq("user_id", viewer.id).order("created_at"),
    db.from("wd_profiles").update({ last_active_at: new Date().toISOString() }).eq("id", viewer.id),
  ]);
  const scans = (data || []) as Row[];
  const monitors = monitorsData || [];

  const sites = new Map<string, Row[]>();
  for (const s of scans) sites.set(s.domain, [...(sites.get(s.domain) || []), s]);
  const latest = [...sites.values()].map((rows) => rows.find((r) => r.status === "done")).filter(Boolean) as Row[];
  const avg = latest.length ? Math.round(latest.reduce((n, r) => n + (r.scores.overall ?? 0), 0) / latest.length) : null;
  const critical = latest.reduce((n, r) => n + (r.summary?.counts?.critical ?? 0), 0);
  const up = monitors.filter((m) => m.is_active && m.last_status === "up").length;
  const first = viewer.name?.split(" ")[0] || viewer.email?.split("@")[0];

  return (
    <div>
      <section className="glow-hero">
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 rise">
            <div>
              <p className="text-sm font-semibold text-muted">{greeting()},</p>
              <h1 className="h-display text-4xl sm:text-5xl mt-1 capitalize">{first}</h1>
            </div>
            <div className="w-full md:max-w-md"><ScanForm size="sm" /></div>
          </div>

          <div className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { Icon: Globe, label: "Sites checked", value: sites.size, sub: `${scans.length} checkup${scans.length === 1 ? "" : "s"} in total` },
              { Icon: HeartPulse, label: "Average health", value: avg ?? "–", sub: avg != null ? scoreTone(avg).label : "Run your first checkup", tone: scoreTone(avg).text },
              { Icon: Activity, label: "Monitors up", value: `${up}/${monitors.length}`, sub: monitors.length ? "Checked every 30 min" : "None yet" },
              { Icon: TriangleAlert, label: "Critical issues", value: critical, sub: "Across your latest checkups", tone: critical ? "text-crit" : "text-mint-600" },
            ].map(({ Icon, label, value, sub, tone }) => (
              <div key={label} className="card p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted"><span className="grid place-items-center w-8 h-8 rounded-xl bg-mint-50 text-mint-600"><Icon size={16} /></span>{label}</div>
                <p className={`mt-3 text-3xl font-extrabold tracking-tight tnum ${tone ?? ""}`}>{value}</p>
                <p className="text-xs text-muted mt-1">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5">
        {/* Monitors strip */}
        <section className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <h2 className="h-section text-2xl">24/7 monitoring</h2>
            <Link href="/monitors" className="text-sm font-bold text-mint-600 inline-flex items-center gap-1">{monitors.length ? "Manage" : "Set up"} <ArrowRight size={15} /></Link>
          </div>
          {monitors.length ? (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {monitors.map((m) => (
                <Link key={m.id} href={`/monitors/${m.id}`} className="card p-4 flex items-center gap-3 hover:shadow-card transition">
                  <span className={`grid place-items-center w-11 h-11 rounded-2xl ${m.last_status === "down" ? "bg-crit-bg text-crit" : "bg-mint-50 text-mint-600"}`}><Activity size={19} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold truncate">{m.name}</span>
                    <span className="block text-xs text-muted"><StatusDot status={m.last_status} active={m.is_active} small />{m.last_response_ms ? ` · ${m.last_response_ms} ms` : ""}</span>
                  </span>
                  <ArrowRight size={17} className="text-muted" />
                </Link>
              ))}
            </div>
          ) : (
            <Link href="/monitors" className="mt-4 card p-5 flex items-center gap-4 hover:shadow-card transition">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-mint-50 text-mint-600"><Plus size={22} /></span>
              <span><span className="block font-bold">Watch up to 3 sites for free</span><span className="block text-sm text-muted">We&apos;ll email you the moment one goes down.</span></span>
            </Link>
          )}
        </section>

        {/* Sites */}
        <section className="mt-10">
          <h2 className="h-section text-2xl">Your sites</h2>
          {sites.size === 0 ? (
            <div className="card-lg mt-4 p-10 text-center">
              <span className="inline-grid place-items-center w-16 h-16 rounded-3xl bg-mint-50 text-mint-600"><Stethoscope size={28} /></span>
              <p className="mt-5 text-xl font-extrabold tracking-tight">No checkups yet</p>
              <p className="mt-1 text-muted">Run your first one. It&apos;ll be saved here automatically.</p>
              <div className="mt-6 max-w-md mx-auto"><ScanForm size="sm" /></div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[...sites.entries()].map(([domain, rows]) => {
                const done = rows.filter((r) => r.status === "done");
                const last = done[0];
                const prev = done[1];
                const delta = last && prev ? (last.scores.overall ?? 0) - (prev.scores.overall ?? 0) : null;
                const c = last?.summary?.counts || {};
                return (
                  <article key={domain} className="card-lg p-5 sm:p-6">
                    <div className="flex items-center gap-4">
                      <ScoreRing score={last?.scores.overall} size={76} stroke={8} />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-extrabold tracking-tight truncate">{domain}</h3>
                        <p className="text-xs text-muted mt-0.5">{last ? `Last checked ${when(last.created_at)}` : rows[0].status === "failed" ? "Last checkup failed. Check the address" : "Checkup in progress"} · {rows.length} checkup{rows.length === 1 ? "" : "s"}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {delta != null && (
                            <span className={`badge ${delta > 0 ? "badge-ok" : delta < 0 ? "badge-crit" : "badge-info"}`}>
                              {delta > 0 ? <ArrowUpRight size={12} /> : delta < 0 ? <ArrowDownRight size={12} /> : null}{delta > 0 ? "+" : ""}{delta} since last
                            </span>
                          )}
                          {last && <span className="badge badge-crit">{c.critical ?? 0} critical</span>}
                          {last && <span className="badge badge-warn">{c.warning ?? 0} warnings</span>}
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {last && <Link href={`/report/${last.id}`} className="btn btn-primary btn-sm">View report</Link>}
                      {last && prev && <Link href={`/compare?a=${prev.id}&b=${last.id}`} className="btn btn-soft btn-sm">Compare last two</Link>}
                      <Link href={`/scan?url=${encodeURIComponent(rows[0].url)}`} className="btn btn-ghost btn-sm"><RotateCw size={14} /> Re-check</Link>
                    </div>
                    {rows.length > 1 && (
                      <details className="group mt-4 border-t border-line pt-3">
                        <summary className="cursor-pointer list-none text-sm font-semibold text-muted hover:text-ink">History ({rows.length})</summary>
                        <ul className="mt-2 divide-y divide-line">
                          {rows.slice(0, 8).map((r) => (
                            <li key={r.id} className="flex items-center gap-3 py-2.5 text-sm">
                              <span className={`w-9 font-extrabold tnum ${scoreTone(r.scores.overall).text}`}>{r.scores.overall ?? "–"}</span>
                              <Link href={`/report/${r.id}`} className="flex-1 min-w-0 truncate hover:underline">{when(r.created_at)}<span className="text-muted"> · {r.status === "done" ? `${r.issue_count} issues` : r.status}</span></Link>
                              {r.share_token && <span className="badge badge-ok">Shared</span>}
                              <DeleteScan id={r.id} />
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
