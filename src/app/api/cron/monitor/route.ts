import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runDueMonitors } from "@/lib/monitor/check";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET || "";
  const got = req.headers.get("x-cron-secret") || "";
  return secret.length > 20 && got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await runDueMonitors();
  await createAdminClient().from("wd_events").insert({ type: "cron_run", meta: result });
  return NextResponse.json(result);
}
