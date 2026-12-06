import { ArrowLeft, ArrowRight, CheckCircle2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ScoreRing, { scoreTone } from "@/components/ScoreRing";
import { getReport } from "@/lib/report";

export const dynamic = "force-dynamic";
export const metadata = { title: "Before & after", robots: { index: false } };

const LABELS: [string, string][] = [["performance", "Speed"], ["seo", "SEO"], ["accessibility", "Accessibility"], ["best_practices", "Best practices"], ["links", "Links"]];

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const { a, b } = await searchParams;
  if (!a || !b) notFound();
  const [ra, rb] = await Promise.all([getReport(a), getReport(b)]);
  if (!ra || !rb) notFound();
  const [older, newer] = new Date(ra.report.scan.created_at) < new Date(rb.report.scan.created_at) ? [ra.report, rb.report] : [rb.report, ra.report];
  const key = (i: { code: string; page_url: string | null; detail: string | null }) => `${i.code}|${i.page_url}|${i.code === "broken-link" ? i.detail : ""}`;
  const oldKeys = new Set(older.issues.map(key));
  const newKeys = new Set(newer.issues.map(key));
  const uniq = <T extends { title: string }>(xs: T[]) => [...new Map(xs.map((x) => [x.title, x])).values()];
  const fixed = uniq(older.issues.filter((i) => !newKeys.has(key(i))));
  const added = uniq(newer.issues.filter((i) => !oldKeys.has(key(i))));
  const date = (s: string) => new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  const d = (newer.scan.scores.overall ?? 0) - (older.scan.scores.overall ?? 0);

  return (
    <div>
      <section className="glow-hero">
        <div className="mx-auto max-w-5xl px-5 pt-6 pb-8 rise">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} /> Dashboard</Link>
          <p className="eyebrow mt-5">Before &amp; after</p>
          <h1 className="h-display text-3xl sm:text-5xl mt-2 break-all">{newer.scan.domain}</h1>
          <div className="mt-6 card-lg p-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
            <div><ScoreRing score={older.scan.scores.overall} size={110} stroke={10} /><p className="text-sm font-semibold text-muted mt-2">{date(older.scan.created_at)}</p></div>
            <div className="grid place-items-center">
              <ArrowRight className="text-muted" />
              <span className={`badge mt-2 ${d > 0 ? "badge-ok" : d < 0 ? "badge-crit" : "badge-info"}`}>{d > 0 ? "+" : ""}{d}</span>
            </div>
            <div><ScoreRing score={newer.scan.scores.overall} size={110} stroke={10} /><p className="text-sm font-semibold text-muted mt-2">{date(newer.scan.created_at)}</p></div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5">
        <div className="card mt-6 divide-y divide-line">
          {LABELS.map(([k, label]) => {
            const x = older.scan.scores[k], y = newer.scan.scores[k];
            const delta = x != null && y != null ? y - x : null;
            return (
              <div key={k} className="flex items-center gap-4 px-5 py-3.5 text-sm">
                <span className="flex-1 font-semibold">{label}</span>
                <span className={`w-10 text-right font-extrabold tnum ${scoreTone(x).text}`}>{x ?? "–"}</span>
                <ArrowRight size={15} className="text-muted" />
                <span className={`w-10 font-extrabold tnum ${scoreTone(y).text}`}>{y ?? "–"}</span>
                <span className={`badge w-14 justify-center ${delta == null || delta === 0 ? "badge-info" : delta > 0 ? "badge-ok" : "badge-crit"}`}>{delta == null ? "–" : delta > 0 ? `+${delta}` : delta}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-5">
            <p className="font-bold flex items-center gap-2 text-mint-600"><CheckCircle2 size={18} /> Fixed since last time <span className="badge badge-ok">{fixed.length}</span></p>
            <ul className="mt-3 space-y-2 text-sm">{fixed.map((i) => <li key={i.title} className="flex gap-2"><span className="text-mint-500">✓</span>{i.title}</li>)}{!fixed.length && <li className="text-muted">Nothing fixed yet.</li>}</ul>
          </div>
          <div className="card p-5">
            <p className="font-bold flex items-center gap-2 text-crit"><TriangleAlert size={18} /> New problems <span className="badge badge-crit">{added.length}</span></p>
            <ul className="mt-3 space-y-2 text-sm">{added.map((i) => <li key={i.title} className="flex gap-2"><span className="text-crit">•</span>{i.title}</li>)}{!added.length && <li className="text-muted">No new problems. Nice.</li>}</ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`/report/${older.scan.id}`} className="btn btn-ghost btn-sm">Open older report</Link>
          <Link href={`/report/${newer.scan.id}`} className="btn btn-primary btn-sm">Open newer report</Link>
        </div>
      </div>
    </div>
  );
}
