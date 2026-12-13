import { describe, expect, it } from "vitest";
import { projects } from "@/data/portfolio";
import { filterProjects, getProject, hasLiveDemo, isProjectTab, matchesQuery, normalizeQuery, resultsLabel } from "@/lib/projects";

describe("project data", () => {
  it("has exactly the two résumé projects", () => {
    expect(projects.map((p) => p.slug)).toEqual(["bidarena", "studynotion"]);
    expect(projects.every((p) => p.categories.includes("Fullstack"))).toBe(true);
  });
  it("keeps the BidArena source owner as provided", () => {
    expect(getProject("bidarena")?.source.url).toBe("https://github.com/Subham3008/bidarena");
  });
});

describe("filters", () => {
  it("uses exact category matching", () => {
    expect(filterProjects(projects, { tab: "Fullstack" })).toHaveLength(2);
    expect(filterProjects(projects, { tab: "Frontend" })).toHaveLength(0);
    expect(filterProjects(projects, { tab: "Backend" })).toHaveLength(0);
    expect(filterProjects(projects, { tab: "All" })).toHaveLength(2);
  });
  it("searches title, description and technology", () => {
    expect(filterProjects(projects, { query: "auction" }).map((p) => p.slug)).toEqual(["bidarena"]);
    expect(filterProjects(projects, { query: "socket.io" }).map((p) => p.slug)).toEqual(["bidarena"]);
    expect(filterProjects(projects, { query: "DOCKER" }).map((p) => p.slug)).toEqual(["studynotion"]);
    expect(filterProjects(projects, { query: "mern" })).toHaveLength(2);
    expect(filterProjects(projects, { query: "kubernetes" })).toHaveLength(0);
  });
  it("combines query and category", () => {
    expect(filterProjects(projects, { tab: "Frontend", query: "auction" })).toHaveLength(0);
    expect(filterProjects(projects, { tab: "Fullstack", query: "auction" })).toHaveLength(1);
  });
  it("requires every word to match", () => {
    expect(matchesQuery(projects[0], "razorpay   mern")).toBe(true);
    expect(matchesQuery(projects[0], "razorpay aws-only-word")).toBe(false);
  });
  it("normalises queries and validates tabs", () => {
    expect(normalizeQuery("  Real   Time ")).toBe("real time");
    expect(normalizeQuery(null)).toBe("");
    expect(isProjectTab("Fullstack")).toBe(true);
    expect(isProjectTab("fullstack")).toBe(false);
  });
  it("labels results for announcements", () => {
    expect(resultsLabel(1, "All", "")).toBe("1 project");
    expect(resultsLabel(0, "Frontend", " Auction ")).toBe("0 projects in Frontend matching “auction”");
  });
  it("only shows Live for verified demos", () => {
    expect(hasLiveDemo(getProject("bidarena")!)).toBe(true);
    expect(hasLiveDemo(getProject("studynotion")!)).toBe(false);
  });
});
