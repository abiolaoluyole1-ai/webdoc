import { notFound } from "next/navigation";
import { getReport } from "@/lib/report";
import ReportView from "./ReportView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getReport(id);
  return { title: r ? `Checkup for ${r.scan.domain}` : "Report not found", robots: { index: false } };
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  return <ReportView initial={report} />;
}
