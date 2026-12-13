"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Neon tubes use the site's Inter (variable, OFL) at a heavier weight, standing in for the reference's unlicensed grotesk. */
export const neonFont = { className: "font-sans font-semibold" };

export interface NeonState {
  opacity: number;
  glow: number;
  clip: string;
}

const CLIPS = [
  "inset(0 0 50% 0)",
  "inset(50% 0 0 0)",
  "inset(0 50% 0 0)",
  "inset(0 0 0 50%)",
  "inset(0 0 35% 0)",
  "inset(35% 0 0 0)",
  "inset(0 35% 0 0)",
  "inset(0 0 0 35%)",
];
const ON: NeonState = { opacity: 1, glow: 1, clip: "inset(0 0 0 0)" };

/**
 * Broken-tube flicker: every 220–920 ms one tube (sometimes two) blacks out,
 * runs weak, lights only partly (clipped), or dims, then recovers 45–175 ms later.
 */
export function useNeonFlicker(text: string, { firstMs = 1200, minGap = 220, spread = 700 } = {}) {
  const [states, setStates] = useState<NeonState[]>(() => text.split("").map(() => ON));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lit = text
      .split("")
      .map((c, i) => (c === " " ? -1 : i))
      .filter((i) => i >= 0);
    let next = 0;
    let restore = 0;
    const flicker = () => {
      const a = lit[Math.floor(Math.random() * lit.length)];
      const b = Math.random() < 0.18 ? lit[Math.floor(Math.random() * lit.length)] : -1;
      const mode = Math.random();
      const broken: NeonState =
        mode < 0.24
          ? { opacity: 0.025, glow: 0.01, clip: ON.clip }
          : mode < 0.47
            ? { opacity: 0.2, glow: 0.13, clip: ON.clip }
            : mode < 0.82
              ? { opacity: 0.95, glow: 0.82, clip: CLIPS[Math.floor(Math.random() * CLIPS.length)] }
              : { opacity: 0.55, glow: 0.48, clip: ON.clip };
      setStates((s) => s.map((v, i) => (i === a || i === b ? broken : v)));
      restore = window.setTimeout(() => setStates((s) => s.map((v, i) => (i === a || i === b ? ON : v))), 45 + Math.random() * 130);
      next = window.setTimeout(flicker, minGap + Math.random() * spread);
    };
    next = window.setTimeout(flicker, firstMs);
    return () => {
      clearTimeout(next);
      clearTimeout(restore);
    };
  }, [text, firstMs, minGap, spread]);
  return states;
}

const mix = (pct: number) => `color-mix(in srgb, var(--neon-color) ${Math.round(pct)}%, transparent)`;

/** One neon character: glowing tube, a partly lit clipped tube and a hot core. */
export function NeonChar({ ch, state, className = "", style }: { ch: string; state: NeonState; className?: string; style?: CSSProperties }) {
  const g = state.glow;
  return (
    <span className={`relative inline-block select-none ${className}`} style={{ opacity: state.opacity, transition: "opacity 35ms linear", ...style }}>
      <span
        className="relative z-10"
        style={{
          color: "var(--neon-color)",
          textShadow: `0 0 2px var(--neon-color), 0 0 6px var(--neon-color), 0 0 15px ${mix(90 * g)}, 0 0 30px ${mix(65 * g)}`,
        }}
      >
        {ch}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          color: "var(--neon-color)",
          clipPath: state.clip,
          WebkitClipPath: state.clip,
          textShadow: `0 0 2px var(--neon-color), 0 0 6px var(--neon-color), 0 0 15px ${mix(90 * g)}, 0 0 30px ${mix(65 * g)}`,
        }}
      >
        {ch}
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 text-transparent" style={{ clipPath: state.clip, WebkitClipPath: state.clip, textShadow: "0 0 2px var(--neon-color)" }}>
        {ch}
      </span>
    </span>
  );
}
