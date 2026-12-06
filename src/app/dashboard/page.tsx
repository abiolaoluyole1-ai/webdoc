import Link from "next/link";
import { redirect } from "next/navigation";
import ScanForm from "@/components/ScanForm";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import DeleteScan from "./DeleteScan";
import MonitorsSection from "./MonitorsSection";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

interface Row { id: string; domain: string; url: string; status: string; scores: Record<string, number>; issue_count: number; created_at: string; share_token: string | null }

function tone(n?: number) {
  if (n == null) return "text-ink-soft";
  return n >= 90 ? "text-vital" : n >= 50 ? "text-warn" : "text-crit";
}

export default async function Dashboard() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/dashboard");
  const db = createAdminClient();
  await db.from("wd_profiles").update({ last_active_at: new Date().toISOString() }).eq("id", viewer.id);
  const { data } = await db
    .from("wd_scans")
    .select("id,domain,url,status,scores,issue_count,created_at,share_token")
    .eq("user_id", viewer.id)
    .order("created_at", { ascending: false })
    .limit(200);
  const scans = (data || []) as Row[];

  const sites = new Map<string, Row[]>();
  for (const s of scans) sites.set(s.domain, [...(sites.get(s.domain) || []), s]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep">Dashboard</p>
          <h1 className="font-display text-5xl mt-2">Hello{viewer.name ? `, ${viewer.name.split(" ")[0]}` : ""}</h1>
          <p className="mt-2 text-ink-soft">{scans.length} checkup{scans.length === 1 ? "" : "s"} across {sites.size} site{sites.size === 1 ? "" : "s"}</p>
        </div>
        <div className="w-full md:max-w-md"><ScanForm size="sm" /></div>
      </div>

      <MonitorsSection userId={viewer.id} />

      <h2 className="font-display text-3xl mt-12">Checkup history</h2>
      {sites.size === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-3xl">No checkups yet</p>
          <p className="mt-2 text-ink-soft">Run your first one above. It&apos;ll be saved here automatically.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {[...sites.entries()].map(([domain, rows]) => {
            const latest = rows.find((r) => r.status === "done");
            const prev = rows.filter((r) => r.status === "done")[1];
            const delta = latest && prev ? (latest.scores.overall ?? 0) - (prev.scores.overall ?? 0) : null;
            return (
              <section key={domain} className="rounded-3xl border border-line bg-white overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-line">
                  <div className="flex items-center gap-4">
                    <p className={`font-mono text-4xl ${tone(latest?.scores.overall)}`}>{latest?.scores.overall ?? "–"}</p>
                    <div>
                      <p className="font-medium text-lg">{domain}</p>
                      <p className="text-xs text-ink-soft">
                        {rows.length} checkup{rows.length === 1 ? "" : "s"}
                        {delta != null && <span className={delta >= 0 ? "text-vital-deep" : "text-crit"}> · {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)} since last time</span>}
                      </p>
                    </div>
                  </div>
                  {latest && prev && (
                    <Link href={`/compare?a=${prev.id}&b=${latest.id}`} className="rounded-full border border-ink px-4 py-1.5 text-sm hover:bg-ink hover:text-paper">Compare last two</Link>
                  )}
                </div>
                <ul className="divide-y divide-line">
                  {rows.slice(0, 6).map((r) => (
                    <li key={r.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                      <span className={`font-mono w-10 ${tone(r.scores.overall)}`}>{r.scores.overall ?? "–"}</span>
                      <Link href={`/report/${r.id}`} className="flex-1 hover:underline">
                        {new Date(r.created_at).toLocaleString()}
                        <span className="text-ink-soft"> · {r.status === "done" ? `${r.issue_count} issues` : r.status}</span>
                      </Link>
                      {r.share_token && <span className="text-xs rounded-full bg-vital/10 text-vital-deep px-2 py-0.5">Shared</span>}
                      <DeleteScan id={r.id} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
