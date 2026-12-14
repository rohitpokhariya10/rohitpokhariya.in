import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import Link from "next/link";
import { projects } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { ProjectsBrowser } from "@/components/interactive/ProjectsBrowser";
import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse Rohit Singh Pokhariya’s projects: BidArena, a real-time MERN auction platform, and StudyNotion, an e-learning platform on AWS. Search by stack.",
  alternates: { canonical: "/projects" },
  openGraph: pageOpenGraph("/projects", "Projects | Rohit Singh Pokhariya"),
};

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }])} />
      <SectionBand title="Projects" level={1} />
      <PageFrame className="px-6 py-6 sm:px-8">
        <p className="mb-6 max-w-xl text-[14px] leading-relaxed text-muted">
          Two full stack builds from Rohit Singh Pokhariya’s résumé. Search by name, description or technology, or open a project for the problem it solves, how it is built and the evidence behind it. Experience and education are on the{" "}
          <Link href="/experience" className="text-fg underline underline-offset-4">
            experience page
          </Link>
          .
        </p>
        <ProjectsBrowser items={projects.map((p, i) => ({ slug: p.slug, categories: p.categories, node: <ProjectCard project={p} headingLevel={2} eager={i === 0} /> }))} />
      </PageFrame>
    </>
  );
}
