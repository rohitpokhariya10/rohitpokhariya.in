import { ArrowRight } from "lucide-react";
import { profile } from "@/data/portfolio";
import { GapBand, PageFrame } from "./PageFrame";
import { SectionBand } from "./SectionBand";

export function Footer() {
  return (
    <footer className="w-full">
      <GapBand h="h-12" />
      <SectionBand title="Have a project in mind?" />
      <PageFrame className="px-6 py-10 text-center sm:px-8">
        <p className="text-[14px] text-muted">{profile.closingLine}</p>
        <a
          href={`mailto:${profile.email}`}
          className="group mt-5 inline-flex items-center gap-2 rounded-lg bg-fg px-5 py-2.5 text-[13px] font-semibold text-bg transition-transform duration-200 hover:-translate-y-0.5"
        >
          Let’s talk
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </a>
      </PageFrame>
      <GapBand h="h-5" className="border-t border-line" />
      <div className="w-full border-t border-line">
        <PageFrame className="px-6 py-10 text-center sm:px-8">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-soft-label">
            {profile.name} · {profile.location}
          </p>
          <p className="mt-3 font-mono text-[11px] text-soft-label">
            Built with Next.js. Original code, fonts under the SIL Open Font License.
          </p>
        </PageFrame>
      </div>
    </footer>
  );
}
