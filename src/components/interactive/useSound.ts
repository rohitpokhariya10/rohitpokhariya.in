"use client";
import { useSyncExternalStore } from "react";
import { soundEnabled, subscribeSound } from "@/lib/sound";

export function useSoundEnabled() {
  return useSyncExternalStore(subscribeSound, soundEnabled, () => false);
}
