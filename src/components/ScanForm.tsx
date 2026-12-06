"use client";

import { ArrowRight, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

export function normalizeUrl(input: string): string | null {
  let v = input.trim();
  if (!v) return null;
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export default function ScanForm({ size = "lg", tone = "light", autoFocus = false }: { size?: "lg" | "sm"; tone?: "light" | "dark"; autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const uid = useId();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError("That doesn't look like a website address. Try something like example.com");
      return;
    }
    setError(null);
    setBusy(true);
    router.push(`/scan?url=${encodeURIComponent(url)}`);
  }

  const big = size === "lg";
  return (
    <form onSubmit={onSubmit} className="w-full" noValidate>
      <div className={`flex items-center gap-2 rounded-full bg-white border ${tone === "dark" ? "border-white/20" : "border-line-2"} shadow-card focus-within:border-mint-500 focus-within:ring-4 focus-within:ring-mint-500/15 transition ${big ? "p-2 pl-5" : "p-1.5 pl-4"}`}>
        <Globe className="shrink-0 text-muted" size={big ? 20 : 18} aria-hidden="true" />
        <label htmlFor={`scan-${uid}`} className="sr-only">Website address</label>
        <input
          id={`scan-${uid}`}
          value={value}
          onChange={(e) => { setValue(e.target.value); if (error) setError(null); }}
          placeholder="yourwebsite.com"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          enterKeyHint="go"
          aria-invalid={!!error}
          aria-describedby={error ? `scan-err-${uid}` : undefined}
          className={`flex-1 w-0 min-w-0 bg-transparent outline-none font-medium text-ink placeholder:text-muted/70 ${big ? "text-lg py-2" : "text-base py-1.5"}`}
        />
        <button type="submit" disabled={busy} className={`btn btn-primary ${big ? "px-6" : "btn-sm px-4"}`}>
          <span className={big ? "hidden sm:inline" : "hidden sm:inline"}>{busy ? "Starting…" : "Run checkup"}</span>
          <span className="sm:hidden">{busy ? "…" : "Check"}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      {error && <p id={`scan-err-${uid}`} role="alert" className={`mt-3 text-sm font-medium ${tone === "dark" ? "text-red-200" : "text-crit"} pl-5`}>{error}</p>}
    </form>
  );
}
