/**
 * Original flat sticker artwork for Rohit Type Motion (drawn for this site).
 * Each caption is a fact from Rohit's résumé. Markup is static SVG so the
 * animation loop can clone it into letters and thrown particles.
 */
export interface TypeSticker {
  name: string;
  cap: string;
  svg: string;
}

const W = 'stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"';
const wrap = (body: string) =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g filter="drop-shadow(0 2px 2px rgba(0,0,0,.18))">${body}</g></svg>`;

export const STICKERS: TypeSticker[] = [
  {
    name: "hello",
    cap: "Hi, I'm Rohit",
    svg: wrap(`<path ${W} fill="#2f6bff" d="M14 18h72a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H44L26 88V72H14a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/><text x="50" y="58" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="34" fill="#fff">hi!</text>`),
  },
  {
    name: "laptop",
    cap: "Full stack developer",
    svg: wrap(`<rect ${W} x="18" y="20" width="64" height="44" rx="5" fill="#3f3f46"/><rect x="23" y="25" width="54" height="34" rx="2" fill="#2f6bff"/><path d="M42 36l-6 6 6 6M58 36l6 6-6 6M52 33l-4 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path ${W} fill="#a1a1aa" d="M8 68h84l-6 12H14Z"/>`),
  },
  {
    name: "pin",
    cap: "Based in Noida, India",
    svg: wrap(`<path ${W} fill="#ef4444" d="M50 8c-17 0-29 12-29 28 0 22 29 56 29 56s29-34 29-56C79 20 67 8 50 8Z"/><circle cx="50" cy="36" r="11" fill="#fff"/>`),
  },
  {
    name: "orbit",
    cap: "React & Next.js",
    svg: wrap(`<circle ${W} cx="50" cy="50" r="40" fill="#0f172a"/><g fill="none" stroke="#38bdf8" stroke-width="4"><ellipse cx="50" cy="50" rx="30" ry="11"/><ellipse cx="50" cy="50" rx="30" ry="11" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="30" ry="11" transform="rotate(120 50 50)"/></g><circle cx="50" cy="50" r="6" fill="#38bdf8"/>`),
  },
  {
    name: "server",
    cap: "Node.js & REST APIs",
    svg: wrap(`<rect ${W} x="16" y="14" width="68" height="22" rx="5" fill="#27272a"/><rect ${W} x="16" y="39" width="68" height="22" rx="5" fill="#27272a"/><rect ${W} x="16" y="64" width="68" height="22" rx="5" fill="#27272a"/><g fill="#22c55e"><circle cx="28" cy="25" r="3.5"/><circle cx="28" cy="50" r="3.5"/><circle cx="28" cy="75" r="3.5"/></g><g stroke="#71717a" stroke-width="3" stroke-linecap="round"><path d="M50 25h24M50 50h24M50 75h24"/></g>`),
  },
  {
    name: "bolt",
    cap: "Real-time bids with Socket.IO",
    svg: wrap(`<path ${W} fill="#facc15" d="M58 6 20 56h24l-6 38 42-52H56Z"/>`),
  },
  {
    name: "database",
    cap: "MongoDB & PostgreSQL",
    svg: wrap(`<path ${W} fill="#16a34a" d="M20 22c0-8 13-13 30-13s30 5 30 13v56c0 8-13 13-30 13s-30-5-30-13Z"/><ellipse cx="50" cy="22" rx="30" ry="10" fill="#4ade80"/><path d="M20 42c0 7 13 12 30 12s30-5 30-12M20 61c0 7 13 12 30 12s30-5 30-12" fill="none" stroke="#bbf7d0" stroke-width="3"/>`),
  },
  {
    name: "cloud",
    cap: "Deployed on AWS ECS Fargate",
    svg: wrap(`<path ${W} fill="#7dd3fc" d="M28 78h46c12 0 20-9 20-19 0-11-8-19-19-19h-1c-3-13-13-21-26-21-12 0-22 8-25 19C13 39 6 47 6 58c0 11 9 20 22 20Z"/><path d="M38 60l8 8 16-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  },
  {
    name: "container",
    cap: "Docker & GitHub Actions",
    svg: wrap(`<path ${W} fill="#f97316" d="M10 30 50 14l40 16v42L50 88 10 72Z"/><path d="M10 30l40 16 40-16M50 46v42" fill="none" stroke="#fed7aa" stroke-width="3"/><g stroke="#fff" stroke-width="3" opacity=".7"><path d="M20 40v28M30 44v28M40 48v28"/></g>`),
  },
  {
    name: "trophy",
    cap: "120+ LeetCode problems solved",
    svg: wrap(`<path ${W} fill="#f59e0b" d="M28 12h44v22c0 14-10 24-22 24S28 48 28 34Z"/><path d="M28 18H14c0 14 6 22 16 22M72 18h14c0 14-6 22-16 22" fill="none" stroke="#f59e0b" stroke-width="6"/><rect ${W} x="44" y="56" width="12" height="16" fill="#d97706"/><rect ${W} x="30" y="72" width="40" height="14" rx="3" fill="#78350f"/>`),
  },
  {
    name: "apple",
    cap: "Taught 100+ students at BrightChamps",
    svg: wrap(`<path ${W} fill="#dc2626" d="M50 30c-6-5-28-8-32 14-3 18 10 44 22 44 5 0 6-3 10-3s5 3 10 3c12 0 25-26 22-44-4-22-26-19-32-14Z"/><path d="M50 30c0-8 3-14 8-18" fill="none" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path ${W} fill="#22c55e" d="M54 22c6-10 18-10 22-6-6 8-14 9-22 6Z"/>`),
  },
  {
    name: "sparkles",
    cap: "Built a project with OpenAI Codex",
    svg: wrap(`<path ${W} fill="#a855f7" d="M42 10c3 18 10 27 30 30-20 3-27 12-30 30-3-18-10-27-30-30 20-3 27-12 30-30Z"/><path ${W} fill="#facc15" d="M76 52c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16Z"/>`),
  },
  {
    name: "cap",
    cap: "CS graduate, 2026",
    svg: wrap(`<path ${W} fill="#18181b" d="M50 18 6 38l44 20 44-20Z"/><path ${W} fill="#27272a" d="M24 46v20c0 8 12 14 26 14s26-6 26-14V46L50 58Z"/><path d="M86 40v24" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><circle cx="86" cy="68" r="5" fill="#facc15"/>`),
  },
  {
    name: "braces",
    cap: "TypeScript & JavaScript",
    svg: wrap(`<rect ${W} x="10" y="10" width="80" height="80" rx="16" fill="#0d9488"/><path d="M40 28c-8 0-8 4-8 10s-2 10-8 12c6 2 8 6 8 12s0 10 8 10M60 28c8 0 8 4 8 10s2 10 8 12c-6 2-8 6-8 12s0 10-8 10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`),
  },
  {
    name: "key",
    cap: "JWT, OAuth & RBAC",
    svg: wrap(`<circle ${W} cx="32" cy="50" r="22" fill="#eab308"/><circle cx="32" cy="50" r="8" fill="#fff"/><path ${W} fill="#eab308" d="M50 44h40v12h-8v12H70V56h-6v8H52V56h-2Z"/>`),
  },
  {
    name: "check",
    cap: "Tested with Jest & Vitest",
    svg: wrap(`<path ${W} fill="#22c55e" d="M50 6l10 8 13-1 4 12 11 7-4 12 4 12-11 7-4 12-13-1-10 8-10-8-13 1-4-12-11-7 4-12-4-12 11-7 4-12 13 1Z"/><path d="M34 51l11 11 22-24" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`),
  },
];
