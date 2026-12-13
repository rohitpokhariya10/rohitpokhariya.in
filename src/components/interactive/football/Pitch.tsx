"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { Match, STEP_MS, emptyControls, type Controls, type Sfx, type UiState } from "@/lib/game/engine";
import { prefersReducedMotion } from "@/lib/motion";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export interface PitchProps {
  demo?: boolean;
  paused?: boolean;
  getControls?: () => Controls;
  onUi?: (u: UiState) => void;
  onSfx?: (s: Sfx, v: number) => void;
  matchRef?: MutableRefObject<Match | null>;
  label: string;
}

/** Canvas + fixed-timestep loop. Pauses offscreen, on hidden tabs and when `paused`. */
export function Pitch({ demo = false, paused = false, getControls, onUi, onSfx, matchRef, label }: PitchProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef({ getControls, onUi, onSfx, paused });
  useEffect(() => {
    cb.current = { getControls, onUi, onSfx, paused };
  });

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = demo && prefersReducedMotion();
    let match: Match | null = null;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let visible = true;
    let lastUi = "";
    const none = emptyControls();

    const build = () => {
      const r = wrap.getBoundingClientRect();
      if (r.width < 60 || r.height < 30) return;
      const W = clamp(Math.round(r.width / 2.25), 220, 380);
      const scale = r.width / W;
      const H = Math.max(64, Math.round(r.height / scale));
      if (match && Math.abs(W - match.W) < 10 && Math.abs(H - match.H) < 8) return;
      if (match && !demo && match.phase !== "ready") return; // never restart a live match on resize
      match = new Match(W, H, { demo });
      match.onSfx = (s, v) => cb.current.onSfx?.(s, v);
      canvas.width = W;
      canvas.height = H;
      ctx.imageSmoothingEnabled = false;
      if (matchRef) matchRef.current = match;
      lastUi = "";
      if (still) {
        for (let i = 0; i < 240; i++) match.step();
      }
      match.render(ctx);
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!match || still) return;
      if (!visible || document.hidden || cb.current.paused) {
        last = 0;
        return;
      }
      if (!last) last = t;
      acc += Math.min(100, t - last);
      last = t;
      let n = 0;
      while (acc >= STEP_MS && n < 5) {
        match.setControls(cb.current.getControls ? cb.current.getControls() : none);
        match.step();
        acc -= STEP_MS;
        n++;
      }
      if (n === 5) acc = 0;
      match.render(ctx);
      const u = match.ui();
      const key = `${u.phase}|${u.score.left}|${u.score.right}`;
      if (key !== lastUi) {
        lastUi = key;
        cb.current.onUi?.(u);
      }
    };

    build();
    raf = requestAnimationFrame(frame);
    let rz = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(build);
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.05 });
    io.observe(wrap);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rz);
      ro.disconnect();
      io.disconnect();
      if (matchRef) matchRef.current = null;
    };
  }, [demo, matchRef]);

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="absolute inset-0 h-full w-full select-none"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
