import type { Category, Issue, Scores, Severity } from "./types";

const CAT_MAP: Record<string, Category> = {
  performance: "performance",
  accessibility: "accessibility",
  seo: "seo",
  "best-practices": "best_practices",
};

export interface PageSpeedResult {
  scores: Scores;
  metrics: Record<string, string>;
  issues: Issue[];
}

const cleanMd = (s = "") => s.replace(/\[([^\]]+)\]\([^)]+\)\.?/g, "$1").replace(/`/g, "").trim();

export async function runPageSpeed(url: string, strategy: "mobile" | "desktop" = "mobile"): Promise<PageSpeedResult | null> {
  const key = process.env.PAGESPEED_API_KEY;
  const qs = new URLSearchParams({ url, strategy });
  ["performance", "accessibility", "seo", "best-practices"].forEach((c) => qs.append("category", c));
  if (key) qs.set("key", key);
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 55000);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${qs}`, { signal: ctrl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const lh = data.lighthouseResult;
    if (!lh) return null;

    const scores: Scores = {};
    for (const [id, cat] of Object.entries(lh.categories || {}) as [string, { score: number | null }][]) {
      const k = CAT_MAP[id];
      if (k && k !== "links" && cat.score != null) (scores as Record<string, number>)[k] = Math.round(cat.score * 100);
    }

    const a = lh.audits || {};
    const metrics: Record<string, string> = {};
    const metricIds: Record<string, string> = {
      "first-contentful-paint": "First paint",
      "largest-contentful-paint": "Main content loaded",
      "total-blocking-time": "Blocking time",
      "cumulative-layout-shift": "Layout shift",
      "speed-index": "Speed index",
    };
    for (const [id, label] of Object.entries(metricIds)) if (a[id]?.displayValue) metrics[label] = a[id].displayValue;

    // Failing audits → issues (top ones per category)
    const issues: Issue[] = [];
    for (const [catId, cat] of Object.entries(lh.categories || {}) as [string, { auditRefs: { id: string; weight: number }[] }][]) {
      const category = CAT_MAP[catId];
      if (!category) continue;
      const failing = cat.auditRefs
        .map((r) => ({ ...r, audit: a[r.id] }))
        .filter((r) => r.audit && r.audit.score !== null && r.audit.score < 0.9 && !["manual", "notApplicable", "informative"].includes(r.audit.scoreDisplayMode))
        .filter((r) => !["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index", "interactive"].includes(r.id))
        .sort((x, y) => y.weight - x.weight || x.audit.score - y.audit.score)
        .slice(0, 6);
      for (const r of failing) {
        const severity: Severity = r.audit.score < 0.5 && r.weight >= 3 ? "critical" : r.audit.score < 0.5 ? "warning" : "info";
        issues.push({
          page_url: url,
          category,
          severity,
          code: `lh-${r.id}`,
          title: cleanMd(r.audit.title),
          detail: [r.audit.displayValue, cleanMd(r.audit.description)].filter(Boolean).join(" · ").slice(0, 600),
        });
      }
    }
    return { scores, metrics, issues };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
