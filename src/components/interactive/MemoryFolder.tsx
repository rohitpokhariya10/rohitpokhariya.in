"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { folderMemories, type Memory } from "@/data/memories";
import { play } from "@/lib/sound";
import { useSprings } from "./useSprings";

const MemorySheet = dynamic(() => import("./MemorySheet").then((m) => m.MemorySheet), { ssr: false });

/* Blue theme of the reference folder. */
const BACK = "#50B1FD";
const FLAP = "#3A9AE8";
const FLAP_OPACITY = 0.45;
const STROKE = "#7EC8FF";
const W = 321;
const H = 270;
const SCALE = 0.65;
const FLAP_PATH =
  "M0 25C0 11.1929 11.1929 0 25 0H136.084C143.044 0 149.689 2.90139 154.42 8.00608L178.08 33.5343C182.811 38.639 189.456 41.5404 196.416 41.5404H296C309.807 41.5404 321 52.7333 321 66.5404V216C321 229.807 309.807 241 296 241H25C11.1929 241 0 229.807 0 216V25Z";
const FLAP_STROKE_PATH =
  "M25 0.5H136.084C142.905 0.5 149.417 3.3431 154.054 8.3457L177.713 33.874C182.539 39.0808 189.317 42.04 196.416 42.04H296C309.531 42.04 320.5 53.0092 320.5 66.54V216C320.5 229.531 309.531 240.5 296 240.5H25C11.469 240.5 0.5 229.531 0.5 216V25C0.5 11.469 11.469 0.5 25 0.5Z";

type Mode = "idle" | "hover" | "open";

/** Card poses per state: [y, x, rotate] and spring delay in ms (back card first). */
const POSES: Record<Mode, [number, number, number][]> = {
  idle: [
    [-10, 40, 10],
    [-20, 3, 2],
    [-22, -40, -5],
  ],
  hover: [
    [-30, 40, 14],
    [-35, 3, -1],
    [-44, -40, -9],
  ],
  open: [
    [-160, 70, 18],
    [-180, 0, -3],
    [-170, -65, -14],
  ],
};
const DELAYS: Record<Mode, number[]> = { idle: [0, 0, 0], hover: [120, 60, 0], open: [100, 50, 0] };
const FLAP_ANGLE: Record<Mode, number> = { idle: -15, hover: -45, open: -55 };

