"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Heartbeat from "@/components/Heartbeat";

export default function StartScan() {
  const params = useSearchParams();
  const router = useRouter();
  const url = params.get("url") || "";
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!url) {
      setError("No website address was given.");
      return;
    }
    fetch("/api/scans", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) })
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.id) throw new Error(data.error || "Couldn't start the checkup.");
        router.replace(`/report/${data.id}`);
      })
      .catch((e: Error) => setError(e.message));
  }, [url, router]);

  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      {error ? (
        <>
          <h1 className="font-display text-4xl">We couldn&apos;t start that checkup</h1>
          <p className="mt-4 text-crit">{error}</p>
          <Link href="/" className="inline-block mt-8 rounded-full border border-ink px-5 py-2 hover:bg-ink hover:text-paper">Try another address</Link>
        </>
      ) : (
        <>
          <Heartbeat />
          <h1 className="font-display text-4xl mt-6">Preparing the checkup…</h1>
          <p className="mt-3 font-mono text-sm text-ink-soft break-all">{url}</p>
        </>
      )}
    </section>
  );
}
