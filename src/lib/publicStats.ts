import "server-only";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

/** Real numbers for the landing page (cached for 5 minutes). */
export const getPublicStats = unstable_cache(
  async () => {
    try {
      const db = createAdminClient();
      const [{ count: scans }, { data: pages }, { count: monitors }, { count: fixes }] = await Promise.all([
        db.from("wd_scans").select("id", { count: "exact", head: true }).eq("status", "done"),
        db.from("wd_scans").select("pages_scanned").eq("status", "done").limit(5000),
        db.from("wd_monitors").select("id", { count: "exact", head: true }).eq("is_active", true),
        db.from("wd_issues").select("id", { count: "exact", head: true }).not("ai_explanation", "is", null),
      ]);
      return {
        scans: scans ?? 0,
        pages: (pages || []).reduce((s, r) => s + (r.pages_scanned || 0), 0),
        monitors: monitors ?? 0,
        fixes: fixes ?? 0,
      };
    } catch {
      return null;
    }
  },
  ["public-stats"],
  { revalidate: 300 },
);
