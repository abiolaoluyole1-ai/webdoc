export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="var(--ink)" />
        <path d="M5 15h4l2-5 3 9 2.5-6 1.5 2H23" fill="none" stroke="var(--vital)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-tight">WebDoc</span>
    </span>
  );
}
