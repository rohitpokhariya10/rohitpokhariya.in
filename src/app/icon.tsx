import { ImageResponse } from "next/og";
import { PixelRP } from "@/lib/server/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b1220", borderRadius: 14 }}>
        <PixelRP cell={4} color="#60a5fa" />
      </div>
    ),
    size,
  );
}
