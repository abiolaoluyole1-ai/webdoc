import { after, NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { checkMonitor } from "@/lib/monitor/check";
import { assertPublicUrl } from "@/lib/scanner/safety";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 30;

export async function POST(req: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (viewer.isBlocked) return NextResponse.json({ error: "This account can't add monitors." }, { status: 403 });
  if (viewer.isDemo) return NextResponse.json({ error: "The demo account already watches its sites. Create a free account to monitor your own." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  let raw = String(body.url || "").trim();
  if (!raw) return NextResponse.json({ error: "Enter a website address." }, { status: 400 });
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url: URL;
  try {
    url = await assertPublicUrl(raw);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
  const db = createAdminClient();
  const { count } = await db.from("wd_monitors").select("id", { count: "exact", head: true }).eq("user_id", viewer.id);
  if ((count || 0) >= 3) return NextResponse.json({ error: "Free accounts can monitor up to 3 sites. Remove one to add another." }, { status: 400 });
  const name = String(body.name || "").trim().slice(0, 60) || url.hostname.replace(/^www\./, "");
  const { data: m, error } = await db.from("wd_monitors").insert({ user_id: viewer.id, url: url.toString(), name }).select("*").single();
  if (error || !m) return NextResponse.json({ error: "Couldn't add the monitor." }, { status: 500 });
  after(() => checkMonitor(m));
  return NextResponse.json({ id: m.id });
}
