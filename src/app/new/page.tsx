import { History } from "lucide-react";
import Link from "next/link";
import ScanForm from "@/components/ScanForm";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "New checkup" };

export default async function NewCheckup() {
  const viewer = await getViewer();
  let recent: { domain: string; url: string }[] = [];
  if (viewer) {
    const { data } = await createAdminClient().from("wd_scans").select("domain,url").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(30);
    const seen = new Set<string>();
    recent = (data || []).filter((r) => (seen.has(r.domain) ? false : (seen.add(r.domain), true))).slice(0, 6);
  }
  return (
    <section className="glow-hero min-h-[70vh]">
      <div className="mx-auto max-w-2xl px-5 pt-16 pb-20 text-center rise">
        <p className="eyebrow justify-center">New checkup</p>
        <h1 className="h-display text-4xl sm:text-5xl mt-3">Which website should we examine?</h1>
        <p className="mt-3 text-muted">Paste any address. We&apos;ll check up to 25 pages and Google&apos;s speed test in about 30 seconds.</p>
        <div className="mt-8 text-left"><ScanForm autoFocus /></div>
        {recent.length > 0 && (
          <div className="mt-10">
            <p className="text-sm font-semibold text-muted inline-flex items-center gap-2"><History size={16} /> Check again</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {recent.map((r) => (
                <Link key={r.domain} href={`/scan?url=${encodeURIComponent(r.url)}`} className="chip">{r.domain}</Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
