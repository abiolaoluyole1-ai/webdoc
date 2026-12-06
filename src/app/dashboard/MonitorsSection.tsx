import Link from "next/link";
import AddMonitor from "@/components/monitor/AddMonitor";
import StatusDot from "@/components/monitor/StatusDot";
import { avgResponse, checksFor, uptime } from "@/lib/monitor/stats";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function MonitorsSection({ userId }: { userId: string }) {
  const { data } = await createAdminClient()
    .from("wd_monitors")
    .select("id,name,url,is_active,last_status,last_checked_at,last_response_ms")
    .eq("user_id", userId)
    .order("created_at");
  const monitors = data || [];
  const checks = await checksFor(monitors.map((m) => m.id), 1);

  return (
    <section className="mt-8 rounded-3xl border border-ink bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl">24/7 monitoring</h2>
          <p className="text-sm text-ink-soft">We check each site every 30 minutes and email you if it goes down. {monitors.length}/3 used.</p>
        </div>
      </div>
      {monitors.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {monitors.map((m) => {
            const c = checks.get(m.id) || [];
            const up = uptime(c, 24);
            const avg = avgResponse(c, 24);
            return (
              <li key={m.id}>
                <Link href={`/monitors/${m.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3 hover:bg-paper/60 -mx-2 px-2 rounded-lg">
                  <span className="w-24"><StatusDot status={m.last_status} active={m.is_active} /></span>
                  <span className="flex-1 min-w-40">
                    <span className="font-medium">{m.name}</span>
                    <span className="block font-mono text-xs text-ink-soft truncate">{m.url}</span>
                  </span>
                  <span className="text-sm"><span className="text-ink-soft">24h uptime </span><span className="font-mono">{up != null ? `${up}%` : "–"}</span></span>
                  <span className="text-sm"><span className="text-ink-soft">Avg </span><span className="font-mono">{avg != null ? `${avg} ms` : "–"}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5"><AddMonitor disabled={monitors.length >= 3} /></div>
    </section>
  );
}
