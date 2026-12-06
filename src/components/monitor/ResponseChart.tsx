interface Point { checked_at: string; is_up: boolean; response_ms: number | null }

/** Lightweight SVG chart: response time line plus red marks for failed checks. */
export default function ResponseChart({ checks, height = 140 }: { checks: Point[]; height?: number }) {
  if (checks.length < 2) {
    return <div className="grid place-items-center text-sm text-ink-soft rounded-xl border border-dashed border-line" style={{ height }}>Collecting data. The chart appears after a few checks.</div>;
  }
  const W = 600, H = height, pad = 24;
  const t0 = new Date(checks[0].checked_at).getTime();
  const t1 = new Date(checks[checks.length - 1].checked_at).getTime() || t0 + 1;
  const max = Math.max(500, ...checks.map((c) => c.response_ms || 0));
  const x = (t: string) => pad + ((new Date(t).getTime() - t0) / Math.max(1, t1 - t0)) * (W - pad * 2);
  const y = (ms: number) => H - pad - (ms / max) * (H - pad * 2);
  const ups = checks.filter((c) => c.response_ms != null);
  const path = ups.map((c, i) => `${i ? "L" : "M"}${x(c.checked_at).toFixed(1)} ${y(c.response_ms!).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Response time chart">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad} x2={W - pad} y1={y(max * f)} y2={y(max * f)} stroke="var(--line)" strokeDasharray="3 4" />
          <text x={W - pad} y={y(max * f) - 4} textAnchor="end" fontSize="10" fill="var(--ink-soft)" className="font-mono">{Math.round(max * f)} ms</text>
        </g>
      ))}
      <path d={path} fill="none" stroke="var(--vital)" strokeWidth="2" strokeLinejoin="round" />
      {checks.filter((c) => !c.is_up).map((c) => (
        <rect key={c.checked_at} x={x(c.checked_at) - 2} y={pad} width="4" height={H - pad * 2} fill="var(--crit)" opacity="0.5" />
      ))}
    </svg>
  );
}
