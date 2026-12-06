import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { getScanRow } from "@/lib/report";
import { createAdminClient } from "@/lib/supabase/admin";

/** Owner turns a public share link on ({enable:true}) or off ({enable:false}). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const row = await getScanRow(id);
  if (!viewer || !row || row.user_id !== viewer.id) return NextResponse.json({ error: "Only the owner can share this report." }, { status: 403 });
  if (row.status !== "done") return NextResponse.json({ error: "Wait for the checkup to finish." }, { status: 400 });
  const { enable } = await req.json().catch(() => ({ enable: true }));
  const token = enable ? row.share_token || randomBytes(16).toString("base64url") : null;
  const db = createAdminClient();
  await db.from("wd_scans").update({ share_token: token }).eq("id", id);
  if (enable && !row.share_token) await db.from("wd_events").insert({ type: "share_created", meta: { scan_id: id } });
  return NextResponse.json({ token });
}
