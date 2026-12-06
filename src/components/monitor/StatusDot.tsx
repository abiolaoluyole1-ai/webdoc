export default function StatusDot({ status, active, small = false }: { status: string | null; active: boolean; small?: boolean }) {
  const color = !active ? "bg-muted/40" : status === "up" ? "bg-mint-500" : status === "down" ? "bg-crit" : "bg-warn";
  const label = !active ? "Paused" : status === "up" ? "Up" : status === "down" ? "Down" : "Checking…";
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${small ? "text-xs" : "text-sm"}`}>
      <span className={`relative inline-block ${small ? "w-2 h-2" : "w-2.5 h-2.5"} rounded-full ${color}`}>
        {active && status === "up" && <span className="absolute inset-0 rounded-full bg-mint-500 animate-ping opacity-60 motion-reduce:hidden" />}
      </span>
      {label}
    </span>
  );
}
