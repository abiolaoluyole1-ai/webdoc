import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { claimScan } from "@/lib/report";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const ok = await claimScan(id, viewer);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "This report can't be saved to your account." }, { status: 403 });
}
