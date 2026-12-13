import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const FONT_DIR = join(process.cwd(), "src/assets/fonts");

export async function ogFonts() {
  const [serif, mono] = await Promise.all([
    readFile(join(FONT_DIR, "InstrumentSerif-Regular.ttf")),
    readFile(join(FONT_DIR, "JetBrainsMono-Regular.ttf")),
  ]);
  return [
    { name: "Instrument Serif", data: serif, weight: 400 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

/** 5×7 pixel R and P, same glyphs as the on-site PixelMonogram. */
const R = ["11110", "10001", "10001", "11110", "10100", "10010", "10001"];
const P = ["11110", "10001", "10001", "11110", "10000", "10000", "10000"];

export function PixelRP({ cell, color = "#3b82f6" }: { cell: number; color?: string }) {
  const glyph = (rows: string[], key: string) => (
    <div key={key} style={{ display: "flex", flexDirection: "column", gap: cell * 0.15 }}>
      {rows.map((row, y) => (
        <div key={y} style={{ display: "flex", gap: cell * 0.15 }}>
          {row.split("").map((c, x) => (
            <div key={x} style={{ width: cell, height: cell, background: c === "1" ? color : "transparent" }} />
          ))}
        </div>
      ))}
    </div>
  );
  return <div style={{ display: "flex", gap: cell }}>{[glyph(R, "r"), glyph(P, "p")]}</div>;
}
