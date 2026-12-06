"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Access } from "@/lib/report";

export default function ReportActions({ scanId, url, access, done }: { scanId: string; url: string; access: Access; done: boolean }) {
  const router = useRouter();
  const [token, setToken] = useState(access.shareToken);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const shareUrl = token && typeof window !== "undefined" ? `${window.location.origin}/r/${token}` : null;

  async function share(enable: boolean) {
    setBusy(true);
    setMsg(null);
    const r = await fetch(`/api/scans/${scanId}/share`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ enable }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(d.error);
    setToken(d.token);
    if (d.token) {
      const link = `${window.location.origin}/r/${d.token}`;
      try {
        await navigator.clipboard.writeText(link);
        setMsg("Link copied. Anyone with it can view this report.");
      } catch {
        setMsg("Share link is on.");
      }
    } else setMsg("Share link turned off.");
  }

  async function claim() {
    setBusy(true);
    const r = await fetch(`/api/scans/${scanId}/claim`, { method: "POST" });
    setBusy(false);
    if (r.ok) router.refresh();
    else setMsg((await r.json()).error);
  }

  const btn = "rounded-full border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-paper disabled:opacity-50";
  return (
    <div className="flex flex-col items-start md:items-end gap-2">
      <div className="flex flex-wrap gap-2">
        {access.role !== "shared" && <Link href={`/scan?url=${encodeURIComponent(url)}`} className={btn}>Run again</Link>}
        {done && access.role === "owner" && (
          token
            ? <button onClick={() => share(false)} disabled={busy} className={btn}>Turn off share link</button>
            : <button onClick={() => share(true)} disabled={busy} className={`${btn} bg-ink text-paper`}>Share report</button>
        )}
        {done && access.role === "owner" && (
          <button onClick={async () => {
            setBusy(true);
            const r = await fetch("/api/monitors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
            const d = await r.json().catch(() => ({}));
            setBusy(false);
            if (r.ok) router.push(`/monitors/${d.id}`);
            else setMsg(d.error);
          }} disabled={busy} className={btn}>Monitor 24/7</button>
        )}
        {done && access.canClaim && (
          access.signedIn
            ? <button onClick={claim} disabled={busy} className={`${btn} bg-vital border-vital text-white hover:bg-vital-deep`}>Save to my account</button>
            : <Link href={`/login?next=${encodeURIComponent(`/report/${scanId}?claim=1`)}`} className={`${btn} bg-vital border-vital text-white hover:bg-vital-deep`}>Sign up to save this report</Link>
        )}
        {access.role === "shared" && <Link href="/" className={`${btn} bg-vital border-vital text-white hover:bg-vital-deep`}>Check your own site</Link>}
      </div>
      {shareUrl && access.role === "owner" && (
        <p className="text-xs text-ink-soft max-w-sm break-all">
          Public link: <a href={shareUrl} className="underline font-mono">{shareUrl}</a> · {access.shareViews} view{access.shareViews === 1 ? "" : "s"}
        </p>
      )}
      {msg && <p className="text-xs text-vital-deep">{msg}</p>}
    </div>
  );
}
