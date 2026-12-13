"use client";
import { useEffect, useRef } from "react";
import { stepSpring, type SpringConfig, type SpringState } from "@/lib/spring";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Animates named values towards `target` with a spring and hands the current
 * values to `apply` every frame (no React re-render). `delayMs` holds the start.
 */
export function useSprings<K extends string>(
  target: Record<K, number>,
  cfg: SpringConfig & { delayMs?: number },
  apply: (v: Record<K, number>) => void,
) {
  const state = useRef<Record<string, SpringState> | null>(null);
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  const key = JSON.stringify(target);

  useEffect(() => {
    const goal = JSON.parse(key) as Record<K, number>;
    if (!state.current) {
      state.current = Object.fromEntries(Object.entries(goal).map(([k, x]) => [k, { x: x as number, v: 0 }]));
      applyRef.current(goal);
      return;
    }
    const s = state.current;
    const read = () => Object.fromEntries(Object.entries(s).map(([k, st]) => [k, st.x])) as Record<K, number>;
    if (prefersReducedMotion()) {
      for (const k of Object.keys(goal)) s[k] = { x: goal[k as K], v: 0 };
      applyRef.current(read());
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      let moving = false;
      for (const k of Object.keys(goal)) moving = stepSpring(s[k], goal[k as K], cfg, dt) || moving;
      applyRef.current(read());
      if (moving) raf = requestAnimationFrame(tick);
    };
    const start = window.setTimeout(() => (raf = requestAnimationFrame(tick)), cfg.delayMs ?? 0);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(raf);
    };
    // cfg is a constant literal at each call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, cfg.delayMs]);
}
