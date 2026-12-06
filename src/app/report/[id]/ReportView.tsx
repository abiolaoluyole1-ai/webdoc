"use client";

import {
  Accessibility, AlertOctagon, AlertTriangle, CheckCircle2, ChevronDown, FileText, Gauge, Info, Link2, Search, ShieldCheck, Sparkles, XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Heartbeat from "@/components/Heartbeat";
import ScoreRing, { scoreTone } from "@/components/ScoreRing";
import type { Access, Report } from "@/lib/report";
import ReportActions from "./ReportActions";

type IssueRow = Report["issues"][number];

const CATS = [
  { key: "all", label: "All issues", Icon: FileText },
  { key: "performance", label: "Speed", Icon: Gauge },
  { key: "seo", label: "SEO", Icon: Search },
  { key: "accessibility", label: "Accessibility", Icon: Accessibility },
  { key: "links", label: "Links", Icon: Link2 },
  { key: "best_practices", label: "Best practices", Icon: ShieldCheck },
] as const;
const CAT_LABEL: Record<string, string> = Object.fromEntries(CATS.map((c) => [c.key, c.label]));
const SEV_ORDER: Record<string, number> = { critical: 0, warning: 1, info: 2 };
const SEV = {
  critical: { label: "Critical", cls: "badge-crit", Icon: AlertOctagon, iconCls: "bg-crit-bg text-crit" },
  warning: { label: "Warning", cls: "badge-warn", Icon: AlertTriangle, iconCls: "bg-warn-bg text-warn" },
  info: { label: "Tip", cls: "badge-info", Icon: Info, iconCls: "bg-[#eef2f0] text-muted" },
} as const;

const STEPS = [
  "Visiting the home page",
  "Following links to other pages",
  "Checking titles, headings and descriptions",
  "Testing every link for errors",
  "Running Google's speed test",
  "Writing plain-English fixes",
];

interface Group { key: string; title: string; severity: keyof typeof SEV; category: string; items: IssueRow[] }

function groupIssues(issues: IssueRow[]): Group[] {
  const map = new Map<string, Group>();
  for (const i of issues) {
    const key = i.code === "broken-link" ? `${i.code}:${i.title}` : i.code;
    const g = map.get(key);
    if (g) {
      g.items.push(i);
      if (SEV_ORDER[i.severity] < SEV_ORDER[g.severity]) g.severity = i.severity as Group["severity"];
    } else map.set(key, { key, title: i.title, severity: (i.severity as Group["severity"]) || "info", category: i.category, items: [i] });
  }
  return [...map.values()].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity] || b.items.length - a.items.length);
}

function shortPath(u: string | null) {
  if (!u) return "";
  try { const x = new URL(u); return (x.pathname + x.search) || "/"; } catch { return u; }
}

