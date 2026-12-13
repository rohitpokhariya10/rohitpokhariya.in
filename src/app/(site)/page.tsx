import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import { projects, profile } from "@/data/portfolio";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ContactStrip } from "@/components/sections/ContactStrip";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { Experience } from "@/components/sections/Experience";
import { TechStack } from "@/components/sections/TechStack";
import { GithubActivity } from "@/components/sections/GithubActivity";
import { HomeProjects } from "@/components/interactive/HomeProjects";
import { JsonLd } from "@/components/layout/JsonLd";
import { profilePageSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: `${profile.name} | ${profile.title}` },
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/", `${profile.name} | ${profile.title}`, "profile"),
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={profilePageSchema()} />
      <Hero />
      <About />
      <ContactStrip />
      <HomeProjects items={projects.map((p) => ({ slug: p.slug, categories: p.categories, node: <ProjectCard project={p} /> }))} />
      <Experience />
      <TechStack />
      <GithubActivity />
    </>
  );
}
