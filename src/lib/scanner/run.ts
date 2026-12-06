import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { explainIssues } from "./ai";
import { analyzeHtml } from "./analyze";
import { pool, timedFetch } from "./fetcher";
import { runPageSpeed } from "./pagespeed";
import { assertPublicUrl } from "./safety";
import type { Issue, PageResult, Scores } from "./types";

const MAX_PAGES = 25;
const MAX_LINK_CHECKS = 80;
const CRAWL_BUDGET_MS = 25000;

const sameSite = (a: URL, b: URL) => a.hostname.replace(/^www\./, "") === b.hostname.replace(/^www\./, "");
const isHtmlLike = (u: URL) => !/\.(pdf|jpe?g|png|gif|webp|svg|zip|mp4|mp3|docx?|xlsx?|pptx?|css|js|xml|json|ico)$/i.test(u.pathname);

async function checkLink(url: string): Promise<number | null> {
  try {
    let { res } = await timedFetch(url, { method: "HEAD", timeoutMs: 6000 });
    if ([403, 405, 501].includes(res.status)) ({ res } = await timedFetch(url, { method: "GET", timeoutMs: 6000 }));
    return res.status;
  } catch {
    return null;
  }
}

export async function executeScan(scanId: string, rawUrl: string) {
  const db = createAdminClient();
  const started = Date.now();
  await db.from("wd_scans").update({ status: "running" }).eq("id", scanId);

  try {
    const start = await assertPublicUrl(rawUrl);
    const issues: Issue[] = [];
    const pages: PageResult[] = [];
    const linkStatus = new Map<string, number | null>();
    const linkSources = new Map<string, string>();

    // Google PageSpeed runs in parallel with our own crawl
    const psPromise = runPageSpeed(start.toString());

    // 1. Home page
    let home;
    try {
      home = await timedFetch(start.toString(), { timeoutMs: 15000 });
    } catch {
      throw new Error("The website didn't respond within 15 seconds.");
    }
    const finalUrl = new URL(home.res.url || start.toString());
    if (home.res.status >= 400) throw new Error(`The website returned an error (HTTP ${home.res.status}).`);
    if (finalUrl.protocol !== "https:") {
      issues.push({ page_url: finalUrl.toString(), category: "best_practices", severity: "critical", code: "no-https", title: "Site isn't using HTTPS", detail: "Browsers mark the site as \"Not secure\" and Google ranks it lower. Turn on a free SSL certificate (e.g. Let's Encrypt or Cloudflare)." });
    }

    // 2. Crawl same-site pages (breadth-first)
    const queue: string[] = [finalUrl.toString()];
    const seen = new Set<string>(queue);
    const titles = new Map<string, string[]>();
    let first = true;
    let firstHtml: string | null = await home.res.text();
    const firstMs = home.ms;

    while (queue.length && pages.length < MAX_PAGES && Date.now() - started < CRAWL_BUDGET_MS) {
      const batch = queue.splice(0, Math.min(5, MAX_PAGES - pages.length));
      await pool(batch, 5, async (pageUrl) => {
        let html: string | null = null;
        let status: number | null = null;
        let ms: number | null = null;
        if (first && pageUrl === finalUrl.toString() && firstHtml !== null) {
          html = firstHtml; status = home.res.status; ms = firstMs; first = false; firstHtml = null;
        } else {
          try {
            const r = await timedFetch(pageUrl, { timeoutMs: 8000 });
            status = r.res.status; ms = r.ms;
            const ct = r.res.headers.get("content-type") || "";
            if (ct.includes("html")) html = await r.res.text();
          } catch { /* unreachable page */ }
        }
        linkStatus.set(pageUrl, status);
        if (!html) {
          pages.push({ url: pageUrl, status_code: status, title: null, meta_description: null, h1_count: 0, word_count: 0, load_ms: ms, issue_count: 0 });
          return;
        }
        const isHome = pageUrl === finalUrl.toString();
        const a = analyzeHtml(html, pageUrl, isHome);
        if (ms && ms > 3000) a.issues.push({ page_url: pageUrl, category: "performance", severity: "warning", code: "slow-response", title: "Slow server response", detail: `This page took ${(ms / 1000).toFixed(1)}s to arrive. Under 1s is good.` });
        issues.push(...a.issues);
        if (a.title) titles.set(a.title, [...(titles.get(a.title) || []), pageUrl]);
        pages.push({ url: pageUrl, status_code: status, title: a.title, meta_description: a.metaDescription, h1_count: a.h1Count, word_count: a.wordCount, load_ms: ms, issue_count: a.issues.length });
        for (const l of a.links) {
          if (!linkSources.has(l)) linkSources.set(l, pageUrl);
          const lu = new URL(l);
          lu.search = "";
          const key = lu.toString();
          if (sameSite(lu, finalUrl) && isHtmlLike(lu) && !seen.has(key) && seen.size < MAX_PAGES * 3) {
            seen.add(key);
            queue.push(key);
          }
        }
      });
    }

    // 3. Duplicate titles across pages
    for (const [t, urls] of titles) {
      if (urls.length > 1) issues.push({ page_url: urls[0], category: "seo", severity: "warning", code: "title-duplicate", title: "Several pages share the same title", detail: `"${t.slice(0, 80)}" is used on ${urls.length} pages. Each page should have its own title.` });
    }

    // 4. Broken links (internal + external, capped)
    const toCheck = [...linkSources.keys()].filter((l) => !linkStatus.has(l)).slice(0, MAX_LINK_CHECKS);
    const results = await pool(toCheck, 10, async (l) => [l, await checkLink(l)] as const);
    results.forEach(([l, s]) => linkStatus.set(l, s));
    const broken = [...linkStatus.entries()].filter(([, s]) => s === null || s >= 400);
    for (const [l, s] of broken.slice(0, 40)) {
      const internal = sameSite(new URL(l), finalUrl);
      issues.push({ page_url: linkSources.get(l) || finalUrl.toString(), category: "links", severity: internal ? "critical" : "warning", code: "broken-link", title: `Broken ${internal ? "internal" : "external"} link`, detail: `${l} → ${s ? `HTTP ${s}` : "no response"}` });
    }

    // 5. robots.txt + sitemap
    const origin = finalUrl.origin;
    const [robots, sitemap] = await Promise.all([checkLink(`${origin}/robots.txt`), checkLink(`${origin}/sitemap.xml`)]);
    if (!robots || robots >= 400) issues.push({ page_url: origin, category: "seo", severity: "info", code: "robots-missing", title: "No robots.txt file", detail: "robots.txt tells search engines what they may crawl and where your sitemap is." });
    if (!sitemap || sitemap >= 400) issues.push({ page_url: origin, category: "seo", severity: "warning", code: "sitemap-missing", title: "No sitemap.xml found", detail: "A sitemap helps Google find and index all your pages faster." });

    // 6. Google PageSpeed (mobile)
    const ps = await psPromise;
    await db.from("wd_events").insert({ type: "pagespeed_call", meta: { ok: !!ps, scan_id: scanId } });
    if (ps) issues.push(...ps.issues);

    // 7. Scores
    const linksChecked = linkStatus.size || 1;
    const linksScore = Math.max(0, Math.round(100 - (broken.length / linksChecked) * 300));
    const scores: Scores = { ...(ps?.scores || {}) };
    if (scores.seo == null) {
      const seoPenalty = issues.filter((i) => i.category === "seo").reduce((n, i) => n + (i.severity === "critical" ? 15 : i.severity === "warning" ? 6 : 2), 0);
      scores.seo = Math.max(0, 100 - seoPenalty);
    }
    const parts = [scores.performance, scores.accessibility, scores.seo, scores.best_practices, linksScore].filter((n): n is number => typeof n === "number");
    scores.overall = Math.round(parts.reduce((s, n) => s + n, 0) / parts.length);

    const counts = { critical: 0, warning: 0, info: 0 } as Record<string, number>;
    issues.forEach((i) => counts[i.severity]++);

    // 8. AI fix explanations (one Gemini request per scan)
    const ai = await explainIssues(issues, finalUrl.toString());
    if (process.env.GEMINI_API_KEY) {
      await db.from("wd_events").insert({ type: "ai_call", meta: { ok: !!ai.model, model: ai.model, explained: Object.keys(ai.map).length, errors: ai.errors, scan_id: scanId } });
    }

    // 9. Save
    if (pages.length) await db.from("wd_scan_pages").insert(pages.map((p) => ({ ...p, scan_id: scanId })));
    if (issues.length) await db.from("wd_issues").insert(issues.map((i) => ({ ...i, scan_id: scanId, ai_explanation: ai.map[i.code] ?? null })));
    await db.from("wd_scans").update({
      status: "done",
      scores: { ...scores, links: linksScore },
      summary: {
        final_url: finalUrl.toString(),
        https: finalUrl.protocol === "https:",
        counts,
        links_checked: linkStatus.size,
        broken_links: broken.length,
        metrics: ps?.metrics || {},
        pagespeed: !!ps,
        ai: !!ai.model,
        robots: !!robots && robots < 400,
        sitemap: !!sitemap && sitemap < 400,
      },
      pages_scanned: pages.length,
      issue_count: issues.length,
      duration_ms: Date.now() - started,
      finished_at: new Date().toISOString(),
    }).eq("id", scanId);
  } catch (e) {
    await db.from("wd_scans").update({
      status: "failed",
      error: (e as Error).message || "Something went wrong during the checkup.",
      duration_ms: Date.now() - started,
      finished_at: new Date().toISOString(),
    }).eq("id", scanId);
  }
}
