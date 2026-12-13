"use client";
import { useState } from "react";
import { RotateCw } from "lucide-react";
import { PixelMonogram, SerifMonogram } from "@/components/icons/Monogram";

const VIEWS = ["pixel", "serif"] as const;

/** 80px scanline frame that rotates between two RP monogram treatments. */
export function AvatarSwitch({ name }: { name: string }) {
  const [i, setI] = useState(0);
  const next = () => setI((v) => (v + 1) % VIEWS.length);
  const view = VIEWS[i];
  return (
    <div
      className="group relative grid size-20 shrink-0 select-none place-items-center overflow-hidden rounded-xl border border-line bg-chip shadow-md"
      data-cursor="switch monogram"
    >
      <div role="img" aria-label={`${name} monogram (${view === "pixel" ? "pixel" : "serif"} style)`} className="h-full w-full">
        {view === "pixel" ? <PixelMonogram className="h-full w-full" /> : <SerifMonogram className="h-full w-full" />}
      </div>
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0 overflow-hidden rounded-xl opacity-[0.18] transition-opacity group-hover:opacity-30">
        <div className="animate-scanline absolute inset-x-0 top-0 h-1 bg-white/20 blur-[1px]" />
      </div>
      <button
        type="button"
        onClick={next}
        aria-label="Switch monogram style"
        className="absolute right-1 top-1 z-20 cursor-pointer rounded-full border border-line bg-chip p-1 text-muted shadow-sm transition-all hover:scale-110 hover:text-fg"
      >
        <RotateCw size={10} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
