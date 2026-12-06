import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|monitor|curl|wget|python|go-http/i;

/** Privacy-friendly page-view counter for the admin dashboard (no cookies, no raw IPs stored). */
export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  const body = await req.json().catch(() => ({}));
  const path = String(body.path || "/").slice(0, 200);
  if (path.startsWith("/admin")) return new NextResponse(null, { status: 204 });

  let ref = "";
  try {
    const r = new URL(String(body.ref || ""));
    const self = new URL(req.url).hostname;
    if (r.hostname && r.hostname !== self) ref = r.hostname.replace(/^www\./, "");
  } catch { /* no referrer */ }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  // daily-rotating visitor id: counts unique visitors without being able to track anyone across days
  const vid = createHash("sha256").update(`${ip}|${ua}|${day}`).digest("hex").slice(0, 16);
  const country = req.headers.get("x-vercel-ip-country") || null;
  // collapse ids so reports group nicely: /report/<uuid> → /report/:id
  const clean = path.replace(/\/(report|monitors)\/[0-9a-f-]{36}/i, "/$1/:id").replace(/\/r\/[A-Za-z0-9_-]{16,}/, "/r/:token");

  const db = createAdminClient();
  await db.from("wd_events").insert({ type: "page_view", meta: { path: clean, ref, country, vid } });

  // keep "last active" fresh for signed-in users (at most every 10 minutes)
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const tenMin = new Date(Date.now() - 600_000).toISOString();
    await db.from("wd_profiles").update({ last_active_at: new Date().toISOString() }).eq("id", user.id).or(`last_active_at.is.null,last_active_at.lt.${tenMin}`);
  }
  return new NextResponse(null, { status: 204 });
}
