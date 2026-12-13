/** Static, crisp pixel stadium painted before any JavaScript runs. Decorative. */
export function StadiumPoster() {
  // logical 336×78 grid, scaled by the browser with crisp edges
  const W = 336;
  const H = 78;
  const field = 56;
  const ground = 73;
  const stripes = Array.from({ length: Math.ceil(W / 18) }, (_, i) => i);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <pattern id="crowd" width="9" height="6" patternUnits="userSpaceOnUse">
          <rect width="9" height="6" fill="#183064" />
          <rect x="0" y="0" width="2" height="2" fill="#2a4a8f" />
          <rect x="3" y="3" width="2" height="2" fill="#223c75" />
          <rect x="6" y="0" width="2" height="2" fill="#2f6fe4" opacity="0.6" />
          <rect x="6" y="3" width="2" height="2" fill="#e0453a" opacity="0.55" />
          <rect x="3" y="0" width="2" height="2" fill="#ffd23f" opacity="0.35" />
        </pattern>
      </defs>
      <rect width={W} height={field - 10} fill="url(#crowd)" />
      <rect width={W} height="6" fill="#0b1326" opacity="0.6" />
      <rect x="34" y="1" width="12" height="2" fill="#f6f2d8" />
      <rect x="290" y="1" width="12" height="2" fill="#f6f2d8" />
      <rect y={field - 10} width={W} height="10" fill="#0a1733" />
      <rect y={field - 10} width={W} height="1" fill="#e6c23a" />
      {stripes.map((i) => (
        <rect key={i} x={i * 18} y={field} width="18" height={H - field} fill={i % 2 ? "#3f9a4f" : "#46a656"} />
      ))}
      <rect y={ground + 1} width={W} height="1" fill="#fff" opacity="0.75" />
      <rect x={W / 2} y={field + 2} width="1" height={H - field - 2} fill="#fff" opacity="0.75" />
      {/* goals */}
      <rect x="13" y={ground - 24} width="2" height="24" fill="#f4f4f4" />
      <rect x="0" y={ground - 26} width="15" height="2" fill="#f4f4f4" />
      <rect x={W - 15} y={ground - 24} width="2" height="24" fill="#f4f4f4" />
      <rect x={W - 15} y={ground - 26} width="15" height="2" fill="#f4f4f4" />
      {/* scoreboard */}
      <rect x={W / 2 - 34} y="1" width="68" height="14" fill="#050a16" opacity="0.92" />
      <rect x={W / 2 - 5} y="4" width="3" height="8" fill="#fff" />
      <rect x={W / 2 + 2} y="4" width="3" height="8" fill="#fff" />
      {/* players */}
      <g transform={`translate(86 ${ground - 20})`}>
        <rect x="2" width="6" height="6" fill="#f0c39a" />
        <rect x="2" width="6" height="2" fill="#3b2416" />
        <rect x="1" y="6" width="8" height="6" fill="#e0453a" />
        <rect x="2" y="12" width="6" height="3" fill="#f2f2f2" />
        <rect x="2" y="15" width="2" height="5" fill="#e0453a" />
        <rect x="6" y="15" width="2" height="5" fill="#e0453a" />
      </g>
      <g transform={`translate(240 ${ground - 20})`}>
        <rect x="2" width="6" height="6" fill="#c98b5e" />
        <rect x="2" width="6" height="2" fill="#141414" />
        <rect x="1" y="6" width="8" height="6" fill="#2f6fe4" />
        <rect x="2" y="12" width="6" height="3" fill="#0b1d3f" />
        <rect x="2" y="15" width="2" height="5" fill="#2f6fe4" />
        <rect x="6" y="15" width="2" height="5" fill="#2f6fe4" />
      </g>
      <rect x={W / 2 - 3} y={ground - 6} width="6" height="6" fill="#fff" />
    </svg>
  );
}
