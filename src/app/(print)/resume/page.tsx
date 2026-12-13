import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { achievements, education, profile, projects, roles, skillGroups } from "@/data/portfolio";
import { hasLiveDemo } from "@/lib/projects";
import { PrintButton } from "@/components/interactive/PrintButton";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Printable résumé of Rohit Singh Pokhariya, full stack developer in Noida: experience, projects, skills and education.",
  alternates: { canonical: "/resume" },
  // a print view of content that lives on the site; keep it out of the index
  robots: { index: false, follow: true },
};

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 border-b border-line pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted print:border-black/30 print:text-black">{children}</h2>;
}

export default function ResumePage() {
  return (
    <>
      <div className="mx-auto flex max-w-[760px] items-center justify-between gap-3 px-6 pt-6 print:hidden">
        <Link href="/" className="inline-flex items-center gap-1.5 font-mono text-[12px] text-muted hover:text-fg">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to portfolio
        </Link>
        <PrintButton />
      </div>
      <main id="main" className="mx-auto max-w-[760px] px-6 py-10 text-[13.5px] leading-[1.55] print:max-w-none print:px-0 print:py-0 print:text-[11pt]">
        <header className="mb-7">
          <h1 className="font-serif text-[38px] leading-none tracking-tight">{profile.name}</h1>
          <p className="mt-2 font-mono text-[13px] text-muted print:text-black">
            {profile.title} · {profile.location}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px]">
            <a href={`mailto:${profile.email}`} className="underline-offset-2 hover:underline">{profile.email}</a>
            <a href={profile.origin} className="underline-offset-2 hover:underline">{strip(profile.origin)}</a>
            <a href={profile.github.url} className="underline-offset-2 hover:underline">{strip(profile.github.url)}</a>
            <a href={profile.linkedin.url} className="underline-offset-2 hover:underline">linkedin.com/in/rohit-singh-pokhariya</a>
          </p>
        </header>

        <section className="mb-6" aria-labelledby="r-summary">
          <H2><span id="r-summary">Summary</span></H2>
          <ul className="list-disc space-y-1 pl-5">
            {profile.about.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>

        <section className="mb-6" aria-labelledby="r-exp">
          <H2><span id="r-exp">Experience</span></H2>
          <div className="space-y-4">
            {roles.map((r) => (
              <article key={r.company} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-semibold">
                    {r.title} · {r.company}
                  </h3>
                  <p className="font-mono text-[11.5px] text-muted print:text-black">
                    {r.period} · {r.location}
                  </p>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-6" aria-labelledby="r-proj">
          <H2><span id="r-proj">Projects</span></H2>
          <div className="space-y-4">
            {projects.map((p) => (
              <article key={p.slug} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-semibold">
                    <Link href={`/projects/${p.slug}`} className="underline-offset-2 hover:underline">{p.title}</Link> · {p.subtitle}
                  </h3>
                  <p className="font-mono text-[11.5px] text-muted print:text-black">{p.period}</p>
                </div>
                <p className="mt-1">{p.card}</p>
                <p className="mt-1 font-mono text-[11.5px] text-muted print:text-black">
                  {p.stack.join(" · ")}
                  {hasLiveDemo(p) && <> · {strip(p.demo.url)}</>} · {strip(p.source.url)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-6" aria-labelledby="r-skills">
          <H2><span id="r-skills">Skills</span></H2>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
            {skillGroups.map((g) => (
              <div key={g.name} className="contents">
                <dt className="font-semibold">{g.name}</dt>
                <dd>{g.skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-6" aria-labelledby="r-edu">
          <H2><span id="r-edu">Education</span></H2>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="font-semibold">
              {education.degree} · {education.school}
            </h3>
            <p className="font-mono text-[11.5px] text-muted print:text-black">
              {education.period} · {education.location}
            </p>
          </div>
        </section>

        <section aria-labelledby="r-ach">
          <H2><span id="r-ach">Achievements</span></H2>
          <ul className="list-disc space-y-0.5 pl-5">
            {achievements.map((a) => (
              <li key={a.text}>
                {a.text}
                {a.link && (
                  <>
                    {" "}
                    <a href={a.link.href} className="underline underline-offset-2">{a.link.label}</a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
