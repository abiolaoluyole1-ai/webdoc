import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface Report {
  scan: {
    id: string; url: string; domain: string; status: string; error: string | null;
    scores: Record<string, number>; summary: Record<string, unknown>;
    pages_scanned: number; issue_count: number; duration_ms: number | null;
    created_at: string; finished_at: string | null; user_id: string | null;
  };
  pages: { url: string; status_code: number | null; title: string | null; load_ms: number | null; issue_count: number; word_count: number | null }[];
  issues: { id: number; page_url: string | null; category: string; severity: string; code: string; title: string; detail: string | null; ai_explanation: string | null }[];
}

/** Guest scans are viewable by their (unguessable) id; account scans only by their owner or an admin. */
export async function getReport(id: string): Promise<Report | null> {
  if (!UUID.test(id)) return null;
  const db = createAdminClient();
  const { data: scan } = await db
    .from("wd_scans")
    .select("id,url,domain,status,error,scores,summary,pages_scanned,issue_count,duration_ms,created_at,finished_at,user_id")
    .eq("id", id)
    .single();
  if (!scan) return null;

  if (scan.user_id) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    if (user.id !== scan.user_id) {
      const { data: me } = await db.from("wd_profiles").select("is_admin").eq("id", user.id).single();
      if (!me?.is_admin) return null;
    }
  }

  if (scan.status !== "done") return { scan, pages: [], issues: [] };
  const [{ data: pages }, { data: issues }] = await Promise.all([
    db.from("wd_scan_pages").select("url,status_code,title,load_ms,issue_count,word_count").eq("scan_id", id).order("id"),
    db.from("wd_issues").select("id,page_url,category,severity,code,title,detail,ai_explanation").eq("scan_id", id).order("id"),
  ]);
  return { scan, pages: pages || [], issues: issues || [] };
}
