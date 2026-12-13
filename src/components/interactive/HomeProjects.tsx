"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ProjectCategory, ProjectTab } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { ProjectTabs } from "./Segmented";

export interface CardItem {
  slug: string;
  categories: readonly ProjectCategory[];
  node: ReactNode;
}

export function EmptyProjects({ tab, query, onReset }: { tab: ProjectTab; query?: string; onReset: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-mono text-[13px] text-muted">
        {query ? `No projects match “${query}”${tab !== "All" ? ` in ${tab}` : ""}.` : `No ${tab.toLowerCase()} projects yet.`}
      </p>
      <p className="mt-1 text-[13px] text-soft-label">Both featured projects are full stack builds.</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 cursor-pointer rounded-lg border border-line bg-chip px-4 py-2 text-[12px] font-medium text-fg transition-colors hover:bg-hover"
      >
        Show all projects
      </button>
    </div>
  );
}

export function HomeProjects({ items }: { items: CardItem[] }) {
  const [tab, setTab] = useState<ProjectTab>("All");
  const shown = items.filter((i) => tab === "All" || i.categories.includes(tab));
  return (
    <section id="projects" aria-labelledby="projects-title" >
      <SectionBand title="Projects" titleId="projects-title" aside={<ProjectTabs value={tab} onChange={setTab} label="Filter projects by category" />} />
      <PageFrame className="px-6 py-6 sm:px-8">
        <p className="sr-only" role="status" aria-live="polite">
          {shown.length} {shown.length === 1 ? "project" : "projects"} shown{tab !== "All" ? ` in ${tab}` : ""}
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
          <EmptyProjects tab={tab} onReset={() => setTab("All")} />
        )}
        <div className="mt-8 flex justify-center">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-lg border border-line bg-chip px-5 py-2.5 text-[12px] font-medium text-fg transition-all duration-200 hover:bg-hover"
          >
            View All Projects
            <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </PageFrame>
    </section>
  );
}
