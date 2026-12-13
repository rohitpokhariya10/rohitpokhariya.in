"use client";
import { useState } from "react";
import { FileText, Mail } from "lucide-react";
import { profile } from "@/data/portfolio";
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from "@/components/icons/Brand";
import { PixelMonogram } from "@/components/icons/Monogram";

interface Card {
  handle: string;
  bio: string;
  stats: readonly string[];
  banner: string;
}

const linkedinHandle = profile.linkedin.url.replace(/^https:\/\/www\.linkedin\.com\/|\/$/g, "");

/** Preview cards use only facts from the résumé data. */
const items = [
  {
    key: "github",
    label: "GitHub",
    href: profile.github.url,
    Icon: GitHubIcon,
    card: { handle: `@${profile.github.username}`, bio: "Source for StudyNotion and other full stack work with React, Next.js, Node.js and MongoDB.", stats: ["Full Stack Developer", profile.location], banner: "build • test • ship" },
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: profile.linkedin.url,
    Icon: LinkedInIcon,
    card: { handle: linkedinHandle, bio: "Full stack developer at Head Field Solutions in Noida, building web apps and SaaS products for US and international clients.", stats: ["Head Field Solutions", "B.Tech CSE 2026"], banner: "connect • build • grow" },
  },
  {
    key: "leetcode",
    label: "LeetCode",
    href: profile.leetcode.url,
    Icon: LeetCodeIcon,
    card: { handle: profile.leetcode.url.replace(/^https:\/\/|\/$/g, ""), bio: "Data structures and algorithms practice alongside product work.", stats: ["120+ problems solved", "DSA"], banner: "solve • learn • repeat" },
  },
  {
    key: "mail",
    label: "Mail",
    href: `mailto:${profile.email}`,
    Icon: Mail,
    card: { handle: profile.email, bio: "The quickest way to reach Rohit about a web app, SaaS product or role.", stats: [profile.location, "IST (UTC+5:30)"], banner: "say hello" },
  },
  {
    key: "resume",
    label: "Resume",
    href: profile.resumePath,
    Icon: FileText,
    card: { handle: profile.resumeIsPdf ? "resume.pdf" : "rohitpokhariya.in/resume", bio: "Experience, projects, skills and education on one page.", stats: ["Experience", "Projects", "Skills"], banner: profile.resumeIsPdf ? "pdf" : "print • save as pdf" },
  },
] as const;

function PreviewCard({ card }: { card: Card }) {
  return (
    <div
      aria-hidden="true"
      className="social-card pointer-events-none absolute bottom-full left-1/2 z-50 mb-3.5 w-72 -translate-x-1/2 select-none overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/95 text-left shadow-2xl backdrop-blur-xl"
    >
      <div className="relative flex h-20 w-full items-center justify-center overflow-hidden bg-neutral-950">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1e3a8a_0%,#2563eb_45%,#0f172a_100%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:12px_12px]" />
        <span className="relative z-10 rounded-md border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white shadow-sm backdrop-blur-md">{card.banner}</span>
      </div>
      <div className="relative px-4 pb-4 pt-1">
        <div className="absolute -top-6 left-4 size-12 overflow-hidden rounded-full border-2 border-neutral-900 bg-white shadow-md">
          <PixelMonogram className="h-full w-full" />
        </div>
        <div className="mt-7">
          <p className="text-xs font-bold text-white">{profile.name}</p>
          <p className="mt-0.5 truncate font-mono text-[10px] text-neutral-400">{card.handle}</p>
          <p className="mt-2.5 text-[10px] leading-relaxed text-neutral-300">{card.bio}</p>
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-neutral-800 pt-2 font-mono text-[9px] text-neutral-400">
            {card.stats.map((s) => (
              <span key={s} className="flex items-center gap-1">
                <span className="size-1 rounded-full bg-blue-400" />
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Rounded social links with a profile preview on hover or keyboard focus (fine pointers and keyboard). */
export function SocialPills() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <ul className="flex w-full flex-wrap items-center gap-3.5">
      {items.map(({ key, label, href, Icon, card }) => {
        const external = href.startsWith("http");
        return (
          <li key={key} className="relative" onMouseEnter={() => setActive(key)} onMouseLeave={() => setActive((k) => (k === key ? null : k))}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onFocus={() => setActive(key)}
              onBlur={() => setActive((k) => (k === key ? null : k))}
              className="group flex cursor-pointer items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900/85 px-4 py-2 font-mono text-xs text-neutral-200 shadow-sm transition-all duration-300 hover:border-neutral-600 hover:bg-neutral-800 hover:text-white"
            >
              <Icon className="size-4 shrink-0 text-neutral-300 transition-transform group-hover:scale-110 group-hover:text-white" aria-hidden="true" />
              {label}
              <span aria-hidden="true" className="text-[10px] text-neutral-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white">
                ↗
              </span>
              {external && <span className="sr-only">(opens in a new tab)</span>}
            </a>
            {active === key && <PreviewCard card={card} />}
          </li>
        );
      })}
    </ul>
  );
}
