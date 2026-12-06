import { notFound, redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { claimScan, getReport } from "@/lib/report";
import ReportView from "./ReportView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getReport(id);
  return { title: r ? `Checkup for ${r.report.scan.domain}` : "Report not found", robots: { index: false } };
}

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ claim?: string }> }) {
  const { id } = await params;
  const { claim } = await searchParams;
  if (claim) {
    const viewer = await getViewer();
    if (viewer) await claimScan(id, viewer);
    redirect(`/report/${id}`);
  }
  const r = await getReport(id);
  if (!r) notFound();
  return <ReportView initial={r.report} access={r.access} />;
}
