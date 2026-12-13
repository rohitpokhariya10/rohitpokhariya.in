import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexable, sitemapPaths } from "@/lib/site";

/** Canonical, indexable 200 URLs only. Experiment demos are noindex and left out; no invented lastmod dates. */

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable()) return [];
  return sitemapPaths().map((path) => ({ url: absoluteUrl(path) }));
}
