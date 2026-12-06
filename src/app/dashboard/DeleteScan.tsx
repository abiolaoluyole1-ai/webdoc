"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteScan({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!confirming) {
    return <button onClick={() => setConfirming(true)} aria-label="Delete this checkup" className="grid place-items-center w-8 h-8 rounded-full text-muted hover:bg-crit-bg hover:text-crit"><Trash2 size={15} /></button>;
  }
  return (
    <span className="flex gap-1.5 text-xs">
      <button disabled={busy} onClick={async () => { setBusy(true); await fetch(`/api/scans/${id}`, { method: "DELETE" }); router.refresh(); }} className="btn btn-danger btn-sm !min-h-0 !py-1.5">Delete</button>
      <button onClick={() => setConfirming(false)} className="px-2 font-semibold text-muted">Cancel</button>
    </span>
  );
}
