/** Dependency-free bar chart for daily counts. */
export default function BarChart({ data, label }: { data: { day: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const W = 560, H = 130, gap = 6;
  const bw = (W - gap * (data.length - 1)) / Math.max(1, data.length);
  const total = data.reduce((s, d) => s + d.n, 0);
  return (
    <figure>
      <div className="flex items-baseline justify-between mb-3">
        <figcaption className="font-bold">{label}</figcaption>
        <span className="text-xs font-semibold text-muted">{total} in {data.length} days</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={`${label}: ${total} in the last ${data.length} days`}>
        <defs><linearGradient id="bar-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34cf8b" /><stop offset="1" stopColor="#0a925b" /></linearGradient></defs>
        {data.map((d, i) => {
          const h = Math.max(d.n ? 4 : 2, (d.n / max) * H);
          const x = i * (bw + gap);
          return (
            <g key={d.day}>
              <title>{`${d.day}: ${d.n}`}</title>
              <rect x={x} y={H - h} width={bw} height={h} rx="5" fill={d.n ? "url(#bar-g)" : "var(--line)"} />
              {(i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
                <text x={x + bw / 2} y={H + 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)">{d.day.slice(5)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
