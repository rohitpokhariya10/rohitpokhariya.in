import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import { ArrowUpRight } from "lucide-react";
import { achievements, education } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { Experience } from "@/components/sections/Experience";
import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Experience and education",
  description:
    "Rohit Singh Pokhariya’s roles at Head Field Solutions and FreshFolks, his B.Tech in Computer Science from Graphic Era Hill University, and achievements.",
  alternates: { canonical: "/experience" },
  openGraph: pageOpenGraph("/experience", "Experience and education | Rohit Singh Pokhariya"),
};

export default function ExperiencePage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Experience", path: "/experience" }])} />
      <Experience level={1} />
      <section aria-labelledby="education-title">
        <SectionBand title="Education" titleId="education-title" />
        <PageFrame className="px-6 py-6 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-[15.5px] font-semibold text-fg">
              {education.school}
            </h3>
            <p className="font-mono text-[11px] text-soft-label">
              {education.period} · {education.location}
            </p>
          </div>
          <p className="mt-2 text-[13.5px] text-muted">{education.degree}</p>
        </PageFrame>
      </section>
      <section aria-labelledby="achievements-title">
        <SectionBand title="Achievements" titleId="achievements-title" />
        <PageFrame className="px-6 py-6 sm:px-8">
          <ul className="space-y-3 text-[13.5px] leading-relaxed text-muted">
            {achievements.map((a) => (
              <li key={a.text} className="flex items-start gap-2" data-reveal suppressHydrationWarning>
                <span aria-hidden="true" className="mt-0.5 text-soft">•</span>
                <span>
                  {a.text}{" "}
                  {a.link && (
                    <a href={a.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 whitespace-nowrap font-medium text-fg underline underline-offset-4">
                      {a.link.label}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </PageFrame>
      </section>
    </>
  );
}
