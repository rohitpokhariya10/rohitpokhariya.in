import Image from "next/image";
import type { Project } from "@/data/portfolio";

/** Designed diagram for projects without a public screenshot. Clearly labelled as a schematic. */
export function StudyNotionSchematic({ compact = false }: { compact?: boolean }) {
  const rows = [
    ["Roles", "Student · Instructor · Admin"],
    ["Data", "12 models · 50 indexes"],
    ["Deploy", "ECR → ECS Fargate · HTTPS"],
    ["CI", "18 tests · GitHub Actions"],
  ];
  return (
    <div className="flex h-full w-full flex-col bg-[#0b1d3f] p-3 font-mono text-white">
      <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.18em] text-white/60">
        <span>Schematic · not a screenshot</span>
        <span>StudyNotion</span>
      </div>
      <div className={`mt-2 grid flex-1 gap-1.5 ${compact ? "text-[8.5px]" : "text-[11px]"}`}>
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center gap-2 border border-white/15 bg-white/[0.04] px-2">
            <span className="w-12 shrink-0 text-[#7fb0ff]">{k}</span>
            <span className="truncate text-white/90">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectPreview({ project, eager = false }: { project: Project; eager?: boolean }) {
  if (project.image) {
    return (
      <div className="pointer-events-none absolute -bottom-3 -right-6 h-32 w-56 overflow-hidden rounded-lg border-4 border-bg/40 shadow-xl transition-all duration-300 group-focus-within:-bottom-1 group-focus-within:-right-4 group-hover:-bottom-1 group-hover:-right-4 sm:-bottom-5 sm:-right-12 sm:h-40 sm:w-72 sm:group-focus-within:-bottom-2 sm:group-focus-within:-right-9 sm:group-hover:-bottom-2 sm:group-hover:-right-9">
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          sizes="288px"
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute -bottom-3 -right-6 h-32 w-56 overflow-hidden rounded-lg border-4 border-bg/40 shadow-xl transition-all duration-300 group-focus-within:-bottom-1 group-focus-within:-right-4 group-hover:-bottom-1 group-hover:-right-4 sm:-bottom-5 sm:-right-12 sm:h-40 sm:w-72 sm:group-focus-within:-bottom-2 sm:group-focus-within:-right-9 sm:group-hover:-bottom-2 sm:group-hover:-right-9">
      <StudyNotionSchematic compact />
    </div>
  );
}
