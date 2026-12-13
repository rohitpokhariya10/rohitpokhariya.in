"use client";
import { useEffect, useId, useState } from "react";
import { Search, X } from "lucide-react";
import { projects, type ProjectTab } from "@/data/portfolio";
import { filterProjects, isProjectTab, normalizeQuery, resultsLabel } from "@/lib/projects";
import { EmptyProjects, type CardItem } from "./HomeProjects";
import { ProjectTabs } from "./Segmented";

/** Search + category filter for /projects. State mirrors to ?q=&category= without creating indexable pages. */
export function ProjectsBrowser({ items }: { items: CardItem[] }) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<ProjectTab>("All");
  const [hydrated, setHydrated] = useState(false);
  const inputId = useId();

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("q") ?? "";
    const c = sp.get("category");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    if (q) setQuery(q);
    if (isProjectTab(c)) setTab(c);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const sp = new URLSearchParams(window.location.search);
    const q = normalizeQuery(query);
    if (q) sp.set("q", q);
    else sp.delete("q");
    if (tab !== "All") sp.set("category", tab);
    else sp.delete("category");
    const qs = sp.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [query, tab, hydrated]);

  const matches = new Set(filterProjects(projects, { tab, query }).map((p) => p.slug));
  const shown = items.filter((i) => matches.has(i.slug));
  const reset = () => {
    setQuery("");
    setTab("All");
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor={inputId} className="sr-only">
            Search projects by title, description or technology
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-soft-label" aria-hidden="true" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, technologies..."
            autoComplete="off"
            className="w-full rounded-lg border border-line bg-chip py-2 pl-9 pr-10 text-[12.5px] text-fg outline-none transition-all placeholder:text-soft-label focus:border-soft focus-visible:ring-2 focus-visible:ring-fg/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-soft-label hover:text-fg"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <ProjectTabs value={tab} onChange={setTab} label="Filter projects by category" />
          {(query || tab !== "All") && (
            <button type="button" onClick={reset} className="cursor-pointer font-mono text-[11px] text-muted underline-offset-4 hover:text-fg hover:underline">
              Reset
            </button>
          )}
        </div>
      </div>
      <p className="mb-4 font-mono text-[11px] text-soft-label" role="status" aria-live="polite">
        {resultsLabel(shown.length, tab, query)}
      </p>
      {shown.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map((i) => (
            <li key={i.slug} className="fade-in">
              {i.node}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyProjects tab={tab} query={normalizeQuery(query)} onReset={reset} />
      )}
    </>
  );
}
