"use client";

import { Ban, Pause, Play, Trash2, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function BlockButton({ id, blocked }: { id: string; blocked: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function go() {
    setBusy(true);
    const r = await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ blocked: !blocked }) });
    setBusy(false);
    setConfirm(false);
    if (r.ok) router.refresh();
    else setErr((await r.json().catch(() => ({}))).error || "Failed");
  }
  if (blocked) return <button disabled={busy} onClick={go} className="btn btn-ghost btn-sm"><UserCheck size={14} /> Unblock</button>;
  if (!confirm) return <button onClick={() => setConfirm(true)} className="btn btn-danger btn-sm"><Ban size={14} /> Block</button>;
  return (
    <span className="flex items-center gap-1.5">
      <button disabled={busy} onClick={go} className="btn btn-sm bg-crit text-white">Confirm</button>
      <button onClick={() => setConfirm(false)} className="text-xs font-semibold text-muted px-1">Cancel</button>
      {err && <span className="text-xs text-crit">{err}</span>}
    </span>
  );
}

export function DeleteScanButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  if (!confirm) return <button onClick={() => setConfirm(true)} aria-label="Delete checkup" className="grid place-items-center w-8 h-8 rounded-full text-muted hover:bg-crit-bg hover:text-crit"><Trash2 size={15} /></button>;
  return (
    <span className="flex gap-1.5 text-xs">
      <button className="btn btn-danger btn-sm !min-h-0 !py-1.5" onClick={async () => { await fetch(`/api/scans/${id}`, { method: "DELETE" }); router.refresh(); }}>Delete</button>
      <button className="font-semibold text-muted px-1" onClick={() => setConfirm(false)}>Cancel</button>
    </span>
  );
}

export function ToggleMonitorButton({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch(`/api/monitors/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ is_active: !active }) });
        setBusy(false);
        router.refresh();
      }}
      className="btn btn-ghost btn-sm"
    >
      {active ? <><Pause size={14} /> Stop</> : <><Play size={14} /> Resume</>}
    </button>
  );
}
