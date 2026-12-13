import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { hasLiveDemo } from "@/lib/projects";
import { GitHubIcon } from "@/components/icons/Brand";
import { StudyNotionSchematic } from "./ProjectPreview";

const label = "font-mono text-[10px] uppercase tracking-[0.18em] text-muted";

export function ProjectDetail({ project: p, variant }: { project: Project; variant: "page" | "modal" }) {
  const live = hasLiveDemo(p);
  const Title = variant === "page" ? "h1" : "h2";
  const Sub = variant === "page" ? "h2" : "h3";
  const Sec = variant === "page" ? "h3" : "h4";
  return (
    <>
      <div className="border-b border-line bg-chip">
        <div className="relative aspect-[16/7] w-full overflow-hidden">
          {p.image ? (
            <>
              <Image
                src={p.image.src}
                alt={p.image.alt}
                width={p.image.width}
                height={p.image.height}
                sizes="(min-width: 900px) 896px, 100vw"
                priority={variant === "page"}
                className="h-full w-full object-cover object-top"
              />
              <span className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white">
                Public demo · captured {p.demo.checked}
              </span>
            </>
          ) : (
            <StudyNotionSchematic />
          )}
        </div>
      </div>

      <div className="border-b border-line p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap gap-2">
          {p.categories.map((c) => (
            <span key={c} className="rounded-md border border-line bg-chip px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {c === "Fullstack" ? "Full stack" : c}
            </span>
          ))}
          <span className="rounded-md border border-line bg-chip px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{p.period}</span>
        </div>
        <Title id={variant === "modal" ? "project-modal-title" : undefined} className="text-3xl font-medium tracking-[-0.035em] text-fg sm:text-4xl">
          {p.title}
          <span className="block pt-1 font-serif text-xl font-normal tracking-normal text-muted sm:text-2xl">{p.subtitle}</span>
        </Title>
        <p className="mt-4 max-w-3xl text-[13.5px] leading-7 text-muted sm:text-[14px]">{p.card}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {live && (
            <a
              href={p.demo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-fg px-4 py-2.5 text-[12px] font-medium text-bg transition-opacity hover:opacity-80"
            >
              Live Demo
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          <a
            href={p.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-line bg-chip px-4 py-2.5 text-[12px] font-medium text-fg transition-colors hover:bg-hover"
          >
            <GitHubIcon className="size-4" />
            Source · {p.source.owner}
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        {!live && (
          <p className="mt-3 font-mono text-[11px] text-soft-label">
            The public demo did not respond when checked on {p.demo.checked}, so only the source is linked.
          </p>
        )}
      </div>

      <div className="grid sm:grid-cols-[1fr_260px]">
        <div className="border-b border-line sm:border-b-0 sm:border-r">
          <div className="border-b border-line px-6 py-4 sm:px-8">
            <Sub className={label}>About the build</Sub>
          </div>
          <div className="space-y-6 p-6 sm:p-8">
            <section>
              <Sec className="font-serif text-xl text-fg">Problem</Sec>
              <p className="mt-2 text-[13.5px] leading-7 text-muted sm:text-[14px]">{p.problem}</p>
            </section>
            <section>
              <Sec className="font-serif text-xl text-fg">Implementation</Sec>
              <ul className="mt-2 space-y-2 text-[13.5px] leading-7 text-muted sm:text-[14px]">
                {p.implementation.map((s) => (
                  <li key={s} className="flex gap-2">
                    <span aria-hidden="true" className="text-soft">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <Sec className="font-serif text-xl text-fg">Evidence</Sec>
              <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-muted">
                {p.evidence.map((s) => (
                  <li key={s} className="flex gap-2">
                    <span aria-hidden="true" className="text-soft">–</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <Sec className="font-serif text-xl text-fg">Role</Sec>
              <p className="mt-2 text-[13.5px] leading-7 text-muted">{p.role}</p>
            </section>
          </div>
        </div>
        <div>
          <div className="border-b border-line px-6 py-4 sm:px-7">
            <Sub className={label}>Tech stack</Sub>
          </div>
          <ul className="flex flex-wrap gap-2 p-6 sm:p-7">
            {p.stack.map((t) => (
              <li key={t} className="rounded-md border border-line bg-chip px-2.5 py-2 text-[11px] text-fg">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line px-6 py-4 sm:px-8">
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-soft-label">
          {p.title} · {p.period}
        </span>
        {variant === "page" ? (
          <Link href="/projects" className="text-[11px] text-muted transition-colors hover:text-fg">
            All projects
          </Link>
        ) : null}
      </div>
    </>
  );
}
