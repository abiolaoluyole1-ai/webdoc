"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const small = "rounded-full border px-3 py-1 text-xs disabled:opacity-50";

export function BlockButton({ id, blocked }: { id: string; blocked: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  async function go() {
    setBusy(true);
    const r = await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ blocked: !blocked }) });
    setBusy(false);
    setConfirm(false);
    if (r.ok) router.refresh();
    else alertless((await r.json()).error);
  }
  if (!blocked && !confirm) return <button onClick={() => setConfirm(true)} className={`${small} border-crit/40 text-crit hover:bg-crit hover:text-white`}>Block</button>;
  if (!blocked && confirm) return (
    <span className="flex gap-2">
      <button disabled={busy} onClick={go} className={`${small} bg-crit border-crit text-white`}>Confirm block</button>
      <button onClick={() => setConfirm(false)} className="text-xs text-ink-soft">Cancel</button>
    </span>
  );
  return <button disabled={busy} onClick={go} className={`${small} border-ink hover:bg-ink hover:text-paper`}>Unblock</button>;
}

export function DeleteScanButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  if (!confirm) return <button onClick={() => setConfirm(true)} className="text-xs text-ink-soft hover:text-crit">Delete</button>;
  return (
    <span className="flex gap-2 text-xs">
      <button className="text-crit font-medium" onClick={async () => { await fetch(`/api/scans/${id}`, { method: "DELETE" }); router.refresh(); }}>Confirm</button>
      <button className="text-ink-soft" onClick={() => setConfirm(false)}>Cancel</button>
    </span>
  );
}

export function ToggleMonitorButton({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch(`/api/monitors/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ is_active: !active }) });
        router.refresh();
      }}
      className={`${small} border-ink hover:bg-ink hover:text-paper`}
    >
      {active ? "Stop" : "Resume"}
    </button>
  );
}

function alertless(msg?: string) {
  // no browser dialogs; surface errors in the console for the admin
  if (msg) console.warn(msg);
}
