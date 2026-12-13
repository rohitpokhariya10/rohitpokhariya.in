// Generates original placeholder artwork for public/images/memories/.
// Replace any file with your own photograph of the same name.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const out = new URL("../public/images/memories/", import.meta.url);
await mkdir(out, { recursive: true });
const W = 600, H = 600;
const grain = `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter><rect width="100%" height="100%" filter="url(#g)" opacity=".5"/>`;
const wrap = (body, w = W, h = H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}${grain}</svg>`;
const mono = "font-family='Menlo, monospace'";

const scenes = {
  1: wrap(`<rect width="600" height="600" fill="#0f172a"/><rect x="40" y="60" width="520" height="480" rx="18" fill="#111827" stroke="#1f2937"/>
    <circle cx="72" cy="90" r="7" fill="#ef4444"/><circle cx="96" cy="90" r="7" fill="#f59e0b"/><circle cx="120" cy="90" r="7" fill="#22c55e"/>
    ${["#include &lt;iostream&gt;", "", "int main() {", "  std::cout &lt;&lt; \"hello, world\";", "  return 0;", "}"].map((l, i) => `<text x="70" y="${160 + i * 42}" ${mono} font-size="24" fill="${i === 3 ? "#93c5fd" : "#e5e7eb"}">${l}</text>`).join("")}
    <rect x="70" y="420" width="14" height="28" fill="#60a5fa"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect>`),
  2: wrap(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbcfe8"/><stop offset=".55" stop-color="#fde68a"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs>
    <rect width="600" height="600" fill="url(#s)"/><circle cx="420" cy="250" r="60" fill="#fff7ed" opacity=".9"/>
    <path d="M0 360 L120 250 L210 320 L330 190 L460 300 L600 220 V600 H0Z" fill="#a78bfa" opacity=".55"/>
    <path d="M0 420 L140 320 L260 400 L380 300 L520 390 L600 350 V600 H0Z" fill="#7c3aed" opacity=".6"/>
    <path d="M0 490 L160 410 L300 470 L440 400 L600 460 V600 H0Z" fill="#4c1d95" opacity=".85"/>`),
  3: wrap(`<rect width="600" height="600" fill="#000814"/><rect x="0" y="0" width="600" height="64" fill="#161d29"/><text x="30" y="42" font-family="Georgia" font-size="26" fill="#ffd60a">StudyNotion</text>
    <rect x="30" y="100" width="160" height="460" rx="10" fill="#161d29"/>${[0,1,2,3,4].map(i=>`<rect x="50" y="${130+i*50}" width="${100+(i%2)*20}" height="14" rx="7" fill="#2c333f"/>`).join("")}
    ${[0,1,2,3].map(i=>`<rect x="${215+(i%2)*185}" y="${100+Math.floor(i/2)*230}" width="170" height="210" rx="12" fill="#161d29"/><rect x="${230+(i%2)*185}" y="${115+Math.floor(i/2)*230}" width="140" height="90" rx="8" fill="${["#ffd60a","#06d6a0","#118ab2","#ef476f"][i]}" opacity=".8"/><rect x="${230+(i%2)*185}" y="${220+Math.floor(i/2)*230}" width="110" height="12" rx="6" fill="#585d69"/>`).join("")}`),
  4: wrap(`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs><rect width="600" height="600" fill="url(#a)"/>
    <g fill="#fff" opacity=".95"><ellipse cx="300" cy="190" rx="150" ry="70"/><ellipse cx="200" cy="210" rx="90" ry="55"/><ellipse cx="400" cy="215" rx="95" ry="50"/></g>
    ${[0,1,2].map(i=>`<g transform="translate(${130+i*120} ${380-i*40})"><rect width="100" height="60" rx="6" fill="${["#f97316","#22c55e","#e11d48"][i]}"/><rect x="10" y="10" width="80" height="6" fill="#fff" opacity=".6"/><rect x="10" y="24" width="80" height="6" fill="#fff" opacity=".6"/><rect x="10" y="38" width="80" height="6" fill="#fff" opacity=".6"/></g>`).join("")}
    <path d="M190 360 Q300 260 300 260" stroke="#fff" stroke-dasharray="8 8" stroke-width="3" fill="none" opacity=".7"/>`),
  5: wrap(`<rect width="600" height="600" fill="#1a1a1a"/>${Array.from({length:120},(_,i)=>{const x=40+(i%12)*44,y=60+Math.floor(i/12)*48;const lv=[0,1,2,3,4][(i*7+Math.floor(i/5))%5];return `<rect x="${x}" y="${y}" width="34" height="34" rx="6" fill="${["#2a2a2a","#0e4429","#006d32","#26a641","#39d353"][lv]}"/>`}).join("")}
    <text x="300" y="560" text-anchor="middle" ${mono} font-size="30" fill="#ffa116">120+ solved</text>`),
  6: wrap(`<rect width="600" height="600" fill="#a16207"/><rect x="40" y="40" width="520" height="400" rx="10" fill="#14532d" stroke="#78350f" stroke-width="16"/>
    <text x="80" y="120" font-family="Chalkboard, Comic Sans MS, sans-serif" font-size="34" fill="#f0fdf4">&lt;h1&gt;Hello web&lt;/h1&gt;</text>
    <text x="80" y="190" font-family="Chalkboard, Comic Sans MS, sans-serif" font-size="28" fill="#bbf7d0">HTML → CSS → JS</text>
    <path d="M80 260 h200 M80 300 h150 M80 340 h240" stroke="#dcfce7" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    ${[0,1,2,3,4].map(i=>`<circle cx="${110+i*95}" cy="520" r="32" fill="${["#fde68a","#fca5a5","#a5b4fc","#86efac","#f9a8d4"][i]}"/><rect x="${78+i*95}" y="550" width="64" height="60" rx="30" fill="${["#f59e0b","#ef4444","#6366f1","#22c55e","#ec4899"][i]}"/>`).join("")}`),
  7: wrap(`<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs><rect width="600" height="600" fill="url(#c)"/>
    <g transform="translate(300 230) rotate(-14)"><polygon points="-150,0 0,-60 150,0 0,60" fill="#111827"/><rect x="-70" y="10" width="140" height="70" fill="#1f2937"/><path d="M100 10 v80" stroke="#facc15" stroke-width="6"/><circle cx="100" cy="95" r="10" fill="#facc15"/></g>
    ${Array.from({length:40},(_,i)=>`<rect x="${(i*137)%600}" y="${(i*89)%520}" width="10" height="16" fill="${["#f43f5e","#facc15","#22c55e","#6366f1","#fff"][i%5]}" transform="rotate(${i*23} ${(i*137)%600} ${(i*89)%520})"/>`).join("")}
    <rect y="470" width="600" height="130" fill="#166534"/>`),
  9: wrap(`<rect width="600" height="600" fill="#fff7ed"/>${[0,1,2,3,4,5,6,7,8].map(i=>{const x=40+(i%3)*180,y=40+Math.floor(i/3)*180;const c=["#f97316","#0ea5e9","#a855f7","#22c55e","#e11d48","#eab308","#14b8a6","#6366f1","#f43f5e"][i];return `<rect x="${x}" y="${y}" width="160" height="160" rx="16" fill="${c}" opacity=".9"/><circle cx="${x+50}" cy="${y+60}" r="22" fill="#fff" opacity=".85"/><rect x="${x+20}" y="${y+110}" width="${90+(i%3)*15}" height="14" rx="7" fill="#fff" opacity=".8"/>`}).join("")}`),
  10: wrap(`<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#312e81"/><stop offset=".5" stop-color="#f97316"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs><rect width="600" height="600" fill="url(#n)"/><circle cx="300" cy="400" r="90" fill="#fef3c7" opacity=".9"/>
    ${[[20,300,70],[100,240,60],[170,330,50],[230,200,70],[310,280,55],[370,180,80],[460,260,60],[530,220,70]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="${600-y}" fill="#1e1b4b"/>${Array.from({length:8},(_,k)=>`<rect x="${x+8+(k%2)*(w/2-4)}" y="${y+16+Math.floor(k/2)*40}" width="10" height="14" fill="#fde047" opacity="${0.3+((x+k)%5)/8}"/>`).join("")}`).join("")}`),
  11: wrap(`<rect width="600" height="600" fill="#f5f5f4"/><rect x="60" y="80" width="480" height="440" rx="14" fill="#fff" stroke="#d6d3d1" stroke-width="3"/><rect x="80" y="100" width="440" height="400" rx="8" fill="none" stroke="#a8a29e" stroke-dasharray="6 6"/>
    <text x="300" y="190" text-anchor="middle" font-family="Georgia" font-size="40" fill="#1c1917">Certificate</text><text x="300" y="235" text-anchor="middle" ${mono} font-size="18" fill="#57534e">BUILD WITH CODEX</text>
    <path d="M160 300 h280 M200 340 h200" stroke="#d6d3d1" stroke-width="6" stroke-linecap="round"/><circle cx="300" cy="430" r="45" fill="#2563eb"/><polygon points="270,465 285,520 300,490 315,520 330,465" fill="#1d4ed8"/>`),
};

for (const [n, svg] of Object.entries(scenes)) {
  await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(new URL(`memory-${String(n).padStart(2, "0")}.webp`, out).pathname);
}
// 8: crop of the BidArena landing capture already shipped with the site
await sharp(new URL("../public/images/projects/bidarena.webp", import.meta.url).pathname).resize(600, 600, { fit: "cover", position: "top" }).webp({ quality: 82 }).toFile(new URL("memory-08.webp", out).pathname);
console.log("memory placeholders written");
