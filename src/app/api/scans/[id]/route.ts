import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { getReport, getScanRow } from "@/lib/report";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getReport(id);
  if (!r) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  return NextResponse.json(r.report, { headers: { "cache-control": "no-store" } });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const row = await getScanRow(id);
  if (!viewer || !row || (row.user_id !== viewer.id && !viewer.isAdmin)) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (viewer.isDemo) return NextResponse.json({ error: "The demo account is read-only for deleting. Create a free account to manage your own checkups." }, { status: 403 });
  await createAdminClient().from("wd_scans").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
