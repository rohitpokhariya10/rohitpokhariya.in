import { profile, projects } from "@/data/portfolio";

export const SITE_ORIGIN = profile.origin;

/** Only the production deployment may be indexed. Set SITE_ENV=production there and nowhere else. */
export function isIndexable(env: string | undefined = process.env.SITE_ENV): boolean {
  return env === "production";
}

export function absoluteUrl(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(clean, SITE_ORIGIN);
  // Canonical URLs never carry query strings or fragments.
  url.search = "";
  url.hash = "";
  const href = url.toString();
  return clean === "/" ? href : href.replace(/\/$/, "");
}

export function mailtoDraft({
  to = profile.email,
  subject,
  body,
}: {
  to?: string;
  subject: string;
  body: string;
}): string {
  const params = new URLSearchParams({ subject, body }).toString().replace(/\+/g, "%20");
  return `mailto:${to}?${params}`;
}

/** Canonical indexable paths for the sitemap (experiment demos are noindex and excluded). */
export function sitemapPaths(): string[] {
  return ["/", "/projects", ...projects.map((p) => `/projects/${p.slug}`), "/experience", "/contact", "/experiments"];
}

export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Rohit Singh Pokhariya, Full Stack Developer in Noida, India",
} as const;

/** Per-page Open Graph fields. A page-level openGraph object replaces the root one, so the image is repeated here. */
export function pageOpenGraph(path: string, title: string, type: "website" | "profile" | "article" = "website") {
  return { url: path, title, type, siteName: profile.name, locale: "en_IN", images: [OG_IMAGE] };
}
