import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiments } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { ExperimentThumb } from "@/components/experiments/Thumbs";
import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Experiments",
  description:
    "Interactive UI experiments by Rohit Singh Pokhariya: a swinging memory box, a skill vending machine, a draggable 404 sign, kinetic type, a particle crowd and a year tracker.",
  alternates: { canonical: "/experiments" },
  openGraph: pageOpenGraph("/experiments", "Experiments | Rohit Singh Pokhariya"),
};

export default function ExperimentsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Experiments", path: "/experiments" }])} />
      <SectionBand title="Experiments" level={1} aside={<span className="font-mono text-[10px] text-muted">SIDE PROJECTS / PLAYGROUND</span>} />
      <PageFrame className="px-6 py-5 sm:px-8 sm:py-7">
        <p className="mb-8 text-sm text-muted">
          Small interface experiments built for this site. They are playgrounds for motion, physics and typography, separate from the client and résumé projects.
        </p>
        <ul className="divide-y divide-line">
          {experiments.map((e) => (
            <li key={e.slug}>
              <Link href={e.href} className="group flex min-h-[64px] items-center gap-3 py-3 sm:gap-4">
                <span className="size-[52px] shrink-0 overflow-hidden rounded-lg border border-line bg-chip sm:size-[56px]">
                  <span className="block h-full w-full transition-transform duration-300 group-hover:scale-105">
                    <ExperimentThumb slug={e.slug} />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[14px] font-medium text-fg transition-all duration-300 group-hover:drop-shadow-[0_0_8px_var(--fg)] sm:text-[15px]">{e.title}</span>
                  <span className="text-[12px] text-muted transition-colors duration-300 group-hover:text-fg sm:text-[13px]">{e.description}</span>
                </span>
                <span className="hidden shrink-0 font-mono text-[10px] text-muted transition-colors duration-300 group-hover:text-fg sm:block">{e.category}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-soft transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </PageFrame>
    </>
  );
}
