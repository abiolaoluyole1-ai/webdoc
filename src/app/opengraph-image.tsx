import { ImageResponse } from "next/og";
import { Brand, C, OG_SIZE, Ring, ogFonts } from "@/lib/og";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "WebDoc: a free health checkup for any website";

const bars: [string, number][] = [["Speed", 88], ["SEO", 96], ["Links", 100], ["Accessibility", 91]];

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: `linear-gradient(150deg, ${C.forest} 0%, ${C.forest2} 100%)`, fontFamily: "Jakarta", color: "#fff", padding: "60px 64px", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <Brand size={58} light />
          <div style={{ display: "flex", flexDirection: "column", marginTop: 56, fontSize: 70, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2.5 }}>
            <div style={{ display: "flex" }}>Is your website</div>
            <div style={{ display: "flex", color: C.mint4 }}>healthy?</div>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 29, color: "rgba(255,255,255,0.78)", lineHeight: 1.4, maxWidth: 560 }}>A free checkup for speed, SEO, broken links and accessibility, with plain-English fixes.</div>
          <div style={{ display: "flex", marginTop: "auto", fontSize: 24, fontWeight: 700, color: C.mint4 }}>iblox-webdoc.vercel.app</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", alignSelf: "center", width: 380, background: "#fff", color: C.ink, borderRadius: 28, padding: "30px 32px", boxShadow: "0 30px 70px -20px rgba(18,179,113,0.55)" }}>
          <div style={{ display: "flex", fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 2 }}>HEALTH SCORE</div>
          <div style={{ display: "flex", marginTop: 14 }}><Ring score={94} size={190} stroke={18} /></div>
          <div style={{ display: "flex", flexDirection: "column", width: "100%", marginTop: 20, gap: 12 }}>
            {bars.map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, fontWeight: 700 }}>
                <div style={{ display: "flex", width: 140 }}>{k}</div>
                <div style={{ display: "flex", flex: 1, height: 10, borderRadius: 5, background: C.line }}><div style={{ display: "flex", width: `${v}%`, height: 10, borderRadius: 5, background: C.mint }} /></div>
                <div style={{ display: "flex", width: 40, justifyContent: "flex-end" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
