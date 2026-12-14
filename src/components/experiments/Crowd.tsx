"use client";
import { useEffect, useRef, useState } from "react";
import { Nunito } from "next/font/google";
import { prefersReducedMotion } from "@/lib/motion";
import { createCrowd, type CrowdEngine, type Formation } from "./crowdSim";

const nunito = Nunito({ subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false });

const SHAPES: { key: Formation; label: string }[] = [
  { key: "scatter", label: "Scatter" },
  { key: "smile", label: "Smile" },
  { key: "angry", label: "Angry" },
  { key: "sad", label: "Sad" },
];

const describe = (f: Formation, word: string) =>
  f === "scatter" ? "The crowd is scattered and wandering." : f === "word" ? `The crowd is spelling “${(word.trim() || "HI").toUpperCase()}”.` : `The crowd forms a ${f} face.`;

/** Full-screen crowd: pick a shape and everyone walks to their place; drive the car through to scatter them. */
export function Crowd() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<CrowdEngine | null>(null);
  const [shape, setShape] = useState<Formation>("scatter");
  const [word, setWord] = useState("");

  useEffect(() => {
    const e = createCrowd(canvasRef.current!, { still: prefersReducedMotion });
    engine.current = e;
    const t = window.setTimeout(() => setShape((s) => (s === "scatter" ? "smile" : s)), 700); // open with a smile
    // publish a small status on the canvas (handy for tests and devtools)
    const canvas = canvasRef.current!;
    const pulse = window.setInterval(() => {
      const st = e.stats();
      canvas.dataset.walkers = String(st.walkers);
      canvas.dataset.placed = String(st.placed);
      canvas.dataset.car = st.carVisible ? "on" : "off";
    }, 400);
    // the page is a fixed full-screen stage
    const html = document.documentElement.style;
    const body = document.body.style;
    const prev = [html.overflow, body.overflow];
    html.overflow = body.overflow = "hidden";
    return () => {
      clearTimeout(t);
      clearInterval(pulse);
      e.destroy();
      engine.current = null;
      [html.overflow, body.overflow] = prev;
    };
  }, []);

  useEffect(() => {
    engine.current?.form(shape, word);
  }, [shape, word]);

  return (
    <div className={`${nunito.className} flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-white text-[#2b2a28]`}>
      <header className="flex-none px-3 pb-[clamp(6px,1vw,10px)] pt-[clamp(12px,2.2vw,20px)] text-center max-[359px]:pt-[50px] sm:px-[18px]">
        <h1 className="m-0 text-[15px] font-bold tracking-[0.2px]">The crowd</h1>
        {/* The fixed "Experiments" pill sits top-left. Below 900px this centred line starts beneath it; below 360px the whole header does. */}
        <p className="mx-auto mt-0.5 max-w-[640px] text-[clamp(11px,1.5vw,12.5px)] text-[#75716a] min-[360px]:max-[899px]:mt-4">
          Pick a shape and watch everyone find their place. Drive the car through them to scatter.
        </p>
      </header>

      <div className="relative min-h-0 flex-1">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label={`${describe(shape, word)} A red car follows your pointer or finger; with the keyboard, focus here and drive it with the arrow keys.`}
          data-crowd-canvas
          onKeyDown={(e) => {
            const d: Record<string, [number, number]> = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] };
            if (d[e.key]) {
              e.preventDefault();
              engine.current?.drive(...d[e.key]);
            } else if (e.key === "Escape") engine.current?.park();
          }}
          onBlur={() => engine.current?.park()}
          className="absolute inset-0 block h-full w-full cursor-none touch-none outline-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#3b7dd8]"
        />
      </div>

      <nav aria-label="Crowd shapes" className="flex flex-none flex-wrap justify-center gap-1.5 px-2 pb-[max(16px,env(safe-area-inset-bottom))] pt-2.5 min-[521px]:gap-2 min-[521px]:px-3">
        {SHAPES.map((b) => (
          <button
            key={b.key}
            type="button"
            aria-pressed={shape === b.key}
            onClick={() => setShape(b.key)}
            className="cursor-pointer rounded-full border border-[#e6e3de] bg-white px-[11px] py-[7px] text-[12px] text-[#2b2a28] transition-colors duration-150 hover:bg-[#f6f4f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b7dd8] aria-pressed:border-[#2b2a28] aria-pressed:bg-[#2b2a28] aria-pressed:text-white min-[521px]:px-[15px] min-[521px]:py-2 min-[521px]:text-[13px]"
          >
            {b.label}
          </button>
        ))}
        <input
          value={word}
          maxLength={14}
          placeholder="Type a word"
          aria-label="Type a word"
          onChange={(e) => {
            setWord(e.target.value);
            if (e.target.value.trim()) setShape("word");
          }}
          className="w-[128px] cursor-text rounded-full border border-[#e6e3de] bg-white px-[11px] py-[7px] text-[12px] text-[#2b2a28] placeholder:text-[#75716a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b7dd8] min-[521px]:w-[150px] min-[521px]:px-[15px] min-[521px]:py-2 min-[521px]:text-[13px]"
        />
      </nav>
      <p className="sr-only" role="status" aria-live="polite">
        {describe(shape, word)}
      </p>
    </div>
  );
}
