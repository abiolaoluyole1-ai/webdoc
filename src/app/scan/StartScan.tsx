"use client";

import { AlertTriangle } from "lucide-react";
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
    <section className="glow-hero min-h-[70vh]">
      <div className="mx-auto max-w-lg px-5 py-20">
        <div className="card-lg p-8 text-center rise">
          {error ? (
            <>
              <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-crit-bg text-crit"><AlertTriangle size={26} /></span>
              <h1 className="text-2xl font-extrabold tracking-tight mt-5">We couldn&apos;t start that checkup</h1>
              <p className="mt-2 text-muted">{error}</p>
              <Link href="/new" className="btn btn-primary mt-7">Try another address</Link>
            </>
          ) : (
            <>
              <Heartbeat />
              <h1 className="text-2xl font-extrabold tracking-tight mt-4">Preparing the checkup…</h1>
              <p className="mt-2 font-mono text-sm text-muted break-all">{url}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
