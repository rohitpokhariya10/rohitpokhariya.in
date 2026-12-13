"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Cloud, Code2, Cpu, Database, FlaskConical, Layers, LayoutTemplate, Server, type LucideIcon } from "lucide-react";
import type { SkillGroup } from "@/data/portfolio";

const ICON: Record<SkillGroup["icon"] | "all", LucideIcon> = {
  all: Layers,
  code: Code2,
  layout: LayoutTemplate,
  server: Server,
  database: Database,
  cloud: Cloud,
  flask: FlaskConical,
  cpu: Cpu,
};

interface Chip {
  skill: string;
  groups: string[];
  node: ReactNode;
}

export function TechTabs({ groups, chips }: { groups: { name: string; icon: SkillGroup["icon"] }[]; chips: Chip[] }) {
  const [active, setActive] = useState("All");
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const tabs = [{ name: "All", icon: "all" as const }, ...groups];

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const btn = bar.querySelector<HTMLElement>(`[data-tab="${CSS.escape(active)}"]`);
      if (btn) setPill({ x: btn.offsetLeft, y: btn.offsetTop, w: btn.offsetWidth, h: btn.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [active]);

  const shown = active === "All" ? chips : chips.filter((c) => c.groups.includes(active));

  return (
    <>
      <div ref={barRef} role="group" aria-label="Filter skills by category" className="relative flex flex-wrap gap-1.5 rounded-lg border border-line bg-chip p-1">
        {pill && (
          <span
            aria-hidden="true"
            className="absolute rounded-md bg-fg shadow-sm transition-all duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
            style={{ left: pill.x, top: pill.y, width: pill.w, height: pill.h }}
          />
        )}
        {tabs.map((t) => {
          const Icon = ICON[t.icon];
          const on = active === t.name;
          return (
            <button
              key={t.name}
              type="button"
              data-tab={t.name}
              aria-pressed={on}
              onClick={() => setActive(t.name)}
              className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 ${
                on ? "font-semibold text-bg" : "text-muted hover:text-fg"
              } ${!pill && on ? "bg-fg" : ""}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {t.name}
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {shown.length} skills shown{active !== "All" ? ` in ${active}` : ""}
      </p>
      <ul aria-label="Skills" className="mt-6 flex flex-wrap gap-2.5">
        {shown.map((c, i) => (
          <li key={`${active}-${c.skill}`} className="chip-in" style={{ animationDelay: `${Math.min(i, 30) * 30}ms` }}>
            {c.node}
          </li>
        ))}
      </ul>
    </>
  );
}
