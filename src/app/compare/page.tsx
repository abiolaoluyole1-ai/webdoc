import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/report";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compare checkups", robots: { index: false } };

const LABELS: [string, string][] = [["overall", "Overall"], ["performance", "Speed"], ["seo", "SEO"], ["accessibility", "Accessibility"], ["best_practices", "Best practices"], ["links", "Links"]];

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const { a, b } = await searchParams;
  if (!a || !b) notFound();
  const [ra, rb] = await Promise.all([getReport(a), getReport(b)]);
  if (!ra || !rb) notFound();
  const [older, newer] = new Date(ra.report.scan.created_at) < new Date(rb.report.scan.created_at) ? [ra.report, rb.report] : [rb.report, ra.report];
  const key = (i: { code: string; page_url: string | null; detail: string | null }) => `${i.code}|${i.page_url}|${i.code === "broken-link" ? i.detail : ""}`;
  const oldKeys = new Set(older.issues.map(key));
  const newKeys = new Set(newer.issues.map(key));
  const fixed = older.issues.filter((i) => !newKeys.has(key(i)));
  const added = newer.issues.filter((i) => !oldKeys.has(key(i)));
  const uniq = <T extends { title: string }>(xs: T[]) => [...new Map(xs.map((x) => [x.title, x])).values()];
  const date = (s: string) => new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep">Before &amp; after</p>
      <h1 className="font-display text-5xl mt-2 break-all">{newer.scan.domain}</h1>
      <p className="mt-2 text-ink-soft">{date(older.scan.created_at)} → {date(newer.scan.created_at)}</p>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="text-xs text-ink-soft border-b border-line">
            <tr><th className="p-3 text-left">Score</th><th className="p-3">Before</th><th className="p-3">After</th><th className="p-3">Change</th></tr>
          </thead>
          <tbody>
            {LABELS.map(([k, label]) => {
              const x = older.scan.scores[k], y = newer.scan.scores[k];
              const d = x != null && y != null ? y - x : null;
              return (
                <tr key={k} className="border-b border-line last:border-0 text-center">
                  <td className="p-3 text-left font-medium">{label}</td>
                  <td className="p-3 font-mono">{x ?? "–"}</td>
                  <td className="p-3 font-mono">{y ?? "–"}</td>
                  <td className={`p-3 font-mono ${d == null || d === 0 ? "text-ink-soft" : d > 0 ? "text-vital-deep" : "text-crit"}`}>{d == null ? "–" : d > 0 ? `+${d}` : d}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-vital/30 bg-vital/5 p-5">
          <p className="font-medium text-vital-deep">✓ Fixed since last time ({uniq(fixed).length})</p>
          <ul className="mt-3 space-y-1.5 text-sm">{uniq(fixed).map((i) => <li key={i.title}>{i.title}</li>)}{!fixed.length && <li className="text-ink-soft">Nothing fixed yet.</li>}</ul>
        </div>
        <div className="rounded-2xl border border-crit/30 bg-crit/5 p-5">
          <p className="font-medium text-crit">New problems ({uniq(added).length})</p>
          <ul className="mt-3 space-y-1.5 text-sm">{uniq(added).map((i) => <li key={i.title}>{i.title}</li>)}{!added.length && <li className="text-ink-soft">No new problems. Nice.</li>}</ul>
        </div>
      </div>

      <div className="mt-8 flex gap-3">
        <Link href={`/report/${older.scan.id}`} className="rounded-full border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-paper">Open older report</Link>
        <Link href={`/report/${newer.scan.id}`} className="rounded-full border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-paper">Open newer report</Link>
      </div>
    </div>
  );
}
