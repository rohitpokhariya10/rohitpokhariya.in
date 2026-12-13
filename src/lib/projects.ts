import { projects, type Project, type ProjectTab } from "@/data/portfolio";

export function normalizeQuery(q: string | null | undefined): string {
  return (q ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function isProjectTab(value: string | null | undefined): value is ProjectTab {
  return value === "All" || value === "Frontend" || value === "Backend" || value === "Fullstack";
}

/** Exact category match. "All" matches everything. */
export function matchesTab(project: Project, tab: ProjectTab): boolean {
  return tab === "All" || project.categories.includes(tab);
}

/** Match title, subtitle, card copy, chips and stack (case-insensitive, every word must hit). */
export function matchesQuery(project: Project, query: string): boolean {
  const q = normalizeQuery(query);
  if (!q) return true;
  const haystack = [project.title, project.subtitle, project.card, ...project.chips, ...project.stack]
    .join(" ")
    .toLowerCase();
  return q.split(" ").every((word) => haystack.includes(word));
}

export function filterProjects(
  list: readonly Project[],
  { tab = "All", query = "" }: { tab?: ProjectTab; query?: string },
): Project[] {
  return list.filter((p) => matchesTab(p, tab) && matchesQuery(p, query));
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function resultsLabel(count: number, tab: ProjectTab, query: string): string {
  const q = normalizeQuery(query);
  const noun = count === 1 ? "project" : "projects";
  const parts = [`${count} ${noun}`];
  if (tab !== "All") parts.push(`in ${tab}`);
  if (q) parts.push(`matching “${q}”`);
  return parts.join(" ");
}

/** A demo link is only shown when its last read-only check confirmed it loads. */
export function hasLiveDemo(project: Project): boolean {
  return project.demo.status === "verified";
}
