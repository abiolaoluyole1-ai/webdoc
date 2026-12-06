export default function Meter({ label, value, limit, unit = "", note }: { label: string; value: number; limit?: number; unit?: string; note?: string }) {
  const pct = limit ? Math.min(100, (value / limit) * 100) : 0;
  const color = pct >= 90 ? "bg-crit" : pct >= 70 ? "bg-warn" : "bg-vital";
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <p className="font-mono text-sm">
          {value.toLocaleString()}{unit}{limit ? <span className="text-ink-soft"> / {limit.toLocaleString()}{unit}</span> : null}
        </p>
      </div>
      {limit ? (
        <div className="mt-3 h-2 rounded-full bg-paper-2 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
          <div className={`h-full ${color}`} style={{ width: `${Math.max(pct, value ? 1.5 : 0)}%` }} />
        </div>
      ) : null}
      {note && <p className="mt-2 text-xs text-ink-soft">{note}</p>}
    </div>
  );
}
