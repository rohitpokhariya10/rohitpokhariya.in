import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * The original résumé PDF contains a phone number and is kept out of git until its
 * publication is approved. When public/resume.pdf is absent, résumé links point to
 * the printable /resume page instead.
 */
const hasResumePdf = existsSync(join(process.cwd(), "public", "resume.pdf"));

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_RESUME_PDF: hasResumePdf ? "1" : "" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
