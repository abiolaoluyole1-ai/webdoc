/** Tiny dependency-free bar chart for daily counts. */
export default function BarChart({ data, label }: { data: { day: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.n));
  const W = 560, H = 120, gap = 6;
  const bw = (W - gap * (data.length - 1)) / Math.max(1, data.length);
  const total = data.reduce((s, d) => s + d.n, 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label={`${label}: ${total} in the last ${data.length} days`}>
        {data.map((d, i) => {
          const h = Math.max(d.n ? 3 : 1, (d.n / max) * H);
          const x = i * (bw + gap);
          return (
            <g key={d.day}>
              <title>{`${d.day}: ${d.n}`}</title>
              <rect x={x} y={H - h} width={bw} height={h} rx="3" fill={d.n ? "var(--vital)" : "var(--line)"} />
              {(i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
                <text x={x + bw / 2} y={H + 14} textAnchor="middle" fontSize="10" fill="var(--ink-soft)" className="font-mono">{d.day.slice(5)}</text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-ink-soft mt-1">{label} · last {data.length} days · {total} total</figcaption>
    </figure>
  );
}
