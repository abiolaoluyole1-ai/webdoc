"use client";

import { Pause, Play, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MonitorControls({ id, active, redirectAfterDelete }: { id: string; active: boolean; redirectAfterDelete?: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button disabled={busy} className="btn btn-ghost btn-sm" onClick={async () => {
        setBusy(true);
        await fetch(`/api/monitors/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ is_active: !active }) });
        setBusy(false);
        router.refresh();
      }}>{active ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Resume</>}</button>
      {confirm ? (
        <>
          <button disabled={busy} className="btn btn-danger btn-sm" onClick={async () => {
            setBusy(true);
            await fetch(`/api/monitors/${id}`, { method: "DELETE" });
            if (redirectAfterDelete) router.push(redirectAfterDelete);
            router.refresh();
          }}>Yes, remove</button>
          <button className="btn btn-sm text-muted" onClick={() => setConfirm(false)}>Cancel</button>
        </>
      ) : (
        <button className="btn btn-sm text-muted hover:text-crit" onClick={() => setConfirm(true)}><Trash2 size={15} /> Remove</button>
      )}
    </div>
  );
}
