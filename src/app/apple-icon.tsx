import { ImageResponse } from "next/og";
import { PixelRP } from "@/lib/server/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b1220" }}>
        <PixelRP cell={11} color="#60a5fa" />
      </div>
    ),
    size,
  );
}
