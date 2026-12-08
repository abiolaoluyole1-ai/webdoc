import { notFound } from "next/navigation";
import { getSharedReport } from "@/lib/report";
import { createAdminClient } from "@/lib/supabase/admin";
import ReportView from "@/app/report/[id]/ReportView";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ok = /^[A-Za-z0-9_-]{16,64}$/.test(token);
  const { data } = ok ? await createAdminClient().from("wd_scans").select("domain,scores,issue_count").eq("share_token", token).eq("status", "done").maybeSingle() : { data: null };
  if (!data) return { title: "Shared checkup report", robots: { index: false } };
  const s = data as { domain: string; scores: Record<string, number>; issue_count: number };
  const title = `${s.domain} scored ${s.scores?.overall ?? "–"}/100 on WebDoc`;
  const description = `Website checkup for ${s.domain}: speed, SEO, broken links and accessibility. ${s.issue_count} things found, each with a plain-English fix.`;
  return { title, description, robots: { index: false }, openGraph: { title, description, url: `/r/${token}` }, twitter: { card: "summary_large_image", title, description } };
}

export default async function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const report = await getSharedReport(token);
  if (!report) notFound();
  return <ReportView initial={report} access={{ role: "shared", canClaim: false, shareToken: null, shareViews: 0, signedIn: false }} />;
}
