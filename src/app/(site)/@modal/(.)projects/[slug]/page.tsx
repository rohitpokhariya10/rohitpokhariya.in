import { notFound } from "next/navigation";
import { projects } from "@/data/portfolio";
import { getProject } from "@/lib/projects";
import { ProjectModal } from "@/components/interactive/ProjectModal";
import { ProjectDetail } from "@/components/sections/ProjectDetail";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectModalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return (
    <ProjectModal crumb={["Project", project.year, project.featured ? "Featured" : project.subtitle]}>
      <ProjectDetail project={project} variant="modal" />
    </ProjectModal>
  );
}