function Polaroid({ memory }: { memory: Memory }) {
  return (
    <div className="relative h-[214px] w-[164px] transition-transform duration-300 [transition-timing-function:cubic-bezier(.34,1.56,.64,1)] group-hover/card:-translate-y-1">
      <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[#f7f5ef] p-[9px] shadow-[0_8px_20px_rgba(0,0,0,0.18)]">
        <div className="relative h-[150px] w-full overflow-hidden rounded-[13px]">
          <Image src={memory.src} alt="" width={146} height={150} sizes="146px" className="h-full w-full select-none object-cover" draggable={false} />
          <div className="absolute inset-0 bg-black/[0.08]" />
          <div className="absolute left-3 top-3 flex size-7 items-center justify-center rounded-full bg-white/75 shadow-sm backdrop-blur">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-black/60">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -left-8 top-10 h-24 w-32 rotate-[-20deg] rounded-full bg-white/40 blur-xl" />
          <div className="absolute -top-2.5 right-[-20px] size-32 rounded-full bg-white/30 blur-2xl" />
          <div className="absolute bottom-[-20px] left-[-10px] h-24 w-40 rounded-full bg-black/20 blur-xl" />
        </div>
        <div
          className="absolute inset-0 opacity-[0.12] mix-blend-overlay"
          style={{ backgroundImage: "radial-gradient(circle, #000 0.6px, transparent 0.7px)", backgroundSize: "4px 4px" }}
        />
        <div className="px-1.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-black/55">{memory.caption}</span>
            <span className="font-mono text-[7px] uppercase tracking-[0.08em] text-black/35">{memory.date}</span>
          </div>
          <div className="mt-1.5 h-[3px] w-12 rounded-full bg-black/10" />
          <div className="mt-1 h-[3px] w-20 rounded-full bg-black/[0.06]" />
        </div>
      </div>
    </div>
  );
}

function SpringCard({ index, mode, memory }: { index: number; mode: Mode; memory: Memory }) {
  const ref = useRef<HTMLDivElement>(null);
  const [y, x, r] = POSES[mode][index];
  useSprings({ x, y, r }, { stiffness: 120, damping: 13, delayMs: DELAYS[mode][index] }, (v) => {
    if (ref.current) ref.current.style.transform = `translate(${v.x}px, ${v.y}px) rotate(${v.r}deg)`;
  });
  return (
    <div ref={ref} className="group/card absolute" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` }}>
      <Polaroid memory={memory} />
    </div>
  );
}

/**
 * The hero's translucent blue folder: three photographs rise on hover, the
 * frosted flap tilts on a spring, and a click opens the memory board.
 */
export function MemoryFolder() {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const mode: Mode = open ? "open" : hover ? "hover" : "idle";

  useSprings({ a: FLAP_ANGLE[mode] }, { stiffness: 120, damping: 14 }, (v) => {
    if (flapRef.current) flapRef.current.style.transform = `rotateX(${v.a}deg)`;
  });

  const close = useCallback(() => {
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
      triggerRef.current?.focus({ preventScroll: true });
    }, 360);
  }, []);

  useEffect(() => {
    if (open) play("pop");
  }, [open]);

  return (
    <div className="absolute bottom-[-290%] left-[4%] z-30 hidden rotate-[-4deg] md:block" data-slot="folder" style={{ width: W * SCALE, height: H * SCALE }}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-cursor="click to view memories"
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        onClick={() => setOpen(true)}
        className="relative block cursor-pointer select-none rounded-[16px] [-webkit-tap-highlight-color:transparent] [touch-action:manipulation]"
        style={{ width: W * SCALE, height: H * SCALE }}
      >
        <span className="sr-only">Open the memory board</span>
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 block"
          style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${SCALE})`, perspective: 800 * SCALE }}
        >
          {/* back of the folder */}
          <span className="absolute left-0 top-0 block rounded-[25px]" style={{ width: W, height: H, backgroundColor: BACK, boxShadow: "inset 0 0 6px 2px rgba(255,255,255,0.35)" }} />
          {/* photographs */}
          <span className="absolute left-1/2 top-1/2 z-[1] flex items-center justify-center [isolation:isolate]">
            {folderMemories.map((m, i) => (
              <span key={m.id} className="absolute flex items-center justify-center" style={{ zIndex: i }}>
                <SpringCard index={i} mode={mode} memory={m} />
              </span>
            ))}
          </span>
          {/* frosted front flap */}
          <span
            ref={flapRef}
            className="absolute left-1 top-8 z-[2] block"
            style={{ width: 321, height: 241, transformOrigin: "bottom center", transformStyle: "preserve-3d", transform: `rotateX(${FLAP_ANGLE.idle}deg)` }}
          >
            <span
              className="absolute inset-0 block"
              style={{
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                clipPath: `path('${FLAP_PATH}')`,
                WebkitClipPath: `path('${FLAP_PATH}')`,
                transform: "translateZ(0)",
                backfaceVisibility: "hidden",
                willChange: "transform",
              }}
            />
            <svg className="absolute inset-0" width="321" height="241" viewBox="0 0 321 241" fill="none">
              <g filter="url(#folder-flap-inset)">
                <path d={FLAP_PATH} fill={FLAP} fillOpacity={FLAP_OPACITY} />
                <path d={FLAP_STROKE_PATH} stroke={STROKE} />
              </g>
              <defs>
                <filter id="folder-flap-inset" x="-25.4" y="-25.4" width="371.8" height="291.8" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                  <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                  <feOffset />
                  <feGaussianBlur stdDeviation="2.65" />
                  <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                  <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.12 0" />
                  <feBlend mode="normal" in2="shape" result="inner" />
                </filter>
              </defs>
            </svg>
          </span>
        </span>
      </button>
      {open && <MemorySheet leaving={leaving} onClose={close} />}
    </div>
  );
}
