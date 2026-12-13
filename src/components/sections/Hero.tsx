import { MapPin } from "lucide-react";
import { profile } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { AvatarSwitch } from "@/components/interactive/AvatarSwitch";
import { TitleRotator } from "@/components/interactive/TitleRotator";
import { PaletteChip } from "@/components/interactive/PaletteChip";
import { BannerPreview } from "@/components/interactive/football/BannerPreview";
import { StadiumPoster } from "./StadiumPoster";
import { FloatingDecor } from "./FloatingDecor";

export function Hero() {
  return (
    <div className="relative">
      <FloatingDecor />
      <PageFrame>
        <div className="relative h-36 overflow-hidden border border-line bg-[#09101f] sm:h-44">
          <StadiumPoster />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-bg/40 to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] opacity-20 [background-image:repeating-linear-gradient(0deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_1px,transparent_1px,transparent_5px)]" />
          <BannerPreview />
        </div>
      </PageFrame>

      <PageFrame className="px-6 py-6 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <AvatarSwitch name={profile.name} />
            <div>
              <h1 className="text-glitch rgb-hover font-serif text-[30px] leading-none tracking-tight text-fg sm:text-[38px]">
                {profile.name}
              </h1>
              <TitleRotator titles={profile.rotatingTitles} />
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-[11px] text-soft-label sm:justify-start">
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="shrink-0" aria-hidden="true" /> {profile.location}
                </span>
              </p>
            </div>
          </div>
          <PaletteChip />
        </div>
      </PageFrame>
    </div>
  );
}
