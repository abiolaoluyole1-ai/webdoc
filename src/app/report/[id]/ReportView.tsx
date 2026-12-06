"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Heartbeat from "@/components/Heartbeat";
import type { Access, Report } from "@/lib/report";
import ReportActions from "./ReportActions";

type IssueRow = Report["issues"][number];

const CATS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "performance", label: "Speed" },
  { key: "seo", label: "SEO" },
  { key: "accessibility", label: "Accessibility" },
  { key: "links", label: "Links" },
  { key: "best_practices", label: "Best practices" },
];
const CAT_LABEL: Record<string, string> = Object.fromEntries(CATS.map((c) => [c.key, c.label]));
const SEV_ORDER: Record<string, number> = { critical: 0, warning: 1, info: 2 };
const SEV_STYLE: Record<string, string> = {
  critical: "bg-crit/10 text-crit border-crit/30",
  warning: "bg-warn/10 text-warn border-warn/30",
  info: "bg-ink/5 text-ink-soft border-line",
};
const SEV_LABEL: Record<string, string> = { critical: "Critical", warning: "Warning", info: "Tip" };

const STEPS = [
  "Visiting the home page",
  "Following links to other pages",
  "Checking titles, headings and descriptions",
  "Testing every link for errors",
  "Running Google's speed test",
  "Writing plain-English fixes",
];

function tone(score?: number) {
  if (score == null) return "text-ink-soft";
  return score >= 90 ? "text-vital" : score >= 50 ? "text-warn" : "text-crit";
}
function verdict(score?: number) {
  if (score == null) return "—";
  return score >= 90 ? "Healthy" : score >= 70 ? "Mostly fine" : score >= 50 ? "Needs attention" : "In poor shape";
}

function ScoreRing({ score }: { score?: number }) {
  const r = 54, c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const color = score == null ? "var(--line)" : score >= 90 ? "var(--vital)" : score >= 50 ? "var(--warn)" : "var(--crit)";
  return (
    <svg viewBox="0 0 128 128" className="w-36 h-36" role="img" aria-label={`Overall score ${score ?? "unknown"} out of 100`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--line)" strokeWidth="10" />
      <circle cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} transform="rotate(-90 64 64)" />
      <text x="64" y="72" textAnchor="middle" className="font-mono" fontSize="34" fill="var(--ink)">{score ?? "–"}</text>
    </svg>
  );
}

interface Group { key: string; title: string; severity: string; category: string; items: IssueRow[] }

function groupIssues(issues: IssueRow[]): Group[] {
  const map = new Map<string, Group>();
  for (const i of issues) {
    const key = i.code === "broken-link" ? `${i.code}:${i.title}` : i.code;
    const g = map.get(key);
    if (g) {
      g.items.push(i);
      if (SEV_ORDER[i.severity] < SEV_ORDER[g.severity]) g.severity = i.severity;
    } else map.set(key, { key, title: i.title, severity: i.severity, category: i.category, items: [i] });
  }
  return [...map.values()].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity] || b.items.length - a.items.length);
}

function shortPath(u: string | null) {
  if (!u) return "";
  try { const x = new URL(u); return x.pathname + x.search || "/"; } catch { return u; }
}

