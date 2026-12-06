import "server-only";
import type { Issue } from "./types";

const MODELS = [...new Set([process.env.GEMINI_MODEL, "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.5-flash-lite"].filter(Boolean) as string[])];

interface Group { code: string; title: string; category: string; detail?: string; pages: number }

function groupForAi(issues: Issue[]): Group[] {
  const map = new Map<string, Group>();
  for (const i of issues) {
    const g = map.get(i.code);
    if (g) g.pages++;
    else map.set(i.code, { code: i.code, title: i.title, category: i.category, detail: i.detail?.slice(0, 300), pages: 1 });
  }
  const sev = (code: string) => issues.find((i) => i.code === code)?.severity;
  const order: Record<string, number> = { critical: 0, warning: 1, info: 2 };
  return [...map.values()].sort((a, b) => order[sev(a.code) || "info"] - order[sev(b.code) || "info"]).slice(0, 15);
}

/**
 * Asks Gemini for a short, plain-English fix for each distinct issue.
 * One request per scan keeps us well inside the free tier.
 * Returns a map of issue code → explanation (empty if AI is unavailable).
 */
export async function explainIssues(issues: Issue[], siteUrl: string): Promise<{ map: Record<string, string>; model: string | null; errors: string[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key || !issues.length) return { map: {}, model: null, errors: [] };
  const errors: string[] = [];
  const groups = groupForAi(issues);

  const prompt = `You are WebDoc, a friendly website doctor. A checkup of ${siteUrl} found these problems (JSON):
${JSON.stringify(groups)}

For EACH problem, write a fix a small-business owner or junior web developer can follow:
- 2 to 4 short sentences, plain English, no jargon without a quick explanation.
- First say why it matters in one sentence, then exactly what to change.
- If code helps, include one tiny HTML example inline (max one line).
- Never invent facts about this specific site beyond the data given.
Return ONLY a JSON object mapping each "code" to its fix text.`;

  for (const model of MODELS) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 40000);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
            maxOutputTokens: 4096,
            // short answers don't need "thinking"; turning it off makes replies much faster
            ...(model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        }),
      });
      if (!res.ok) {
        errors.push(`${model}: HTTP ${res.status} ${(await res.text()).slice(0, 160)}`);
        continue;
      }
      const data = await res.json();
      const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
      const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, ""));
      const map: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) if (typeof v === "string" && v.trim()) map[k] = v.trim().slice(0, 900);
      return { map, model, errors };
    } catch (e) {
      errors.push(`${model}: ${(e as Error).name === "AbortError" ? "timed out" : (e as Error).message.slice(0, 160)}`);
    } finally {
      clearTimeout(t);
    }
  }
  console.error("Gemini failed", errors);
  return { map: {}, model: null, errors };
}
