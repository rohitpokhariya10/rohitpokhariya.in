import { describe, expect, it } from "vitest";
import { absoluteUrl, isIndexable, mailtoDraft, pageOpenGraph, sitemapPaths } from "@/lib/site";
import { jsonLd, profilePageSchema, projectSchema, breadcrumbSchema } from "@/lib/schema";
import { getProject } from "@/lib/projects";

describe("URL construction", () => {
  it("builds canonical absolute URLs without query, hash or trailing slash", () => {
    expect(absoluteUrl("/")).toBe("https://rohitpokhariya.in/");
    expect(absoluteUrl("projects/")).toBe("https://rohitpokhariya.in/projects");
    expect(absoluteUrl("/projects?category=Frontend#x")).toBe("https://rohitpokhariya.in/projects");
  });
  it("indexes only when SITE_ENV is production", () => {
    expect(isIndexable("production")).toBe(true);
    expect(isIndexable("preview")).toBe(false);
    expect(isIndexable(undefined)).toBe(false);
  });
  it("encodes mailto drafts", () => {
    const href = mailtoDraft({ subject: "Hi & bye", body: "Line 1\nLine 2 + more" });
    expect(href.startsWith("mailto:rohit.pokhariya123@gmail.com?")).toBe(true);
    expect(href).toContain("subject=Hi%20%26%20bye");
    expect(href).toContain("body=Line%201%0ALine%202%20%2B%20more");
    expect(href).not.toContain("+");
  });
  it("lists only canonical indexable pages in the sitemap", () => {
    const paths = sitemapPaths();
    expect(paths).toEqual(["/", "/projects", "/projects/bidarena", "/projects/studynotion", "/experience", "/contact", "/experiments"]);
    expect(paths.some((p) => p.includes("?"))).toBe(false);
  });
  it("repeats the OG image on page-level open graph", () => {
    expect(pageOpenGraph("/contact", "Contact").images[0]).toMatchObject({ url: "/opengraph-image", width: 1200, height: 630 });
  });
});

describe("structured data", () => {
  it("describes the person without a phone number", () => {
    const s = profilePageSchema();
    expect(s["@type"]).toBe("ProfilePage");
    expect(s.mainEntity.sameAs).toHaveLength(3);
    expect(JSON.stringify(s)).not.toMatch(/telephone|\+91/);
    expect(s.mainEntity.worksFor.name).toBe("Head Field Solutions Pvt. Ltd.");
  });
  it("marks Rohit as contributor, not author, of a repo he does not own", () => {
    expect(projectSchema(getProject("bidarena")!)).toHaveProperty("contributor");
    expect(projectSchema(getProject("studynotion")!)).toHaveProperty("author");
  });
  it("escapes script-breaking characters", () => {
    const out = jsonLd({ x: "</script><script>alert(1)</script>&" });
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(JSON.parse(out).x).toBe("</script><script>alert(1)</script>&");
  });
  it("numbers breadcrumbs from 1 with absolute items", () => {
    const b = breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }]);
    expect(b.itemListElement[1]).toMatchObject({ position: 2, item: "https://rohitpokhariya.in/projects" });
  });
});
