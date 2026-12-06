import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface CheckRow { checked_at: string; is_up: boolean; response_ms: number | null; status_code: number | null; error: string | null }

export function uptime(checks: CheckRow[], hours: number): number | null {
  const since = Date.now() - hours * 3600_000;
  const xs = checks.filter((c) => new Date(c.checked_at).getTime() >= since);
  if (!xs.length) return null;
  return Math.round((xs.filter((c) => c.is_up).length / xs.length) * 10000) / 100;
}

export function avgResponse(checks: CheckRow[], hours = 24): number | null {
  const since = Date.now() - hours * 3600_000;
  const xs = checks.filter((c) => c.response_ms != null && new Date(c.checked_at).getTime() >= since).map((c) => c.response_ms!);
  return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
}

export async function checksFor(monitorIds: string[], days = 30): Promise<Map<string, CheckRow[]>> {
  const out = new Map<string, CheckRow[]>();
  if (!monitorIds.length) return out;
  const { data } = await createAdminClient()
    .from("wd_monitor_checks")
    .select("monitor_id,checked_at,is_up,response_ms,status_code,error")
    .in("monitor_id", monitorIds)
    .gte("checked_at", new Date(Date.now() - days * 86400_000).toISOString())
    .order("checked_at", { ascending: true })
    .limit(5000);
  for (const r of data || []) out.set(r.monitor_id, [...(out.get(r.monitor_id) || []), r]);
  return out;
}
