import {
  siCplusplus, siCss, siDocker, siExpress, siGit, siGithub, siGithubactions, siHtml5, siJavascript, siJest,
  siJsonwebtokens, siMongodb, siMongoose, siNextdotjs, siNodedotjs, siNpm, siPostgresql, siPostman, siPrisma,
  siRazorpay, siReact, siRedis, siRedux, siSass, siSocketdotio, siTailwindcss, siTypescript, siVercel, siVitest,
  type SimpleIcon,
} from "simple-icons";

/** Brand marks from Simple Icons (CC0). Trademarks belong to their owners.
 *  Only slug and hex are used at runtime; paths are written to public/icons/skills by scripts/build-skill-icons.mjs. */
export const BRAND: Record<string, SimpleIcon> = {
  "JavaScript (ES6+)": siJavascript,
  TypeScript: siTypescript,
  "C++": siCplusplus,
  HTML5: siHtml5,
  CSS3: siCss,
  "React.js": siReact,
  "Next.js": siNextdotjs,
  "Redux Toolkit": siRedux,
  "Tailwind CSS": siTailwindcss,
  SCSS: siSass,
  "Node.js": siNodedotjs,
  "Express.js": siExpress,
  JWT: siJsonwebtokens,
  "Socket.IO": siSocketdotio,
  Razorpay: siRazorpay,
  MongoDB: siMongodb,
  Mongoose: siMongoose,
  PostgreSQL: siPostgresql,
  "Prisma ORM": siPrisma,
  Redis: siRedis,
  Docker: siDocker,
  "GitHub Actions": siGithubactions,
  Vercel: siVercel,
  Jest: siJest,
  Vitest: siVitest,
  Postman: siPostman,
  Git: siGit,
  GitHub: siGithub,
  npm: siNpm,
};

/** Monochrome marks that would vanish on one of the themes get the current text colour instead. */
export const MONO = new Set(["000000", "0A0A0A", "010101", "181717", "2D3748", "0C2451", "880000"]);
