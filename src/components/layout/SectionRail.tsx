"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, FolderKanban, GitCommitHorizontal, Mail, User, Wrench, type LucideIcon } from "lucide-react";
import { homeSections } from "@/data/portfolio";

const ICONS: Record<(typeof homeSections)[number]["id"], LucideIcon> = {
  about: User,
  contact: Mail,
  projects: FolderKanban,
  experience: BriefcaseBusiness,
  skills: Wrench,
  github: GitCommitHorizontal,
};

/** Fixed "on this page" index for the homepage (xl and above). */
export function SectionRail() {
  const pathname = usePathname();
  const [active, setActive] = useState("");

  useEffect(() => {
    if (pathname !== "/") return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : Infinity);
        let best = "";
        let bestTop = Infinity;
        for (const s of homeSections) {
          const top = visible.get(s.id);
          if (top !== undefined && top !== Infinity && top < bestTop) {
            best = s.id;
            bestTop = top;
          }
        }
        setActive(best);
      },
      // a section is "current" while it crosses the band below the fixed header
      { rootMargin: "-84px 0px -55% 0px", threshold: 0 },
    );
    for (const s of homeSections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [pathname]);

  if (pathname !== "/") return null;

  return (
    <aside
      aria-label="On this page"
      className="group fixed left-[calc(50%+400px)] top-[24vh] z-30 hidden w-10 transition-[width] duration-300 ease-out focus-within:w-[170px] hover:w-[170px] xl:block"
    >
      <div className="mb-2 h-6 overflow-hidden whitespace-nowrap px-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-soft-label opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
          On this page
        </span>
      </div>
      <nav className="flex flex-col gap-[2px]">
        {homeSections.map((s) => {
          const Icon = ICONS[s.id];
          const isActive = active === s.id;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-label={s.label}
              aria-current={isActive ? "location" : undefined}
              className={`group/item flex h-8 w-full items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-md px-2 text-[12px] transition-all duration-200 ${
                isActive ? "bg-hover text-fg" : "text-soft-label hover:bg-hover hover:text-fg"
              }`}
            >
              <Icon size={15} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />
              <span className="max-w-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-focus-within:max-w-[120px] group-focus-within:opacity-100 group-hover:max-w-[120px] group-hover:opacity-100">
                {s.label}
              </span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
