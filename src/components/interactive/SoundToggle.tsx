"use client";
import { Volume2, VolumeX } from "lucide-react";
import { setSoundEnabled } from "@/lib/sound";
import { useSoundEnabled } from "./useSound";

export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      onClick={() => setSoundEnabled(!on)}
      aria-pressed={on}
      aria-label={on ? "Mute hover sounds" : "Turn on hover sounds"}
      title={on ? "Mute" : "Unmute"}
      className={`cursor-pointer rounded-md p-1.5 text-soft-label transition-colors hover:bg-hover hover:text-muted ${className}`}
    >
      {on ? <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" /> : <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}
