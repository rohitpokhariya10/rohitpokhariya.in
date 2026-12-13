import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { profile } from "@/data/portfolio";
import { getContributions } from "@/lib/server/github";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { Heatmap } from "@/components/interactive/Heatmap";

function Fallback({ reason }: { reason: string }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-5 py-8 text-center">
      <p className="text-[13.5px] text-muted">{reason}</p>
      <a
        href={profile.github.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 font-mono text-[12px] text-fg underline-offset-4 hover:underline"
      >
        View activity for @{profile.github.username} on GitHub
        <ExternalLink size={12} aria-hidden="true" />
      </a>
    </div>
  );
}

async function Calendar() {
  const cal = await getContributions(profile.github.username);
  if (!cal) return <Fallback reason="Contribution data is not available right now." />;
  return <Heatmap calendar={cal} />;
}

export function GithubActivity() {
  return (
    <section id="github" aria-labelledby="github-title" >
      <SectionBand
        title="GitHub Activity"
        titleId="github-title"
        aside={
          <a
            href={profile.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-mono text-[11px] text-muted transition-colors hover:text-fg"
          >
            <span>@{profile.github.username}</span>
            <ExternalLink size={12} aria-hidden="true" />
            <span className="sr-only">(opens GitHub in a new tab)</span>
          </a>
        }
      />
      <PageFrame className="px-6 py-6 sm:px-8">
        <Suspense fallback={<div className="h-[140px] animate-pulse rounded-lg bg-chip" aria-label="Loading contribution data" />}>
          <Calendar />
        </Suspense>
      </PageFrame>
    </section>
  );
}
