"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MonitorControls({ id, active, redirectAfterDelete }: { id: string; active: boolean; redirectAfterDelete?: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const btn = "rounded-full border border-ink px-4 py-1.5 text-sm hover:bg-ink hover:text-paper";
  return (
    <div className="flex flex-wrap gap-2">
      <button className={btn} onClick={async () => {
        await fetch(`/api/monitors/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ is_active: !active }) });
        router.refresh();
      }}>{active ? "Pause" : "Resume"}</button>
      {confirm ? (
        <>
          <button className={`${btn} border-crit text-crit hover:bg-crit hover:text-white`} onClick={async () => {
            await fetch(`/api/monitors/${id}`, { method: "DELETE" });
            if (redirectAfterDelete) router.push(redirectAfterDelete);
            router.refresh();
          }}>Yes, remove</button>
          <button className="text-sm text-ink-soft" onClick={() => setConfirm(false)}>Cancel</button>
        </>
      ) : (
        <button className="text-sm text-ink-soft hover:text-crit px-2" onClick={() => setConfirm(true)}>Remove</button>
      )}
    </div>
  );
}
