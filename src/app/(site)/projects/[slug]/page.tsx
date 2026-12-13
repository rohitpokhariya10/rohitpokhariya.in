import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/data/portfolio";
import { getProject } from "@/lib/projects";
import { breadcrumbSchema, projectSchema } from "@/lib/schema";
import { PageFrame } from "@/components/layout/PageFrame";
import { JsonLd } from "@/components/layout/JsonLd";
import { ProjectDetail } from "@/components/sections/ProjectDetail";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.seo.title,
    description: p.seo.description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: pageOpenGraph(`/projects/${p.slug}`, `${p.seo.title} | Rohit Singh Pokhariya`, "article"),
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: p.title, path: `/projects/${p.slug}` }])} />
      <JsonLd data={projectSchema(p)} />
      <div className="relative w-full border-b border-line bg-stripes">
        <PageFrame className="bg-bg px-6 py-3 sm:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              <li>
                <Link href="/" className="hover:text-fg">Home</Link>
              </li>
              <li aria-hidden="true" className="text-soft">/</li>
              <li>
                <Link href="/projects" className="hover:text-fg">Projects</Link>
              </li>
              <li aria-hidden="true" className="text-soft">/</li>
              <li aria-current="page" className="text-fg">{p.title}</li>
            </ol>
          </nav>
        </PageFrame>
      </div>
      <PageFrame className="overflow-hidden">
        <ProjectDetail project={p} variant="page" />
      </PageFrame>
    </>
  );
}
