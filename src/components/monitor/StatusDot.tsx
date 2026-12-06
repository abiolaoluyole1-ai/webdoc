export default function StatusDot({ status, active }: { status: string | null; active: boolean }) {
  const color = !active ? "bg-ink-soft/40" : status === "up" ? "bg-vital" : status === "down" ? "bg-crit" : "bg-warn";
  const label = !active ? "Paused" : status === "up" ? "Up" : status === "down" ? "Down" : "Checking";
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className={`relative inline-block w-2.5 h-2.5 rounded-full ${color}`}>
        {active && status === "up" && <span className="absolute inset-0 rounded-full bg-vital animate-ping opacity-60" />}
      </span>
      {label}
    </span>
  );
}
