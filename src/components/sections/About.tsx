import { profile } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { WaveText } from "@/components/interactive/WaveText";
import { SoundToggle } from "@/components/interactive/SoundToggle";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" >
      <SectionBand title="About" titleId="about-title" />
      <PageFrame className="space-y-4 px-6 py-7 sm:px-8">
        <SoundToggle className="absolute right-4 top-3" />
        {profile.about.map((para, i) => (
          <div
            key={i}
            data-reveal
            suppressHydrationWarning
            style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties}
            className="flex gap-2 pr-6 text-[14.5px] leading-relaxed text-muted"
          >
            <span aria-hidden="true" className="font-mono text-soft">
              •
            </span>
            <WaveText text={para} />
          </div>
        ))}
      </PageFrame>
    </section>
  );
}
