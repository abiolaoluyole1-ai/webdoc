import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

async function owned(id: string) {
  const viewer = await getViewer();
  if (!viewer) return null;
  const { data } = await createAdminClient().from("wd_monitors").select("id,user_id").eq("id", id).maybeSingle();
  if (viewer.isDemo) return null; // demo visitors can look, not change
  return data && (data.user_id === viewer.id || viewer.isAdmin) ? data : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await owned(id))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { is_active } = await req.json().catch(() => ({}));
  await createAdminClient().from("wd_monitors").update({ is_active: !!is_active }).eq("id", id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await owned(id))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  await createAdminClient().from("wd_monitors").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
