"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AddMonitor({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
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

  if (disabled) return <p className="text-sm text-muted rounded-2xl bg-[#f3f6f4] px-4 py-3">You&apos;re watching 3 sites, the free limit. Remove one to add another.</p>;
  return (
    <form onSubmit={add}>
      <label htmlFor="monitor-url" className="text-sm font-semibold">Add a website to watch</label>
      <div className="mt-2 flex flex-col sm:flex-row gap-2">
        <input id="monitor-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourwebsite.com" required
          autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="url" className="input flex-1" />
        <button disabled={busy} className="btn btn-primary"><Plus size={17} /> {busy ? "Adding…" : "Start monitoring"}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-crit">{error}</p>}
    </form>
  );
}
