"use client";
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";

const WORD = "ROHIT";
const MODES = [
  { key: "1", id: "lens", label: "Lens" },
  { key: "2", id: "wave", label: "Wave" },
  { key: "3", id: "scatter", label: "Scatter" },
  { key: "4", id: "stretch", label: "Stretch" },
] as const;
type Mode = (typeof MODES)[number]["id"];

const COLORS = ["#2563eb", "#f43f5e", "#f59e0b", "#10b981", "#8b5cf6"];

/** Interactive name typography. Pointer, touch or arrow keys move the focus point. */
export function TypeMotion() {
  const stageRef = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const target = useRef({ x: 0.5, y: 0.5, active: false });
  const [mode, setMode] = useState<Mode>("lens");
  const [still, setStill] = useState(false);
  const seeds = useRef(WORD.split("").map((_, i) => ({ r: (i * 37) % 11 - 5, a: i * 1.7 })));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read a browser preference once
    setStill(prefersReducedMotion());
    const onKey = (e: KeyboardEvent) => {
      const m = MODES.find((x) => x.key === e.key);
      if (m) setMode(m.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (still) {
      letters.current.forEach((el) => el && (el.style.transform = ""));
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const stage = stageRef.current;
      if (!stage) return;
      const sr = stage.getBoundingClientRect();
      const px = sr.left + target.current.x * sr.width;
      const py = sr.top + target.current.y * sr.height;
      const time = (now - t0) / 1000;
      letters.current.forEach((el, i) => {
        if (!el) return;
        // offset* ignore transforms, so the effect never feeds back on itself
        const parent = (el.offsetParent as HTMLElement | null)?.getBoundingClientRect() ?? sr;
        const cx = parent.left + el.offsetLeft + el.offsetWidth / 2;
        const cy = parent.top + el.offsetTop + el.offsetHeight / 2;
        const dx = cx - px;
        const dy = cy - py;
        const d = Math.hypot(dx, dy);
        const near = target.current.active ? Math.max(0, 1 - d / (sr.width * 0.35)) : 0;
        let tf = "";
        if (mode === "lens") tf = `scale(${1 + near * 0.6})`;
        else if (mode === "wave") tf = `translateY(${Math.sin(time * 3 + i * 0.8) * (8 + near * 40)}px) rotate(${Math.sin(time * 2 + i) * near * 12}deg)`;
        else if (mode === "scatter") {
          const s = seeds.current[i];
          tf = `translate(${(dx / (d || 1)) * near * 120}px, ${(dy / (d || 1)) * near * 120}px) rotate(${s.r * near * 8}deg)`;
        } else tf = `scale(${1 - near * 0.25}, ${1 + near * 0.9})`;
        el.style.transform = tf;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, still]);

  const move = (e: React.PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    target.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, active: true };
  };

  return (
    <div className="flex min-h-[calc(100vh-120px)] flex-col">
      <div
        ref={stageRef}
        tabIndex={0}
        role="application"
        aria-label={`The name ROHIT in ${mode} mode. Move the pointer over it, or use arrow keys. Press 1 to 4 to change mode.`}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => (target.current.active = false)}
        onKeyDown={(e) => {
          const step = 0.06;
          const t = target.current;
          const k: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
          if (k[e.key]) {
            e.preventDefault();
            target.current = { x: Math.min(1, Math.max(0, t.x + k[e.key][0])), y: Math.min(1, Math.max(0, t.y + k[e.key][1])), active: true };
          }
        }}
        className="relative flex flex-1 touch-none select-none items-center justify-center overflow-hidden"
      >
        <p aria-hidden="true" className="flex font-sans text-[clamp(72px,20vw,260px)] font-black leading-none tracking-tighter">
          {WORD.split("").map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                letters.current[i] = el;
              }}
              className="inline-block transition-transform duration-150 ease-out will-change-transform"
              style={{ color: COLORS[i % COLORS.length] }}
            >
              {ch}
            </span>
          ))}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pb-8" role="group" aria-label="Motion mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`cursor-pointer rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest ${
              mode === m.id ? "bg-fg text-bg" : "bg-chip text-muted hover:text-fg"
            }`}
          >
            {m.key} {m.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            target.current = { x: 0.5, y: 0.5, active: false };
            setMode("lens");
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted hover:text-fg"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
        </button>
      </div>
    </div>
  );
}
