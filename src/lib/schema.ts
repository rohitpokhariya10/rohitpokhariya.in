import { education, profile, roles, type Project } from "@/data/portfolio";
import { absoluteUrl } from "./site";

export const PERSON_ID = `${absoluteUrl("/")}#person`;

/** Only verified profiles go into sameAs (CLAUDE.md §6: the three profiles). */
export function personSchema() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: profile.name,
    url: absoluteUrl("/"),
    jobTitle: profile.title,
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Noida", addressCountry: "IN" },
    sameAs: [profile.github.url, profile.linkedin.url, profile.leetcode.url],
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school, address: { "@type": "PostalAddress", addressLocality: "Dehradun", addressRegion: "Uttarakhand", addressCountry: "IN" } },
    worksFor: { "@type": "Organization", name: roles[0].company },
    knowsAbout: ["React", "Next.js", "TypeScript", "Node.js", "MongoDB", "REST APIs", "Docker", "AWS"],
  };
}

export function profilePageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${absoluteUrl("/")}#profilepage`,
    url: absoluteUrl("/"),
    name: `${profile.name} | ${profile.title}`,
    inLanguage: "en",
    mainEntity: personSchema(),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function projectSchema(p: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": `${absoluteUrl(`/projects/${p.slug}`)}#code`,
    name: `${p.title} – ${p.subtitle}`,
    description: p.card,
    url: absoluteUrl(`/projects/${p.slug}`),
    codeRepository: p.source.url,
    programmingLanguage: "JavaScript",
    keywords: p.stack.join(", "),
    dateCreated: p.dateStart,
    ...(p.source.owner === profile.github.username ? { author: { "@id": PERSON_ID } } : { contributor: { "@id": PERSON_ID } }),
  };
}

/** Serialise for a <script type="application/ld+json">, escaping characters that could close the tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