export default function ReportView({ initial, access }: { initial: Report; access: Access }) {
  const [report, setReport] = useState(initial);
  const [cat, setCat] = useState<string>("all");
  const [elapsed, setElapsed] = useState(0);
  const { scan } = report;
  const pending = scan.status === "queued" || scan.status === "running";

  useEffect(() => {
    if (!pending) return;
    const started = new Date(scan.created_at).getTime();
    const tick = setInterval(() => setElapsed(Math.max(0, Date.now() - started)), 400);
    const poll = setInterval(async () => {
      const r = await fetch(`/api/scans/${scan.id}`, { cache: "no-store" });
      if (r.ok) setReport(await r.json());
    }, 2500);
    return () => { clearInterval(tick); clearInterval(poll); };
  }, [pending, scan.id, scan.created_at]);

  const groups = useMemo(() => groupIssues(report.issues), [report.issues]);
  const shown = cat === "all" ? groups : groups.filter((g) => g.category === cat);
  const summary = scan.summary as { counts?: Record<string, number>; metrics?: Record<string, string>; broken_links?: number; links_checked?: number; pagespeed?: boolean; ai?: boolean };
  const s = scan.scores || {};

  /* ── Running ── */
  if (pending) {
    const step = Math.min(STEPS.length - 1, Math.floor(elapsed / 6000));
    const pct = Math.min(95, Math.round((elapsed / 40000) * 100));
    return (
      <section className="glow-hero min-h-[75vh]">
        <div className="mx-auto max-w-lg px-5 py-14">
          <div className="card-lg p-7 sm:p-8 rise">
            <Heartbeat />
            <h1 className="text-2xl font-extrabold tracking-tight text-center mt-3">Examining {scan.domain}</h1>
            <p className="text-center text-muted text-sm mt-1">Usually 20–60 seconds. You can keep this page open.</p>
            <div className="mt-6 h-2 rounded-full bg-mint-50 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Checkup progress">
              <div className="h-full rounded-full bg-gradient-to-r from-mint-400 to-mint-600 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <ol className="mt-6 space-y-3" aria-live="polite">
              {STEPS.map((t, i) => (
                <li key={t} className={`flex items-center gap-3 text-sm font-medium ${i > step ? "text-muted/50" : ""}`}>
                  <span className={`grid place-items-center w-7 h-7 rounded-full text-xs font-bold ${i < step ? "bg-mint-500 text-white" : i === step ? "bg-mint-50 text-mint-600 ring-2 ring-mint-400 animate-pulse" : "bg-[#eef2f0] text-muted"}`}>
                    {i < step ? <CheckCircle2 size={15} /> : i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    );
  }

  /* ── Failed ── */
  if (scan.status === "failed") {
    return (
      <section className="glow-hero min-h-[70vh]">
        <div className="mx-auto max-w-lg px-5 py-20">
          <div className="card-lg p-8 text-center rise">
            <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-crit-bg text-crit"><XCircle size={26} /></span>
            <h1 className="text-2xl font-extrabold tracking-tight mt-5">We couldn&apos;t examine {scan.domain}</h1>
            <p className="mt-2 text-muted">{scan.error}</p>
            <Link href="/new" className="btn btn-primary mt-7">Try another address</Link>
          </div>
        </div>
      </section>
    );
  }

  /* ── Done ── */
  const tiles = [
    { key: "performance", label: "Speed", Icon: Gauge },
    { key: "seo", label: "SEO", Icon: Search },
    { key: "accessibility", label: "Accessibility", Icon: Accessibility },
    { key: "best_practices", label: "Best practices", Icon: ShieldCheck },
    { key: "links", label: "Links", Icon: Link2 },
  ];
  const tone = scoreTone(s.overall);
  const counts = summary.counts || {};

  return (
    <div>
      <section className="glow-hero">
        <div className="mx-auto max-w-6xl px-5 pt-8 pb-10">
          {access.role === "shared" && (
            <div className="mb-5 card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rise">
              <p className="text-sm"><span className="font-bold">Shared report.</span> <span className="text-muted">Someone sent you this WebDoc checkup.</span></p>
              <Link href="/new" className="btn btn-mint btn-sm">Check your own site free</Link>
            </div>
          )}
          <div className="card-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] gap-6 lg:gap-10 items-center rise">
            <div className="flex justify-center"><ScoreRing score={s.overall} size={168} stroke={14} label="Overall health" /></div>
            <div className="text-center lg:text-left">
              <p className="eyebrow justify-center lg:justify-start">{access.role === "shared" ? "Shared checkup report" : "Checkup report"}</p>
              <h1 className="h-display text-3xl sm:text-5xl mt-2 break-all">{scan.domain}</h1>
              <p className={`mt-2 text-lg font-bold ${tone.text}`}>{tone.label}</p>
              <div className="mt-3 flex flex-wrap justify-center lg:justify-start gap-2">
                <span className="badge badge-crit">{counts.critical ?? 0} critical</span>
                <span className="badge badge-warn">{counts.warning ?? 0} warnings</span>
                <span className="badge badge-info">{counts.info ?? 0} tips</span>
              </div>
              <p className="mt-3 text-sm text-muted">
                {new Date(scan.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} · {scan.pages_scanned} page{scan.pages_scanned === 1 ? "" : "s"} examined
                {scan.duration_ms ? ` · ${Math.round(scan.duration_ms / 1000)}s` : ""}
              </p>
            </div>
            <ReportActions scanId={scan.id} url={scan.url} access={access} done />
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {tiles.map(({ key, label, Icon }) => {
              const v = s[key];
              const t = scoreTone(v);
              const active = cat === key;
              return (
                <button key={key} onClick={() => setCat(active ? "all" : key)} aria-pressed={active}
                  className={`card p-4 text-left transition hover:-translate-y-0.5 hover:shadow-card ${active ? "ring-2 ring-mint-500 border-mint-500" : ""}`}>
                  <span className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink-2"><Icon size={16} className="text-mint-600" /> {label}</span>
                  </span>
                  <span className={`block mt-2 text-3xl font-extrabold tracking-tight tnum ${t.text}`}>{v ?? "–"}</span>
                  <span className="block mt-2 h-1.5 rounded-full bg-mint-50 overflow-hidden">
                    <span className="block h-full rounded-full" style={{ width: `${v ?? 0}%`, background: t.stroke }} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5">
        {!summary.pagespeed && (
          <p className="mt-6 rounded-2xl bg-warn-bg text-[#8a5a06] px-4 py-3 text-sm font-medium flex gap-2"><AlertTriangle size={18} className="shrink-0" /> Google&apos;s speed test didn&apos;t respond this time, so speed and accessibility scores are missing. Run the checkup again to fill them in.</p>
        )}

        {summary.metrics && Object.keys(summary.metrics).length > 0 && (
          <div className="card p-5 sm:p-6 mt-6">
            <p className="font-bold flex items-center gap-2"><Gauge size={18} className="text-mint-600" /> Loading speed on a phone</p>
            <dl className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-4">
              {Object.entries(summary.metrics).map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-mint-50/60 px-4 py-3">
                  <dt className="text-xs font-semibold text-muted">{k}</dt>
                  <dd className="text-xl font-extrabold tracking-tight tnum mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="h-section text-3xl">What to fix</h2>
            <p className="text-muted text-sm mt-1">Most serious first. Tap any issue to see the fix{summary.ai ? ", written in plain English by AI" : ""}.</p>
          </div>
        </div>
        <div className="mt-4 -mx-5 px-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]" role="tablist" aria-label="Filter issues">
          {CATS.map(({ key, label, Icon }) => {
            const n = key === "all" ? groups.length : groups.filter((g) => g.category === key).length;
            return (
              <button key={key} role="tab" aria-selected={cat === key} onClick={() => setCat(key)} className="chip shrink-0">
                <Icon size={15} /> {label} <span className="opacity-70 tnum">{n}</span>
              </button>
            );
          })}
        </div>

        {shown.length === 0 ? (
          <div className="card p-10 text-center mt-4">
            <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-mint-50 text-mint-600"><CheckCircle2 size={26} /></span>
            <p className="mt-4 font-bold text-lg">Nothing to fix here</p>
            <p className="text-muted text-sm mt-1">This part of the site looks healthy. Nice work.</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {shown.map((g, idx) => {
              const sv = SEV[g.severity];
              const first = g.items[0];
              return (
                <li key={g.key}>
                  <details className="group card overflow-hidden open:shadow-card transition-shadow" open={idx === 0 && g.severity === "critical" ? true : undefined}>
                    <summary className="flex cursor-pointer list-none items-start gap-4 p-4 sm:p-5 hover:bg-mint-50/40">
                      <span className={`grid place-items-center shrink-0 w-10 h-10 rounded-2xl ${sv.iconCls}`}><sv.Icon size={19} /></span>
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`badge ${sv.cls}`}>{sv.label}</span>
                          <span className="text-xs font-semibold text-muted">{CAT_LABEL[g.category]}</span>
                        </span>
                        <span className="block mt-1.5 font-bold leading-snug">{g.title}</span>
                        <span className="block text-xs text-muted mt-1 truncate">
                          {g.items.length > 1 ? `Found on ${g.items.length} pages` : first.page_url ? shortPath(first.page_url) : ""}
                        </span>
                      </span>
                      <ChevronDown size={20} className="shrink-0 mt-2 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-4 sm:px-5 pb-5 sm:pl-[76px] space-y-3 text-sm">
                      {first.ai_explanation && (
                        <div className="rounded-2xl bg-mint-50 border border-mint-100 p-4">
                          <p className="text-xs font-bold text-mint-600 flex items-center gap-1.5 mb-1.5"><Sparkles size={14} /> How to fix it</p>
                          <p className="text-ink-2 leading-relaxed whitespace-pre-line">{first.ai_explanation}</p>
                        </div>
                      )}
                      {first.detail && <p className="text-muted leading-relaxed">{first.detail}</p>}
                      {g.items.length > 1 && (
                        <div>
                          <p className="text-xs font-bold text-muted mb-1.5">{g.key.startsWith("broken-link") ? "Broken links" : "Affected pages"}</p>
                          <ul className="font-mono text-xs text-ink-2 space-y-1 max-h-48 overflow-auto rounded-xl bg-[#f3f6f4] p-3">
                            {g.items.map((i) => <li key={i.id} className="break-all">{g.key.startsWith("broken-link") ? i.detail : shortPath(i.page_url)}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}

        <h2 className="h-section text-3xl mt-14 mb-4">Pages examined</h2>
        <div className="card overflow-hidden">
          <ul className="divide-y divide-line">
            {report.pages.map((p) => (
              <li key={p.url} className="flex items-center gap-4 px-4 sm:px-5 py-3.5">
                <span className={`grid place-items-center shrink-0 w-9 h-9 rounded-xl text-xs font-bold tnum ${p.status_code && p.status_code < 400 ? "bg-mint-50 text-mint-600" : "bg-crit-bg text-crit"}`}>{p.status_code ?? "–"}</span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate font-semibold text-sm">{p.title || <span className="text-muted italic font-normal">No title</span>}</span>
                  <span className="block truncate font-mono text-xs text-muted">{shortPath(p.url)}</span>
                </span>
                <span className="hidden sm:block text-xs text-muted tnum w-14 text-right">{p.load_ms != null ? `${(p.load_ms / 1000).toFixed(1)}s` : "–"}</span>
                <span className={`badge ${p.issue_count ? "badge-warn" : "badge-ok"}`}>{p.issue_count} {p.issue_count === 1 ? "issue" : "issues"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
