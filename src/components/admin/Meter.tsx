import type { LucideIcon } from "lucide-react";

export default function Meter({ label, value, limit, unit = "", note, Icon }: { label: string; value: number; limit?: number; unit?: string; note?: string; Icon?: LucideIcon }) {
  const pct = limit ? Math.min(100, (value / limit) * 100) : 0;
  const color = pct >= 90 ? "var(--crit)" : pct >= 70 ? "var(--warn)" : "var(--mint-500)";
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold flex items-center gap-2">{Icon && <span className="grid place-items-center w-8 h-8 rounded-xl bg-mint-50 text-mint-600"><Icon size={16} /></span>}{label}</p>
        <p className="text-sm font-bold tnum">{value.toLocaleString()}{unit}{limit ? <span className="text-muted font-semibold"> / {limit.toLocaleString()}{unit}</span> : null}</p>
      </div>
      {limit ? (
        <div className="mt-4 h-2.5 rounded-full bg-mint-50 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
          <div className="h-full rounded-full" style={{ width: `${Math.max(pct, value ? 2 : 0)}%`, background: color }} />
        </div>
      ) : null}
      {note && <p className="mt-3 text-xs text-muted leading-relaxed">{note}</p>}
    </div>
  );
}
