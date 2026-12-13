const R = ["11110", "10001", "10001", "11110", "10100", "10010", "10001"];
const P = ["11110", "10001", "10001", "11110", "10000", "10000", "10000"];

function cells(glyph: string[], ox: number, oy: number) {
  const out: [number, number][] = [];
  glyph.forEach((row, y) => [...row].forEach((c, x) => c === "1" && out.push([ox + x, oy + y])));
  return out;
}

/** Blue pixel "RP" monogram. */
export function PixelMonogram({ className = "" }: { className?: string }) {
  const squares = [...cells(R, 1, 3), ...cells(P, 7, 3)];
  return (
    <svg viewBox="0 0 13 13" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect width="13" height="13" fill="#eef3ff" />
      {squares.map(([x, y]) => (
        <rect key={`s${x}-${y}`} x={x + 0.35} y={y + 0.35} width="1" height="1" fill="#0b1d3f" opacity="0.25" />
      ))}
      {squares.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#2563eb" />
      ))}
      <rect x="11" y="1" width="1" height="1" fill="#f5c518" />
    </svg>
  );
}

/** Editorial serif "RP" monogram on deep blue. */
export function SerifMonogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect width="80" height="80" fill="#0b1d3f" />
      <circle cx="62" cy="18" r="3" fill="#2563eb" />
      <text
        x="40"
        y="52"
        textAnchor="middle"
        fontFamily="var(--font-instrument), Georgia, serif"
        fontSize="40"
        fontStyle="italic"
        fill="#f5f5f4"
        letterSpacing="-1"
      >
        RP
      </text>
      <rect x="18" y="60" width="44" height="1" fill="#2563eb" />
    </svg>
  );
}
