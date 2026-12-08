import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };
export const C = { bg: "#f5f9f7", ink: "#0b1f17", ink2: "#23382f", muted: "#5d6f67", mint: "#12b371", mint4: "#34cf8b", mint50: "#ecfaf3", forest: "#0d4a35", forest2: "#0a3a2a", warn: "#d98c0b", crit: "#e0434b", line: "#e4ece8" };

export function tone(score?: number | null) {
  if (score == null) return { color: "#a8b8b0", label: "No score" };
  if (score >= 90) return { color: C.mint, label: "Healthy" };
  if (score >= 70) return { color: C.mint4, label: "Mostly fine" };
  if (score >= 50) return { color: C.warn, label: "Needs attention" };
  return { color: C.crit, label: "In poor shape" };
}

export async function ogFonts() {
  const dir = join(process.cwd(), "assets/og");
  const [a, b, c] = await Promise.all(["500", "700", "800"].map((w) => readFile(join(dir, `plus-jakarta-sans-latin-${w}-normal.woff`))));
  return [
    { name: "Jakarta", data: a, weight: 500 as const, style: "normal" as const },
    { name: "Jakarta", data: b, weight: 700 as const, style: "normal" as const },
    { name: "Jakarta", data: c, weight: 800 as const, style: "normal" as const },
  ];
}

export function Mark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#12b371" /><stop offset="1" stopColor="#0d4a35" /></linearGradient></defs>
      <rect width="32" height="32" rx="10" fill="url(#g)" />
      <path d="M6 17h4.5l2.2-5.5 3.3 10 2.8-7 1.7 2.5H26" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Brand({ size = 56, light = false }: { size?: number; light?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Mark size={size} />
      <div style={{ fontSize: size * 0.66, fontWeight: 800, letterSpacing: -1, color: light ? "#fff" : C.ink }}>WebDoc</div>
    </div>
  );
}

/** A score ring drawn in SVG (the same look as the in-app ScoreRing). */
export function Ring({ score, size = 220, stroke = 20, light = false }: { score: number | null; size?: number; stroke?: number; light?: boolean }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const t = tone(score);
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", top: 0, left: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? "rgba(255,255,255,0.14)" : C.line} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(len * (score ?? 0)) / 100} ${len}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div style={{ display: "flex", fontSize: size * 0.34, fontWeight: 800, letterSpacing: -2, color: light ? "#fff" : C.ink }}>{score ?? "–"}</div>
    </div>
  );
}
