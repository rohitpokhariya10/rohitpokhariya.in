import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";
import { ogFonts, PixelRP } from "@/lib/server/og";

export const alt = "Rohit Singh Pokhariya, Full Stack Developer in Noida, India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fcfcfb", color: "#18181b", fontFamily: "JetBrains Mono" }}>
        {/* frame with dashed rails, as on the site */}
        <div style={{ position: "absolute", left: 150, top: 0, bottom: 0, width: 0, borderLeft: "2px dashed #d4d4d8" }} />
        <div style={{ position: "absolute", right: 150, top: 0, bottom: 0, width: 0, borderLeft: "2px dashed #d4d4d8" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 96, height: 0, borderTop: "2px solid #e4e4e7" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, height: 0, borderTop: "2px solid #e4e4e7" }} />
        <div style={{ position: "absolute", left: 190, top: 36, display: "flex", fontFamily: "Instrument Serif", fontSize: 40 }}>{profile.brand}</div>
        <div style={{ position: "absolute", right: 190, top: 48, display: "flex", fontSize: 20, color: "#52525b" }}>rohitpokhariya.in</div>
        <div style={{ position: "absolute", left: 190, top: 170, display: "flex", alignItems: "center", gap: 48 }}>
          <div style={{ width: 230, height: 230, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b1220", borderRadius: 28 }}>
            <PixelRP cell={14} color="#60a5fa" />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Instrument Serif", fontSize: 84, lineHeight: 1, letterSpacing: -2 }}>Rohit Singh</div>
            <div style={{ fontFamily: "Instrument Serif", fontSize: 84, lineHeight: 1, letterSpacing: -2 }}>Pokhariya</div>
            <div style={{ marginTop: 22, fontSize: 28, color: "#52525b" }}>{profile.title}</div>
            <div style={{ marginTop: 8, fontSize: 22, color: "#71717a" }}>{profile.location}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 190, bottom: 36, display: "flex", gap: 14, fontSize: 20, color: "#52525b" }}>
          <span>React</span>·<span>Next.js</span>·<span>TypeScript</span>·<span>Node.js</span>·<span>AWS</span>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
