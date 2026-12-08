import { ImageResponse } from "next/og";
import { Brand, C, OG_SIZE, Ring, ogFonts, tone } from "@/lib/og";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "WebDoc website checkup report";

const CATS: [string, string][] = [["performance", "Speed"], ["seo", "SEO"], ["links", "Links"], ["accessibility", "Accessibility"]];

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ok = /^[A-Za-z0-9_-]{16,64}$/.test(token);
  const { data } = ok ? await createAdminClient().from("wd_scans").select("domain,scores,issue_count").eq("share_token", token).eq("status", "done").maybeSingle() : { data: null };
  const scan = data as { domain: string; scores: Record<string, number>; issue_count: number } | null;
  const domain = scan?.domain || "Website checkup";
  const overall = scan?.scores?.overall ?? null;
  const t = tone(overall);
  const fs = domain.length > 22 ? 52 : 68;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.bg, fontFamily: "Jakarta", color: C.ink }}>
        <div style={{ display: "flex", flex: 1, padding: "52px 64px 40px", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <Brand size={50} />
            <div style={{ display: "flex", marginTop: 48, fontSize: 28, fontWeight: 700, color: C.muted }}>Website checkup report</div>
            <div style={{ display: "flex", marginTop: 8, fontSize: fs, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>{domain}</div>
            <div style={{ display: "flex", marginTop: 20 }}>
              <div style={{ display: "flex", padding: "10px 20px", borderRadius: 999, background: `${t.color}22`, color: t.color === C.mint4 ? C.mint : t.color, fontSize: 26, fontWeight: 800 }}>{t.label}</div>
            </div>
            {scan && <div style={{ display: "flex", marginTop: "auto", fontSize: 26, color: C.ink2 }}>{scan.issue_count} things found, each with a plain-English fix.</div>}
          </div>
          <div style={{ display: "flex", alignSelf: "center" }}><Ring score={overall} size={270} stroke={24} /></div>
        </div>
        <div style={{ display: "flex", background: C.forest, padding: "26px 64px", gap: 18 }}>
          {CATS.map(([k, label]) => {
            const v = scan?.scores?.[k];
            return (
              <div key={k} style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderRadius: 16, background: "rgba(255,255,255,0.08)", color: "#fff" }}>
                <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>{label}</div>
                <div style={{ display: "flex", fontSize: 32, fontWeight: 800, color: tone(v).color === C.mint ? C.mint4 : tone(v).color }}>{v ?? "–"}</div>
              </div>
            );
          })}
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
