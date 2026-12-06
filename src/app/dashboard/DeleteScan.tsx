"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteScan({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return <button onClick={() => setConfirming(true)} className="text-xs text-ink-soft hover:text-crit">Delete</button>;
  }
  return (
    <span className="flex gap-2 text-xs">
      <button onClick={async () => { await fetch(`/api/scans/${id}`, { method: "DELETE" }); router.refresh(); }} className="text-crit font-medium">Confirm</button>
      <button onClick={() => setConfirming(false)} className="text-ink-soft">Cancel</button>
    </span>
  );
}
