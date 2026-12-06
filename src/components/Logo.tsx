export default function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="wd-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#12b371" />
            <stop offset="1" stopColor="#0d4a35" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="10" fill="url(#wd-g)" />
        <path d="M6 17h4.5l2.2-5.5 3.3 10 2.8-7 1.7 2.5H26" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`text-[1.2rem] font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>WebDoc</span>
    </span>
  );
}
