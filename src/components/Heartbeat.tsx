export default function Heartbeat({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-sm overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 80" className="w-full">
        <defs>
          <linearGradient id="hb-fade" x1="0" x2="1">
            <stop offset="0" stopColor="white" />
            <stop offset="0.2" stopColor="white" stopOpacity="0" />
            <stop offset="0.8" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
        </defs>
        <g className="beat">
          <path d="M0 50 H60 L72 50 L80 22 L92 72 L102 36 L110 50 H200 L212 50 L220 22 L232 72 L242 36 L250 50 H340 L352 50 L360 22 L372 72 L382 36 L390 50 H480 L492 50 L500 22 L512 72 L522 36 L530 50 H620"
            fill="none" stroke="var(--mint-500)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <rect width="400" height="80" fill="url(#hb-fade)" />
      </svg>
    </div>
  );
}
