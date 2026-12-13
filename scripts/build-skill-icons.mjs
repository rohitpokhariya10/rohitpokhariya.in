// Writes the Simple Icons (CC0) marks used in the Tech Stack to public/icons/skills/*.svg.
// They are drawn as CSS masks, so the HTML carries a URL instead of inline path data.
import { mkdir, writeFile } from "node:fs/promises";
import * as icons from "simple-icons";

const USED = [
  "siCplusplus", "siCss", "siDocker", "siExpress", "siGit", "siGithub", "siGithubactions", "siHtml5", "siJavascript",
  "siJest", "siJsonwebtokens", "siMongodb", "siMongoose", "siNextdotjs", "siNodedotjs", "siNpm", "siPostgresql",
  "siPostman", "siPrisma", "siRazorpay", "siReact", "siRedis", "siRedux", "siSass", "siSocketdotio", "siTailwindcss",
  "siTypescript", "siVercel", "siVitest",
];
const dir = new URL("../public/icons/skills/", import.meta.url);
await mkdir(dir, { recursive: true });
for (const key of USED) {
  const icon = icons[key];
  if (!icon) throw new Error(`Missing icon ${key}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${icon.path}"/></svg>\n`;
  await writeFile(new URL(`${icon.slug}.svg`, dir), svg);
}
console.log(`wrote ${USED.length} icons`);
