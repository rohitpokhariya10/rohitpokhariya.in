/** Original 56px thumbnails drawn in SVG, one per experiment. */
export function ExperimentThumb({ slug }: { slug: string }) {
  const common = { viewBox: "0 0 56 56", className: "h-full w-full", "aria-hidden": true } as const;
  switch (slug) {
    case "memory-box":
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#f7f7f5" />
          <path d="M2 10 Q28 22 54 10" stroke="#e48bb3" fill="none" />
          <rect x="8" y="16" width="12" height="15" rx="1.5" fill="#fff" stroke="#d4d4d8" transform="rotate(-8 14 16)" />
          <rect x="22" y="20" width="12" height="15" rx="1.5" fill="#2563eb" transform="rotate(4 28 20)" />
          <rect x="37" y="16" width="12" height="15" rx="1.5" fill="#0b1d3f" transform="rotate(10 43 16)" />
        </svg>
      );
    case "vending-machine":
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#0e0e0e" />
          <rect x="12" y="6" width="32" height="44" rx="2" fill="none" stroke="#fafafa" />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={16 + c * 9} y={11 + r * 9} width="6" height="6" fill={r === 1 && c === 0 ? "#facc15" : "#52525b"} />))}
          <rect x="35" y="12" width="5" height="18" fill="#27272a" />
          <rect x="16" y="41" width="15" height="5" fill="#27272a" />
        </svg>
      );
    case "404":
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#0e0e0e" />
          <path d="M14 0 L18 20 M42 0 L38 20" stroke="#a1a1aa" />
          <rect x="8" y="19" width="40" height="22" rx="2" fill="#fafafa" transform="rotate(-6 28 30)" />
          <text x="28" y="35" textAnchor="middle" fontFamily="system-ui" fontWeight="800" fontSize="12" fill="#2563eb" transform="rotate(-6 28 30)">404</text>
        </svg>
      );
    case "rohit-type-motion":
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#2f2ae0" />
          <text x="6" y="24" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#fff">rohit</text>
          <text x="10" y="42" fontFamily="system-ui" fontWeight="900" fontSize="16" fill="#facc15">TYPE</text>
        </svg>
      );
    case "crowd":
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#fff" />
          {Array.from({ length: 34 }, (_, i) => {
            const a = (i / 34) * Math.PI * 2;
            const colors = ["#e0453a", "#2563eb", "#16a34a", "#f59e0b", "#9333ea"];
            return <circle key={i} cx={28 + Math.cos(a) * 18} cy={28 + Math.sin(a) * 18} r="1.6" fill={colors[i % 5]} />;
          })}
          <circle cx="22" cy="24" r="1.8" fill="#18181b" />
          <circle cx="34" cy="24" r="1.8" fill="#18181b" />
          <path d="M20 33 Q28 40 36 33" stroke="#18181b" fill="none" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect width="56" height="56" fill="#111" />
          {Array.from({ length: 35 }, (_, i) => (
            <rect key={i} x={6 + (i % 7) * 6.5} y={10 + Math.floor(i / 7) * 7.5} width="5" height="5" rx="1" fill={i < 24 ? "#22c55e" : "#3f3f46"} />
          ))}
        </svg>
      );
  }
}
