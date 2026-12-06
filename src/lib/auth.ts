import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export interface Viewer {
  id: string;
  email: string | null;
  name: string | null;
  isAdmin: boolean;
  isBlocked: boolean;
  isDemo: boolean;
}

export const DEMO_EMAIL = "demo@webdoc.example";

export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const db = createAdminClient();
  const { data: p } = await db.from("wd_profiles").select("full_name,is_admin,is_blocked").eq("id", user.id).single();
  return {
    id: user.id,
    email: user.email ?? null,
    name: p?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null,
    isAdmin: !!p?.is_admin,
    isBlocked: !!p?.is_blocked,
    isDemo: user.email === DEMO_EMAIL,
  };
}

/** Only allow redirects to paths on this site. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
