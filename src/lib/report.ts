import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getViewer, type Viewer } from "@/lib/auth";
import { clientHash } from "@/lib/util/request";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SCAN_COLS = "id,url,domain,status,error,scores,summary,pages_scanned,issue_count,duration_ms,created_at,finished_at,user_id,client_hash,share_token,share_views";

export interface Report {
  scan: {
    id: string; url: string; domain: string; status: string; error: string | null;
    scores: Record<string, number>; summary: Record<string, unknown>;
    pages_scanned: number; issue_count: number; duration_ms: number | null;
    created_at: string; finished_at: string | null;
  };
  pages: { url: string; status_code: number | null; title: string | null; load_ms: number | null; issue_count: number; word_count: number | null }[];
  issues: { id: number; page_url: string | null; category: string; severity: string; code: string; title: string; detail: string | null; ai_explanation: string | null }[];
}

export interface Access {
  role: "owner" | "guest-creator" | "guest" | "admin" | "shared";
  canClaim: boolean;
  shareToken: string | null;
  shareViews: number;
  signedIn: boolean;
}

type ScanRow = Report["scan"] & { user_id: string | null; client_hash: string | null; share_token: string | null; share_views: number };

async function loadChildren(row: ScanRow): Promise<Report> {
  const { user_id: _u, client_hash: _c, share_token: _s, share_views: _v, ...scan } = row;
  if (row.status !== "done") return { scan, pages: [], issues: [] };
  const db = createAdminClient();
  const [{ data: pages }, { data: issues }] = await Promise.all([
    db.from("wd_scan_pages").select("url,status_code,title,load_ms,issue_count,word_count").eq("scan_id", row.id).order("id"),
    db.from("wd_issues").select("id,page_url,category,severity,code,title,detail,ai_explanation").eq("scan_id", row.id).order("id"),
  ]);
  return { scan, pages: pages || [], issues: issues || [] };
}

export async function getScanRow(id: string): Promise<ScanRow | null> {
  if (!UUID.test(id)) return null;
  const { data } = await createAdminClient().from("wd_scans").select(SCAN_COLS).eq("id", id).single();
  return (data as ScanRow) ?? null;
}

/** Decides who may see a scan. Guest scans: anyone with the (unguessable) link. Account scans: owner or admin. */
export async function resolveAccess(row: ScanRow, viewer: Viewer | null): Promise<Access | null> {
  const base = { shareToken: row.share_token, shareViews: row.share_views, signedIn: !!viewer };
  if (row.user_id) {
    if (viewer?.id === row.user_id) return { role: "owner", canClaim: false, ...base };
    if (viewer?.isAdmin) return { role: "admin", canClaim: false, ...base };
    return null;
  }
  const mine = row.client_hash === (await clientHash());
  const fresh = Date.now() - new Date(row.created_at).getTime() < 24 * 3600_000;
  return { role: mine ? "guest-creator" : "guest", canClaim: mine && fresh, ...base, shareToken: null };
}

export async function getReport(id: string): Promise<{ report: Report; access: Access } | null> {
  const row = await getScanRow(id);
  if (!row) return null;
  const access = await resolveAccess(row, await getViewer());
  if (!access) return null;
  return { report: await loadChildren(row), access };
}

export async function getSharedReport(token: string): Promise<Report | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const db = createAdminClient();
  const { data } = await db.from("wd_scans").select(SCAN_COLS).eq("share_token", token).eq("status", "done").single();
  if (!data) return null;
  const row = data as ScanRow;
  await Promise.all([
    db.from("wd_scans").update({ share_views: (row.share_views || 0) + 1 }).eq("id", row.id),
    db.from("wd_events").insert({ type: "share_view", meta: { scan_id: row.id } }),
  ]);
  return loadChildren(row);
}

/** Moves a guest scan into the signed-in user's account (only the visitor who ran it, within 24h). */
export async function claimScan(id: string, viewer: Viewer): Promise<boolean> {
  const row = await getScanRow(id);
  if (!row || row.user_id) return row?.user_id === viewer.id;
  const access = await resolveAccess(row, viewer);
  if (!access?.canClaim) return false;
  const { error } = await createAdminClient().from("wd_scans").update({ user_id: viewer.id }).eq("id", id).is("user_id", null);
  return !error;
}
