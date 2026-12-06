import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

/** Admin blocks or unblocks a user. Blocking also pauses their monitors. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return NextResponse.json({ error: "Admins only" }, { status: 403 });
  if (id === viewer.id) return NextResponse.json({ error: "You can't block yourself." }, { status: 400 });
  const { blocked } = await req.json().catch(() => ({}));
  const db = createAdminClient();
  await db.from("wd_profiles").update({ is_blocked: !!blocked }).eq("id", id);
  if (blocked) await db.from("wd_monitors").update({ is_active: false }).eq("user_id", id);
  await db.from("wd_events").insert({ type: "admin_action", meta: { action: blocked ? "block" : "unblock", user_id: id, by: viewer.id } });
  return NextResponse.json({ ok: true });
}
