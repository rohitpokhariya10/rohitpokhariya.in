import Link from "next/link";
import { Globe } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { hasLiveDemo } from "@/lib/projects";
import { GitHubIcon } from "@/components/icons/Brand";
import { ProjectPreview } from "./ProjectPreview";

/**
 * `headingLevel` follows the page outline: h3 under a home section's h2, h2 directly under the /projects h1.
 * `eager` turns off lazy loading for a preview that sits above the fold.
 */
export function ProjectCard({ project: p, headingLevel = 3, eager = false }: { project: Project; headingLevel?: 2 | 3; eager?: boolean }) {
  const live = hasLiveDemo(p);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className="group relative flex h-full flex-col justify-between rounded-xl border border-line bg-card p-5 shadow-sm transition-all duration-300 focus-within:-translate-y-1 focus-within:border-soft focus-within:shadow-md hover:-translate-y-1 hover:border-soft hover:shadow-md"
      data-cursor="view project details"
    >
      <div>
        <div className="relative mb-4 flex h-48 w-full flex-col justify-between overflow-hidden rounded-lg border border-line bg-gradient-to-br from-chip via-card to-bg/40 p-3">
          <div aria-hidden="true" className="bg-stripes pointer-events-none absolute inset-0 opacity-20" />
          {/* camera viewfinder details on hover / focus */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 font-mono text-[9px] text-white opacity-0 mix-blend-difference transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100">
            <div className="absolute left-2.5 top-2.5 h-2.5 w-2.5 border-l border-t border-white/80" />
            <div className="absolute right-2.5 top-2.5 h-2.5 w-2.5 border-r border-t border-white/80" />
            <div className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-white/80" />
            <div className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-white/80" />
            <div className="absolute left-7 top-2.5 flex items-center gap-1 text-[8px] font-semibold">
              <span className="size-1.5 animate-pulse rounded-full bg-rose-500" /> REC
            </div>
            <div className="absolute bottom-2.5 left-7 text-[8px]">{p.slug.toUpperCase()}.RAW</div>
            <div className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute left-1/2 top-0 h-full w-px bg-white/70" />
              <span className="absolute left-0 top-1/2 h-px w-full bg-white/70" />
            </div>
          </div>
          <div className="relative z-20 flex items-center justify-between gap-2">
            {live ? (
              <span className="flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                Live
              </span>
            ) : (
              <span />
            )}
            {p.featured && (
              <span className="rounded border border-amber-500/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500">
                Featured
              </span>
            )}
          </div>
          <ProjectPreview project={p} eager={eager} />
        </div>

        <div className="flex items-start justify-between gap-2">
          <Heading className="text-[16px] font-semibold leading-6 tracking-wide text-fg">
            <Link href={`/projects/${p.slug}`} scroll={false} className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-fg">
              {p.title}
              <span className="sr-only">: {p.subtitle}, view details</span>
            </Link>
          </Heading>
          <span className="shrink-0 font-mono text-xs leading-6 text-soft-label">{p.year}</span>
        </div>
        <p className="mt-2 line-clamp-4 text-[13px] leading-[21px] text-muted">{p.card}</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/50 pt-3">
        <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
          {p.chips.map((t) => (
            <li key={t} className="rounded border border-line/30 bg-chip px-2 py-0.5 font-mono text-[10.5px] text-muted">
              {t}
            </li>
          ))}
        </ul>
        <div className="relative z-10 flex shrink-0 items-center gap-2.5 text-soft-label">
          {live && (
            <a
              href={p.demo.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.title} live demo (opens in a new tab)`}
              className="transition-all duration-200 hover:-translate-y-0.5 hover:text-fg"
            >
              <Globe className="size-4" aria-hidden="true" />
            </a>
          )}
          <a
            href={p.source.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${p.title} source code on GitHub (opens in a new tab)`}
            className="transition-all duration-200 hover:-translate-y-0.5 hover:text-fg"
          >
            <GitHubIcon className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