export default function ReportView({ initial, access }: { initial: Report; access: Access }) {
  const [report, setReport] = useState(initial);
  const [cat, setCat] = useState("all");
  const [elapsed, setElapsed] = useState(0);
  const { scan } = report;
  const pending = scan.status === "queued" || scan.status === "running";

  useEffect(() => {
    if (!pending) return;
    const started = new Date(scan.created_at).getTime();
    const tick = setInterval(() => setElapsed(Math.max(0, Date.now() - started)), 500);
    const poll = setInterval(async () => {
      const r = await fetch(`/api/scans/${scan.id}`, { cache: "no-store" });
      if (r.ok) setReport(await r.json());
    }, 2500);
    return () => { clearInterval(tick); clearInterval(poll); };
  }, [pending, scan.id, scan.created_at]);

  const groups = useMemo(() => groupIssues(report.issues), [report.issues]);
  const shown = cat === "all" ? groups : groups.filter((g) => g.category === cat);
  const summary = scan.summary as { counts?: Record<string, number>; metrics?: Record<string, string>; broken_links?: number; links_checked?: number; https?: boolean; pagespeed?: boolean; final_url?: string };
  const s = scan.scores || {};

  if (pending) {
    const step = Math.min(STEPS.length - 1, Math.floor(elapsed / 6000));
    return (
      <section className="mx-auto max-w-xl px-5 py-20">
        <Heartbeat />
        <h1 className="font-display text-4xl text-center mt-6">Examining {scan.domain}</h1>
        <p className="text-center text-ink-soft mt-2">This usually takes 20–60 seconds. Keep this page open.</p>
        <ol className="mt-10 space-y-3">
          {STEPS.map((t, i) => (
            <li key={t} className={`flex items-center gap-3 ${i > step ? "text-ink-soft/50" : ""}`}>
              <span className={`grid place-items-center w-6 h-6 rounded-full border text-xs font-mono ${i < step ? "bg-vital border-vital text-white" : i === step ? "border-vital text-vital animate-pulse" : "border-line"}`}>
                {i < step ? "✓" : i + 1}
              </span>
              {t}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  if (scan.status === "failed") {
    return (
      <section className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crit">Checkup failed</p>
        <h1 className="font-display text-4xl mt-3">We couldn&apos;t examine {scan.domain}</h1>
        <p className="mt-4 text-ink-soft">{scan.error}</p>
        <Link href="/" className="inline-block mt-8 rounded-full border border-ink px-5 py-2 hover:bg-ink hover:text-paper">Try another address</Link>
      </section>
    );
  }

  const cards = [
    { label: "Speed", key: "performance" },
    { label: "SEO", key: "seo" },
    { label: "Accessibility", key: "accessibility" },
    { label: "Best practices", key: "best_practices" },
    { label: "Links", key: "links" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-vital-deep">{access.role === "shared" ? "Shared checkup report" : "Checkup report"}</p>
          <h1 className="font-display text-5xl mt-2 break-all">{scan.domain}</h1>
          <p className="mt-2 text-sm text-ink-soft">
            {new Date(scan.created_at).toLocaleString()} · {scan.pages_scanned} page{scan.pages_scanned === 1 ? "" : "s"} examined
            {scan.duration_ms ? ` · ${Math.round(scan.duration_ms / 1000)}s` : ""}
          </p>
        </div>
        <ReportActions scanId={scan.id} url={scan.url} access={access} done={scan.status === "done"} />
      </div>

      {/* Scores */}
      <div className="grid lg:grid-cols-[auto_1fr] gap-8 py-8 items-center">
        <div className="flex items-center gap-5">
          <ScoreRing score={s.overall} />
          <div>
            <p className="text-sm text-ink-soft">Overall health</p>
            <p className={`font-display text-3xl ${tone(s.overall)}`}>{verdict(s.overall)}</p>
            <p className="text-sm text-ink-soft mt-1">
              {summary.counts?.critical ?? 0} critical · {summary.counts?.warning ?? 0} warnings · {summary.counts?.info ?? 0} tips
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {cards.map((c) => (
            <button key={c.key} onClick={() => setCat(c.key)}
              className={`text-left rounded-2xl border bg-white p-4 transition-colors ${cat === c.key ? "border-ink" : "border-line hover:border-ink-soft"}`}>
              <p className="text-xs text-ink-soft">{c.label}</p>
              <p className={`font-mono text-3xl mt-1 ${tone(s[c.key])}`}>{s[c.key] ?? "–"}</p>
            </button>
          ))}
        </div>
      </div>

      {!summary.pagespeed && (
        <p className="mb-6 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
          Google&apos;s speed test didn&apos;t respond this time, so speed and accessibility scores are missing. Try running the checkup again.
        </p>
      )}

      {/* Vitals */}
      {summary.metrics && Object.keys(summary.metrics).length > 0 && (
        <div className="rounded-2xl border border-line bg-white p-5 mb-8">
          <p className="text-sm font-medium">Loading speed on a phone</p>
          <dl className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Object.entries(summary.metrics).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-ink-soft">{k}</dt><dd className="font-mono text-lg">{v}</dd></div>
            ))}
          </dl>
        </div>
      )}

      {/* Issues */}
      <div className="flex flex-wrap gap-2 mb-4" role="tablist">
        {CATS.map((c) => {
          const n = c.key === "all" ? groups.length : groups.filter((g) => g.category === c.key).length;
          return (
            <button key={c.key} role="tab" aria-selected={cat === c.key} onClick={() => setCat(c.key)}
              className={`rounded-full px-4 py-1.5 text-sm border ${cat === c.key ? "bg-ink text-paper border-ink" : "border-line hover:border-ink-soft"}`}>
              {c.label} <span className="font-mono opacity-70">{n}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-ink-soft">No problems found here. Nice work.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((g) => (
            <li key={g.key}>
              <details className="group rounded-2xl border border-line bg-white open:border-ink-soft">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${SEV_STYLE[g.severity]}`}>{SEV_LABEL[g.severity]}</span>
                  <span className="flex-1">
                    <span className="font-medium">{g.title}</span>
                    <span className="block text-xs text-ink-soft mt-0.5">
                      {CAT_LABEL[g.category]}{g.items.length > 1 ? ` · on ${g.items.length} pages` : g.items[0].page_url ? ` · ${shortPath(g.items[0].page_url)}` : ""}
                    </span>
                  </span>
                  <span className="text-ink-soft transition-transform group-open:rotate-45 text-xl leading-none">+</span>
                </summary>
                <div className="border-t border-line px-4 py-4 text-sm space-y-3">
                  {g.items[0].detail && <p className="text-ink-soft">{g.items[0].detail}</p>}
                  {g.items[0].ai_explanation && (
                    <div className="rounded-xl bg-vital/5 border border-vital/20 p-3">
                      <p className="text-xs font-medium text-vital-deep mb-1">How to fix it</p>
                      <p className="whitespace-pre-line">{g.items[0].ai_explanation}</p>
                    </div>
                  )}
                  {g.items.length > 1 && (
                    <ul className="font-mono text-xs text-ink-soft space-y-1 max-h-48 overflow-auto">
                      {g.items.map((i) => (
                        <li key={i.id} className="break-all">{g.key.startsWith("broken-link") ? i.detail : shortPath(i.page_url)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      {/* Pages */}
      <h2 className="font-display text-3xl mt-14 mb-4">Pages examined</h2>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-ink-soft border-b border-line">
            <tr><th className="p-3">Page</th><th className="p-3">Status</th><th className="p-3">Load</th><th className="p-3">Issues</th></tr>
          </thead>
          <tbody>
            {report.pages.map((p) => (
              <tr key={p.url} className="border-b border-line last:border-0">
                <td className="p-3 max-w-xs">
                  <p className="truncate font-medium">{p.title || <span className="text-ink-soft italic">No title</span>}</p>
                  <p className="truncate font-mono text-xs text-ink-soft">{shortPath(p.url)}</p>
                </td>
                <td className={`p-3 font-mono ${p.status_code && p.status_code < 400 ? "" : "text-crit"}`}>{p.status_code ?? "—"}</td>
                <td className="p-3 font-mono">{p.load_ms != null ? `${(p.load_ms / 1000).toFixed(1)}s` : "—"}</td>
                <td className="p-3 font-mono">{p.issue_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
