import { NextResponse, type NextRequest } from "next/server";
import { experiments, projects } from "@/data/portfolio";

const PROJECTS = new Set(projects.map((p) => p.slug));
const EXPERIMENTS = new Set(experiments.map((e) => e.slug));

/**
 * With Cache Components the page shell streams with a 200 before notFound() can run,
 * so unknown slugs are rejected here, before streaming starts, to return a real 404.
 */
export function proxy(request: NextRequest) {
  const [, section, slug, ...rest] = request.nextUrl.pathname.split("/");
  const known = section === "projects" ? PROJECTS : EXPERIMENTS;
  if (!slug) return;
  if (rest.length > 0 || !known.has(decodeURIComponent(slug))) {
    // an unmatched internal path renders the app's not-found page with status 404
    return NextResponse.rewrite(new URL("/_unknown-route", request.url));
  }
}

export const config = {
  matcher: ["/projects/:path+", "/experiments/:path+"],
};
