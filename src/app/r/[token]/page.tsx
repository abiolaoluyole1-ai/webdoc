import { notFound } from "next/navigation";
import { getSharedReport } from "@/lib/report";
import ReportView from "@/app/report/[id]/ReportView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shared checkup report", robots: { index: false } };

export default async function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const report = await getSharedReport(token);
  if (!report) notFound();
  return <ReportView initial={report} access={{ role: "shared", canClaim: false, shareToken: null, shareViews: 0, signedIn: false }} />;
}
