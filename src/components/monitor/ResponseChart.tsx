interface Point { checked_at: string; is_up: boolean; response_ms: number | null }

/** Response-time area chart with red bands for failed checks. Dependency-free SVG. */
export default function ResponseChart({ checks, height = 180 }: { checks: Point[]; height?: number }) {
  if (checks.length < 2) {
    return (
      <div className="grid place-items-center text-sm text-muted rounded-2xl bg-mint-50/50 border border-dashed border-mint-200 text-center px-6" style={{ height }}>
        Collecting data. The chart fills in after a few checks (one every 30 minutes).
      </div>
    );
  }
  const W = 640, H = height, padX = 8, padTop = 16, padBottom = 22;
  const t0 = new Date(checks[0].checked_at).getTime();
  const t1 = new Date(checks[checks.length - 1].checked_at).getTime();
  const max = Math.max(400, ...checks.map((c) => c.response_ms || 0)) * 1.15;
  const x = (t: string) => padX + ((new Date(t).getTime() - t0) / Math.max(1, t1 - t0)) * (W - padX * 2);
  const y = (ms: number) => H - padBottom - (ms / max) * (H - padTop - padBottom);
  const ups = checks.filter((c) => c.response_ms != null);
  // break the line wherever a check failed, so outages show as gaps
  let prevUp = false;
  const line = checks.map((c) => {
    if (c.response_ms == null) { prevUp = false; return ""; }
    const seg = `${prevUp ? "L" : "M"}${x(c.checked_at).toFixed(1)} ${y(c.response_ms).toFixed(1)}`;
    prevUp = true;
    return seg;
  }).join(" ");
  const areaLine = ups.map((c, i) => `${i ? "L" : "M"}${x(c.checked_at).toFixed(1)} ${y(c.response_ms!).toFixed(1)}`).join(" ");
  const area = ups.length ? `${areaLine} L${x(ups[ups.length - 1].checked_at).toFixed(1)} ${H - padBottom} L${x(ups[0].checked_at).toFixed(1)} ${H - padBottom} Z` : "";
  const fmt = (t: number) => new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Response time from ${fmt(t0)} to ${fmt(t1)}`}>
      <defs>
        <linearGradient id="rc-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12b371" stopOpacity="0.28" /><stop offset="1" stopColor="#12b371" stopOpacity="0" /></linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <g key={f}>
          <line x1={padX} x2={W - padX} y1={y(max * f)} y2={y(max * f)} stroke="var(--line)" />
          <text x={padX + 2} y={y(max * f) - 5} fontSize="10" fill="var(--muted)" fontWeight="600" stroke="white" strokeWidth="3" paintOrder="stroke">{Math.round(max * f)} ms</text>
        </g>
      ))}
      {checks.filter((c) => !c.is_up).map((c) => (
        <rect key={c.checked_at} x={x(c.checked_at) - 3} y={padTop} width="6" height={H - padTop - padBottom} rx="3" fill="var(--crit)" opacity="0.35"><title>Down at {fmt(new Date(c.checked_at).getTime())}</title></rect>
      ))}
      <path d={area} fill="url(#rc-area)" />
      <path d={line} fill="none" stroke="var(--mint-500)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <text x={padX} y={H - 6} fontSize="10" fill="var(--muted)" fontWeight="600">{fmt(t0)}</text>
      <text x={W - padX} y={H - 6} textAnchor="end" fontSize="10" fill="var(--muted)" fontWeight="600">{fmt(t1)}</text>
    </svg>
  );
}
