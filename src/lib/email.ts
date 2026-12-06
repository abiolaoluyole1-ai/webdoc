import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** Sends a transactional email through Brevo's free plan (300/day). Returns true on success. */
export async function sendEmail(to: { email: string; name?: string | null }, subject: string, html: string, kind: string): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.ALERT_FROM_EMAIL;
  if (!key || !from) return false;
  let ok = false;
  let error: string | null = null;
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { email: from, name: "WebDoc" },
        to: [{ email: to.email, ...(to.name ? { name: to.name } : {}) }],
        subject,
        htmlContent: html,
      }),
    });
    ok = res.ok;
    if (!ok) error = `HTTP ${res.status} ${(await res.text()).slice(0, 200)}`;
  } catch (e) {
    error = (e as Error).message;
  }
  await createAdminClient().from("wd_events").insert({ type: "email_sent", meta: { ok, kind, error } });
  return ok;
}

export function alertHtml(opts: { title: string; color: string; lines: string[]; ctaUrl: string; ctaLabel: string }) {
  return `<!doctype html><html><body style="margin:0;background:#f5f3ec;font-family:Arial,Helvetica,sans-serif;color:#13201b">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="520" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border:1px solid #13201b;border-radius:16px">
<tr><td style="padding:28px">
<p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${opts.color}">WebDoc monitoring</p>
<h1 style="margin:0 0 16px;font-size:24px;font-family:Georgia,serif;font-weight:normal">${opts.title}</h1>
${opts.lines.map((l) => `<p style="margin:0 0 10px;font-size:15px;line-height:1.5">${l}</p>`).join("")}
<p style="margin:22px 0 0"><a href="${opts.ctaUrl}" style="background:#0e9f6e;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-size:14px">${opts.ctaLabel}</a></p>
</td></tr></table>
<p style="font-size:12px;color:#4a5752;margin-top:14px">You get this because you're monitoring this site on WebDoc.</p>
</td></tr></table></body></html>`;
}
