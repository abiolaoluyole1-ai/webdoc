import { after, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { executeScan } from "@/lib/scanner/run";
import { clientHash } from "@/lib/util/request";

export const maxDuration = 120;

const HOURLY_LIMIT_GUEST = 8;
const HOURLY_LIMIT_USER = 20;

export async function POST(req: Request) {
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  let raw = (body.url || "").trim();
  if (!raw || raw.length > 2048) return NextResponse.json({ error: "Enter a website address." }, { status: 400 });
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return NextResponse.json({ error: "That isn't a valid website address." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const db = createAdminClient();
  const hash = await clientHash();

  if (user) {
    const { data: profile } = await db.from("wd_profiles").select("is_blocked").eq("id", user.id).single();
    if (profile?.is_blocked) return NextResponse.json({ error: "This account can't run checkups." }, { status: 403 });
  }

  // Rate limit: scans in the last hour from this visitor/account
  const since = new Date(Date.now() - 3600_000).toISOString();
  const q = db.from("wd_scans").select("id", { count: "exact", head: true }).gte("created_at", since);
  const { count } = user ? await q.eq("user_id", user.id) : await q.eq("client_hash", hash);
  const limit = user ? HOURLY_LIMIT_USER : HOURLY_LIMIT_GUEST;
  if ((count || 0) >= limit) {
    return NextResponse.json({ error: `You've run ${limit} checkups in the last hour. Please wait a little and try again.` }, { status: 429 });
  }

  const { data: scan, error } = await db
    .from("wd_scans")
    .insert({ url: url.toString(), domain: url.hostname.replace(/^www\./, ""), user_id: user?.id ?? null, client_hash: hash })
    .select("id")
    .single();
  if (error || !scan) return NextResponse.json({ error: "Couldn't start the checkup. Try again." }, { status: 500 });

  after(() => executeScan(scan.id, url.toString()));
  return NextResponse.json({ id: scan.id });
}
