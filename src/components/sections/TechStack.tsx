import { Binary, Braces, Cloud, Database, GitBranch, KeyRound, LayoutGrid, Network, ShieldCheck, Smartphone, Workflow, type LucideIcon } from "lucide-react";
import { skillGroups } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { TechTabs } from "@/components/interactive/TechTabs";
import { BRAND, MONO } from "./skillIcons";

const GENERIC: Record<string, LucideIcon> = {
  SQL: Database,
  "Responsive Design": Smartphone,
  "REST APIs": Braces,
  "OAuth 2.0": KeyRound,
  RBAC: ShieldCheck,
  WebSockets: Network,
  "AWS (ECS Fargate, ECR, IAM, Secrets Manager)": Cloud,
  "CI/CD": Workflow,
  "Data Structures & Algorithms": Binary,
  DBMS: Database,
  OOP: LayoutGrid,
  "Operating Systems": LayoutGrid,
  "Computer Networks": Network,
};

function SkillIcon({ skill }: { skill: string }) {
  const brand = BRAND[skill];
  if (brand) {
    const mono = MONO.has(brand.hex.toUpperCase());
    // the mark is a static file used as a mask, so its colour can follow the theme
    return (
      <span
        aria-hidden="true"
        className="skill-icon size-4 shrink-0"
        style={{ "--icon": `url(/icons/skills/${brand.slug}.svg)`, backgroundColor: mono ? "currentColor" : `#${brand.hex}` } as React.CSSProperties}
      />
    );
  }
  const Icon = GENERIC[skill] ?? GitBranch;
  return <Icon className="size-4 shrink-0" aria-hidden="true" strokeWidth={1.75} />;
}

export function TechStack() {
  // unique skills in data order, remembering their groups
  const map = new Map<string, string[]>();
  for (const g of skillGroups) for (const s of g.skills) map.set(s, [...(map.get(s) ?? []), g.name]);
  const chips = [...map.entries()].map(([skill, groups]) => ({
    skill,
    groups,
    node: (
      <span className="group/chip flex cursor-default items-center gap-2 rounded-md border border-line bg-card px-3 py-1.5 font-mono text-[12px] text-muted shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-fg hover:bg-fg hover:text-bg">
        <SkillIcon skill={skill} />
        {skill}
      </span>
    ),
  }));
  return (
    <section id="skills" aria-labelledby="skills-title" >
      <SectionBand
        title="Tech Stack"
        titleId="skills-title"
        aside={<span className="hidden font-mono text-[10px] tracking-wider text-soft-label sm:inline">( select tab to filter )</span>}
      />
      <PageFrame className="px-6 py-6 sm:px-8">
        <TechTabs groups={skillGroups.map((g) => ({ name: g.name, icon: g.icon }))} chips={chips} />
      </PageFrame>
    </section>
  );
}
