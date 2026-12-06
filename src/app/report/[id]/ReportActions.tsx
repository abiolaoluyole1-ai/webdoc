"use client";

import { Activity, Check, Copy, Link2Off, RotateCw, Save, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Access } from "@/lib/report";

export default function ReportActions({ scanId, url, access, done }: { scanId: string; url: string; access: Access; done: boolean }) {
  const router = useRouter();
  const [token, setToken] = useState(access.shareToken);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const shareUrl = token && origin ? `${origin}/r/${token}` : null;

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the link is visible to copy by hand */ }
  }

  async function share(enable: boolean) {
    setBusy("share");
    setMsg(null);
    const r = await fetch(`/api/scans/${scanId}/share`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ enable }) });
    const d = await r.json().catch(() => ({}));
    setBusy(null);
    if (!r.ok) return setMsg({ text: d.error || "Something went wrong.", ok: false });
    setToken(d.token);
    if (d.token) copy(`${window.location.origin}/r/${d.token}`);
    setMsg({ text: d.token ? "Share link created and copied." : "Share link turned off. The old link no longer works.", ok: true });
  }

  async function claim() {
    setBusy("claim");
    const r = await fetch(`/api/scans/${scanId}/claim`, { method: "POST" });
    setBusy(null);
    if (r.ok) router.refresh();
    else setMsg({ text: (await r.json()).error, ok: false });
  }

  async function monitor() {
    setBusy("monitor");
    const r = await fetch("/api/monitors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
    const d = await r.json().catch(() => ({}));
    setBusy(null);
    if (r.ok) router.push(`/monitors/${d.id}`);
    else setMsg({ text: d.error, ok: false });
  }

  return (
    <div className="flex flex-col gap-3 w-full lg:w-72">
      {done && access.canClaim && (
        access.signedIn
          ? <button onClick={claim} disabled={!!busy} className="btn btn-mint w-full"><Save size={17} /> Save to my account</button>
          : <Link href={`/login?mode=signup&next=${encodeURIComponent(`/report/${scanId}?claim=1`)}`} className="btn btn-mint w-full"><Save size={17} /> Sign up to save this report</Link>
      )}
      {done && access.role === "owner" && (
        <>
          {!token ? (
            <button onClick={() => share(true)} disabled={!!busy} className="btn btn-primary w-full"><Share2 size={17} /> Share report</button>
          ) : (
            <div className="rounded-2xl border border-line bg-[#f7faf8] p-3">
              <p className="text-xs font-bold text-muted mb-2 flex justify-between"><span>Public link</span><span className="tnum">{access.shareViews} view{access.shareViews === 1 ? "" : "s"}</span></p>
              <div className="flex gap-2">
                <input readOnly value={shareUrl ?? ""} aria-label="Share link" onFocus={(e) => e.currentTarget.select()} className="input !min-h-0 !py-2 !px-3 !text-xs font-mono !rounded-xl" />
                <button onClick={() => shareUrl && copy(shareUrl)} className="btn btn-primary btn-sm !px-3" aria-label="Copy link">{copied ? <Check size={16} /> : <Copy size={16} />}</button>
              </div>
              <button onClick={() => share(false)} disabled={!!busy} className="mt-2 text-xs font-semibold text-muted hover:text-crit inline-flex items-center gap-1.5"><Link2Off size={13} /> Turn off link</button>
            </div>
          )}
          <button onClick={monitor} disabled={!!busy} className="btn btn-soft w-full"><Activity size={17} /> {busy === "monitor" ? "Adding…" : "Monitor 24/7"}</button>
        </>
      )}
      {access.role !== "shared" && (
        <Link href={`/scan?url=${encodeURIComponent(url)}`} className="btn btn-ghost w-full"><RotateCw size={16} /> Run again</Link>
      )}
      {msg && <p role="status" className={`text-xs font-semibold ${msg.ok ? "text-mint-600" : "text-crit"}`}>{msg.text}</p>}
    </div>
  );
}
