import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { profile } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from "@/components/icons/Brand";

const links = [
  { label: "GitHub", href: profile.github.url, Icon: GitHubIcon, extra: ": Rohit’s profile (opens in a new tab)" },
  { label: "LinkedIn", href: profile.linkedin.url, Icon: LinkedInIcon, extra: ": Rohit’s profile (opens in a new tab)" },
  { label: "LeetCode", href: profile.leetcode.url, Icon: LeetCodeIcon, extra: ": Rohit’s profile (opens in a new tab)" },
  { label: "Mail", href: `mailto:${profile.email}`, Icon: Mail, extra: `: ${profile.email}` },
  { label: "Resume", href: profile.resumePath, Icon: FileText, extra: profile.resumeIsPdf ? " (PDF)" : " (printable page)" },
] as const;

export function ContactStrip() {
  return (
    <section id="contact" aria-labelledby="contact-title" >
      <SectionBand title="Contact" titleId="contact-title" />
      <PageFrame>
        <ul className="grid grid-cols-2 border-b border-line sm:grid-cols-5 sm:border-b-0">
          {links.map((l, i) => {
            const external = l.href.startsWith("http");
            return (
              <li
                key={l.label}
                className={`border-line ${i % 2 === 0 ? "border-r" : ""} ${i < 4 ? "border-b" : ""} ${
                  i === links.length - 1 ? "col-span-2 border-r-0 sm:col-span-1" : ""
                } sm:border-b-0 ${i === links.length - 1 ? "sm:border-r-0" : "sm:border-r"}`}
              >
                <a
                  href={l.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full items-center justify-center gap-2.5 px-4 py-4 text-[13px] font-medium transition-colors duration-200 hover:bg-hover"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-chip text-fg">
                    <l.Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-muted transition-colors group-hover:text-fg">
                    {l.label}
                    <span className="sr-only">{l.extra}</span>
                  </span>
                  <ArrowUpRight className="size-3.5 text-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </PageFrame>
    </section>
  );
}
