"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AddMonitor({ disabled, defaultUrl = "" }: { disabled?: boolean; defaultUrl?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(defaultUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetch("/api/monitors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(d.error || "Couldn't add the monitor.");
    setUrl("");
    router.refresh();
  }

  if (disabled) return <p className="text-sm text-ink-soft">You&apos;re watching 3 sites, the free limit. Remove one to add another.</p>;
  return (
    <form onSubmit={add} className="flex flex-col sm:flex-row gap-2">
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourwebsite.com" required aria-label="Website to monitor"
        autoCapitalize="none" autoCorrect="off" spellCheck={false}
        className="flex-1 rounded-xl border border-line bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-ink" />
      <button disabled={busy} className="rounded-xl bg-ink text-paper px-4 py-2.5 text-sm font-medium disabled:opacity-60">{busy ? "Adding…" : "Start monitoring"}</button>
      {error && <p role="alert" className="text-sm text-crit sm:basis-full">{error}</p>}
    </form>
  );
}
