"use client";
import { projectTabs, type ProjectTab } from "@/data/portfolio";

export function ProjectTabs({ value, onChange, label }: { value: ProjectTab; onChange: (t: ProjectTab) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-lg border border-line bg-chip p-0.5">
      {projectTabs.map((tab) => {
        const active = value === tab;
        return (
          <button
            key={tab}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab)}
            className={`flex cursor-pointer items-center justify-center rounded-md px-2 py-1 text-center min-[360px]:px-2.5 text-[11px] font-medium transition-all duration-200 ${
              active ? "bg-fg font-semibold text-bg shadow-sm" : "text-muted hover:text-fg"
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
