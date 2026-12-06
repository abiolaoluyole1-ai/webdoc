import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** Anonymous per-visitor hash (never stores the raw IP). */
export async function clientHash(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${ip}:${process.env.SUPABASE_SECRET_KEY?.slice(-12) || "webdoc"}`).digest("hex").slice(0, 32);
}
