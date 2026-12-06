import { NextResponse } from "next/server";
import { getReport } from "@/lib/report";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
  return NextResponse.json(report, { headers: { "cache-control": "no-store" } });
}
