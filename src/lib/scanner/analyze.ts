import * as cheerio from "cheerio";
import type { Issue } from "./types";

export interface PageAnalysis {
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  wordCount: number;
  links: string[]; // absolute http(s) links, hash stripped
  issues: Issue[];
}

const clip = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n)}…` : s);

/** On-page checks for one HTML document. Pure function, easy to test. */
export function analyzeHtml(html: string, pageUrl: string, isHome: boolean): PageAnalysis {
  const $ = cheerio.load(html);
  const issues: Issue[] = [];
  const add = (i: Omit<Issue, "page_url">) => issues.push({ page_url: pageUrl, ...i });

  const title = $("head > title").first().text().trim() || null;
  if (!title) add({ category: "seo", severity: "critical", code: "title-missing", title: "Page has no title", detail: "The <title> tag is what Google shows as the blue link in search results." });
  else if (title.length > 60) add({ category: "seo", severity: "warning", code: "title-long", title: "Page title is too long", detail: `${title.length} characters ("${clip(title)}"). Google cuts titles off after about 60.` });
  else if (title.length < 15) add({ category: "seo", severity: "warning", code: "title-short", title: "Page title is very short", detail: `Only ${title.length} characters ("${title}"). A descriptive title of 30–60 characters ranks better.` });

  const metaDescription = $('meta[name="description" i]').attr("content")?.trim() || null;
  if (!metaDescription) add({ category: "seo", severity: "warning", code: "meta-description-missing", title: "No meta description", detail: "Without one, Google picks random text from the page for the search snippet." });
  else if (metaDescription.length > 160) add({ category: "seo", severity: "info", code: "meta-description-long", title: "Meta description is too long", detail: `${metaDescription.length} characters. Google shows about 155–160.` });
  else if (metaDescription.length < 50) add({ category: "seo", severity: "info", code: "meta-description-short", title: "Meta description is very short", detail: `Only ${metaDescription.length} characters. Aim for 120–160.` });

  const h1Count = $("h1").length;
  if (h1Count === 0) add({ category: "seo", severity: "warning", code: "h1-missing", title: "No main heading (H1)", detail: "Each page should have one H1 that says what the page is about." });
  else if (h1Count > 1) add({ category: "seo", severity: "info", code: "h1-multiple", title: "More than one main heading (H1)", detail: `Found ${h1Count}. Use one H1 and H2/H3 for the rest.` });

  const imgsNoAlt = $("img").filter((_, el) => $(el).attr("alt") === undefined).length;
  if (imgsNoAlt > 0) add({ category: "accessibility", severity: imgsNoAlt > 5 ? "critical" : "warning", code: "img-alt-missing", title: `${imgsNoAlt} image${imgsNoAlt > 1 ? "s have" : " has"} no alt text`, detail: "Screen readers can't describe these images to blind visitors, and Google can't understand them." });

  const unlabeled = $("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea").filter((_, el) => {
    const id = $(el).attr("id");
    return !$(el).attr("aria-label") && !$(el).attr("aria-labelledby") && !(id && $(`label[for="${id}"]`).length) && !$(el).closest("label").length;
  }).length;
  if (unlabeled > 0) add({ category: "accessibility", severity: "warning", code: "form-label-missing", title: `${unlabeled} form field${unlabeled > 1 ? "s have" : " has"} no label`, detail: "Fields without labels are hard to use with a screen reader." });

  const emptyLinks = $("a[href]").filter((_, el) => !$(el).text().trim() && !$(el).attr("aria-label") && !$(el).find("img[alt]").length).length;
  if (emptyLinks > 0) add({ category: "accessibility", severity: "info", code: "link-name-missing", title: `${emptyLinks} link${emptyLinks > 1 ? "s have" : " has"} no readable text`, detail: "Icon-only links need an aria-label so screen readers can announce them." });

  if (isHome) {
    if (!$("html").attr("lang")) add({ category: "accessibility", severity: "warning", code: "html-lang-missing", title: "Page language isn't set", detail: 'Add lang="en" (or your language) to the <html> tag so screen readers pronounce text correctly.' });
    if (!$('meta[name="viewport" i]').length) add({ category: "best_practices", severity: "critical", code: "viewport-missing", title: "Not set up for mobile screens", detail: "There's no viewport meta tag, so phones will show a tiny zoomed-out desktop page." });
    if (!$('link[rel="canonical" i]').length) add({ category: "seo", severity: "info", code: "canonical-missing", title: "No canonical link", detail: "A canonical tag tells Google which address is the main version of a page." });
    if (!$('meta[property="og:title" i]').length) add({ category: "seo", severity: "info", code: "og-missing", title: "No social sharing preview", detail: "Without Open Graph tags, links shared on WhatsApp, Facebook or LinkedIn show no title or image." });
    if (!$('link[rel~="icon" i]').length) add({ category: "best_practices", severity: "info", code: "favicon-missing", title: "No favicon declared", detail: "The small icon shown in browser tabs and bookmarks." });
  }

  $("script, style, noscript").remove();
  const text = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = text ? text.split(" ").length : 0;
  if (wordCount < 150 && isHome) add({ category: "seo", severity: "info", code: "thin-content", title: "Very little text on the page", detail: `About ${wordCount} words. Pages with more useful text tend to rank better.` });

  const links = new Set<string>();
  $("a[href]").each((_, el) => {
    const href = ($(el).attr("href") || "").trim();
    if (!href || /^(mailto:|tel:|javascript:|#|data:|sms:|whatsapp:)/i.test(href)) return;
    try {
      const u = new URL(href, pageUrl);
      if (!["http:", "https:"].includes(u.protocol)) return;
      u.hash = "";
      links.add(u.toString());
    } catch { /* ignore bad hrefs */ }
  });

  return { title, metaDescription, h1Count, wordCount, links: [...links], issues };
}
