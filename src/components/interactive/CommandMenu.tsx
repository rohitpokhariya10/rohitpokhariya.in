"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AtSign,
  Briefcase,
  Check,
  Compass,
  Copy,
  CornerDownLeft,
  FileText,
  FlaskConical,
  FolderKanban,
  Globe,
  Mail,
  Moon,
  Search,
  Sun,
  Terminal,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { profile, projects } from "@/data/portfolio";
import { switchTheme } from "./theme";
import { useTheme } from "./useTheme";
import { useFocusTrap } from "./useFocusTrap";

type Group = "Navigation" | "Projects" | "Actions";
interface Item {
  id: string;
  group: Group;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  keywords?: string;
  run: () => void | Promise<void>;
  keepOpen?: boolean;
}

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const titleId = useId();
  useFocusTrap(panelRef, open, onClose);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setIndex(0);
      setCopyState("idle");
    }
  }

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => {
      router.push(href);
    };
    return [
      { id: "home", group: "Navigation", title: "Go to Home", subtitle: "Profile, projects and recent activity", icon: <Compass size={16} />, run: go("/") },
      { id: "about", group: "Navigation", title: "Go to About", subtitle: "Who Rohit is and what he builds", icon: <Terminal size={16} />, run: go("/#about") },
      { id: "projects", group: "Navigation", title: "Go to Projects", subtitle: "Search every project", icon: <FolderKanban size={16} />, run: go("/projects") },
      { id: "experiments", group: "Navigation", title: "Go to Experiments", subtitle: "Interactive UI demos", icon: <FlaskConical size={16} />, run: go("/experiments") },
      { id: "experience", group: "Navigation", title: "Go to Experience", subtitle: "Roles, education and achievements", icon: <Briefcase size={16} />, run: go("/experience") },
      { id: "skills", group: "Navigation", title: "Go to Tech Stack", subtitle: "Languages, frameworks and tools", icon: <Wrench size={16} />, run: go("/#skills") },
      { id: "contact", group: "Navigation", title: "Go to Contact", subtitle: "Email, socials and contact form", icon: <Mail size={16} />, run: go("/contact") },
      ...projects.map<Item>((p) => ({
        id: `project-${p.slug}`,
        group: "Projects",
        title: `View ${p.title}`,
        subtitle: `${p.subtitle} · ${p.period}`,
        keywords: [...p.chips, ...p.stack].join(" "),
        icon: <Globe size={16} />,
        run: go(`/projects/${p.slug}`),
      })),
      {
        id: "theme",
        group: "Actions",
        title: theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
        subtitle: "Toggle the colour theme",
        icon: theme === "dark" ? <Sun size={16} /> : <Moon size={16} />,
        run: () => switchTheme(theme === "dark" ? "light" : "dark"),
      },
      {
        id: "copy-email",
        group: "Actions",
        title: copyState === "copied" ? "Email copied" : copyState === "failed" ? "Copy failed — select the address below" : "Copy Email Address",
        subtitle: profile.email,
        keywords: "copy email mail address clipboard",
        icon: copyState === "copied" ? <Check size={16} className="text-emerald-500" /> : copyState === "failed" ? <TriangleAlert size={16} className="text-amber-500" /> : <Copy size={16} />,
        keepOpen: true,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setCopyState("copied");
          } catch {
            setCopyState("failed");
          }
        },
      },
      { id: "email", group: "Actions", title: "Send an Email", subtitle: profile.email, icon: <AtSign size={16} />, run: () => void (window.location.href = `mailto:${profile.email}`) },
      { id: "resume", group: "Actions", title: profile.resumeIsPdf ? "Open Résumé (PDF)" : "Open Résumé", subtitle: profile.resumeIsPdf ? "resume.pdf" : "Printable page · Save as PDF", keywords: "resume cv pdf print", icon: <FileText size={16} />, run: () => void window.open(profile.resumePath, "_blank", "noopener") },
    ];
  }, [router, theme, copyState]);

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return items;
    return items.filter((i) => {
      const hay = `${i.title} ${i.subtitle ?? ""} ${i.group} ${i.keywords ?? ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [items, query]);

  const safeIndex = filtered.length ? Math.min(index, filtered.length - 1) : 0;

  useEffect(() => {
    panelRef.current?.querySelector(`[data-index="${safeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [safeIndex]);

  if (!open) return null;

  const run = async (item: Item) => {
    await item.run();
    if (!item.keepOpen) onClose();
  };

  const groups = (["Navigation", "Projects", "Actions"] as Group[])
    .map((g) => ({ g, list: filtered.filter((i) => i.group === g) }))
    .filter((x) => x.list.length);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[15vh]">
      <div className="fade-in fixed inset-0 bg-neutral-950/80 backdrop-blur-md" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="palette-in relative z-10 flex max-h-[60vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/95 text-neutral-100 shadow-2xl backdrop-blur-xl"
      >
        <h2 id={titleId} className="sr-only">
          Command menu
        </h2>
        <div className="flex items-center gap-2.5 border-b border-neutral-800 px-4 py-3.5">
          <Search className="shrink-0 text-neutral-400" size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={filtered.length ? `${listId}-${filtered[safeIndex].id}` : undefined}
            aria-label="Search pages, projects and actions"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
              } else if (e.key === "Enter" && filtered[safeIndex]) {
                e.preventDefault();
                void run(filtered[safeIndex]);
              }
            }}
            placeholder="Search pages, projects, or actions..."
            className="w-full border-none bg-transparent text-sm text-neutral-100 outline-none placeholder:text-neutral-500"
          />
          <kbd className="hidden rounded-md border border-neutral-700 bg-neutral-800 px-1.5 py-0.5 font-mono text-[10px] text-neutral-400 sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain py-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center font-mono text-xs text-neutral-400" role="status">
              No commands match “{query}”
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Commands" className="divide-y divide-neutral-800/40">
              {groups.map(({ g, list }) => (
                <li key={g} role="presentation" className="py-2 first:pt-0 last:pb-0">
                  <p className="px-4 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-neutral-400" aria-hidden="true">
                    {g}
                  </p>
                  <ul role="group" aria-label={g} className="mt-1 flex flex-col gap-0.5 px-2">
                    {list.map((item) => {
                      const i = filtered.indexOf(item);
                      const activeItem = i === safeIndex;
                      return (
                        <li
                          key={item.id}
                          id={`${listId}-${item.id}`}
                          role="option"
                          aria-selected={activeItem}
                          data-index={i}
                          onMouseMove={() => setIndex(i)}
                          onClick={() => void run(item)}
                          className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                            activeItem ? "border-neutral-700 bg-neutral-800 text-white shadow-sm" : "border-transparent text-neutral-300"
                          }`}
                        >
                          <span aria-hidden="true" className={activeItem ? "shrink-0 text-white" : "shrink-0 text-neutral-400"}>
                            {item.icon}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold leading-tight">{item.title}</span>
                            {item.subtitle && (
                              <span className={`mt-0.5 block truncate text-[10px] leading-tight ${activeItem ? "text-neutral-300" : "text-neutral-400"}`}>
                                {item.subtitle}
                              </span>
                            )}
                          </span>
                          {activeItem && <CornerDownLeft size={12} aria-hidden="true" className="text-white opacity-60" />}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {copyState === "copied" ? "Email address copied to clipboard." : copyState === "failed" ? `Could not copy. The address is ${profile.email}.` : ""}
        </p>
        <div className="flex items-center justify-between border-t border-neutral-800 bg-neutral-950/60 px-4 py-2.5 font-mono text-[9px] text-neutral-400">
          <span className="flex gap-2">
            <span>↑↓ navigate</span>
            <span aria-hidden="true">•</span>
            <span>Enter select</span>
          </span>
          <button type="button" onClick={onClose} className="cursor-pointer hover:text-neutral-200">
            ESC close
          </button>
        </div>
      </div>
    </div>
  );
}
