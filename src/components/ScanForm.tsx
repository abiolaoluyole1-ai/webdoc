"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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

export default function ScanForm({ size = "lg" }: { size?: "lg" | "sm" }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError("That doesn't look like a website address. Try something like example.com");
      return;
    }
    setError(null);
    router.push(`/scan?url=${encodeURIComponent(url)}`);
  }

  const big = size === "lg";
  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className={`flex items-center gap-2 rounded-2xl border border-ink bg-white shadow-[4px_4px_0_var(--ink)] ${big ? "p-2" : "p-1.5"}`}>
        <span className="pl-3 font-mono text-sm text-ink-soft hidden sm:inline">https://</span>
        <input
          aria-label="Website address"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="yourwebsite.com"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`flex-1 min-w-0 bg-transparent outline-none font-mono ${big ? "text-lg py-2" : "text-base py-1"} pl-2 sm:pl-0`}
        />
        <button
          type="submit"
          className={`rounded-xl bg-vital text-white font-medium hover:bg-vital-deep transition-colors ${big ? "px-5 py-3" : "px-4 py-2 text-sm"}`}
        >
          Run checkup
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-crit">{error}</p>}
    </form>
  );
}
