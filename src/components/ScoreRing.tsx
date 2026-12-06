export function scoreTone(score?: number | null) {
  if (score == null) return { text: "text-muted", stroke: "var(--line-2)", label: "No score", bg: "bg-[#eef2f0]" };
  if (score >= 90) return { text: "text-mint-600", stroke: "var(--mint-500)", label: "Healthy", bg: "bg-mint-50" };
  if (score >= 70) return { text: "text-mint-600", stroke: "var(--mint-400)", label: "Mostly fine", bg: "bg-mint-50" };
  if (score >= 50) return { text: "text-warn", stroke: "var(--warn)", label: "Needs attention", bg: "bg-warn-bg" };
  return { text: "text-crit", stroke: "var(--crit)", label: "In poor shape", bg: "bg-crit-bg" };
}

export default function ScoreRing({ score, size = 148, stroke = 12, label }: { score?: number | null; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const t = scoreTone(score);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label ?? "Score"}: ${score ?? "unknown"} out of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--mint-50)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.stroke} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-extrabold tracking-tight tnum leading-none" style={{ fontSize: size * 0.28 }}>{score ?? "–"}</p>
          {size >= 120 && <p className="text-[11px] font-semibold text-muted mt-1">out of 100</p>}
        </div>
      </div>
    </div>
  );
}
