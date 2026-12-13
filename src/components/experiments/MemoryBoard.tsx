"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Space_Grotesk } from "next/font/google";
import { memories as SEED, type Memory } from "@/data/memories";
import { prefersReducedMotion } from "@/lib/motion";

const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const THREAD = "224,85,156";
const SEGMENTS = 16;

interface Pt {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

/** Verlet string between two moving anchors, with wind and pointer push. */
class Thread {
  pts: Pt[] = [];
  ready = false;
  phase = Math.random() * 100;
  amp = 0.005 + Math.random() * 0.01;
  constructor(phase?: number) {
    if (phase !== undefined) this.phase = phase;
    for (let i = 0; i < SEGMENTS; i++) this.pts.push({ x: 0, y: 0, ox: 0, oy: 0 });
  }
  update(ax: number, ay: number, bx: number, by: number, t: number, pointer: { x: number; y: number; on: boolean }, calm: boolean) {
    const p = this.pts;
    const n = p.length;
    if (!this.ready) {
      p.forEach((q, i) => {
        const k = i / (n - 1);
        q.x = q.ox = ax + (bx - ax) * k;
        q.y = q.oy = ay + (by - ay) * k;
      });
      this.ready = true;
    }
    const wx = calm ? 0 : Math.sin(t / 150 + this.phase) * this.amp;
    const wy = 0.08 + (calm ? 0 : Math.cos(t / 230 + this.phase) * 0.008);
    for (let i = 1; i < n - 1; i++) {
      const q = p[i];
      const vx = (q.x - q.ox) * 0.986;
      const vy = (q.y - q.oy) * 0.986;
      q.ox = q.x;
      q.oy = q.y;
      q.x += vx + wx;
      q.y += vy + wy;
      if (pointer.on && !calm) {
        const dx = q.x - pointer.x;
        const dy = q.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 70) {
          const s = (1 - d / 70) ** 2 * 20;
          const dd = Math.max(d, 0.001);
          q.x += (dx / dd) * s;
          q.y += (dy / dd) * s;
        }
      }
    }
    const len = Math.max((Math.hypot(bx - ax, by - ay) / (n - 1)) * 1.05, 3);
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n - 1; i++) {
        const a = p[i];
        const b = p[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const f = ((len - d) / d) * 0.5;
        if (i !== 0) {
          a.x -= dx * f;
          a.y -= dy * f;
        }
        if (i + 1 !== n - 1) {
          b.x += dx * f;
          b.y += dy * f;
        }
      }
      p[0].x = ax;
      p[0].y = ay;
      p[n - 1].x = bx;
      p[n - 1].y = by;
    }
  }
  draw(c: CanvasRenderingContext2D, alpha: number, width: number) {
    const p = this.pts;
    c.beginPath();
    c.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 2; i++) c.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    c.lineTo(p[p.length - 1].x, p[p.length - 1].y);
    c.strokeStyle = `rgba(${THREAD},${alpha})`;
    c.lineWidth = width;
    c.lineCap = "round";
    c.stroke();
  }
}

interface Item extends Memory {
  key: number;
  rot: number;
  home: { px: number; py: number };
  audioUrl?: string;
}

let keySeq = 1;
const fresh = (): Item[] =>
  SEED.map((m, i) => ({ ...m, key: keySeq++, rot: ((i * 53) % 15) - 7, home: { px: m.layout.px, py: m.layout.py }, audioUrl: m.audio }));

/** Photos on a string; drop one in the frame to see it (and hear it, if it has a song). */
export function MemoryBoard({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const nodeEls = useRef(new Map<number, HTMLDivElement>());
  const pos = useRef(new Map<number, { x: number; y: number; dragging: boolean; returning: boolean }>());
  const threads = useRef(new Map<number, Thread>());
  const spur = useRef<Thread | null>(null);
  const pointer = useRef({ x: 0, y: 0, on: false });
  const size = useRef({ w: 0, h: 0 });

  const [items, setItems] = useState<Item[]>(fresh);
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const itemsRef = useRef(items);
  const activeRef = useRef(active);
  useEffect(() => {
    itemsRef.current = items;
    activeRef.current = active;
  });

  const homeXY = (it: Item) => ({ x: (it.home.px / 100) * size.current.w - it.layout.w / 2, y: (it.home.py / 100) * size.current.h - it.layout.h / 2 });

  const paint = useCallback((it: Item) => {
    const el = nodeEls.current.get(it.key);
    const p = pos.current.get(it.key);
    if (el && p) el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.dragging ? 0 : it.rot}deg)`;
  }, []);

  const layout = useCallback(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    size.current = { w: root.clientWidth, h: root.clientHeight };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size.current.w * dpr;
    canvas.height = size.current.h * dpr;
    canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const it of itemsRef.current) {
      const p = pos.current.get(it.key) ?? { x: 0, y: 0, dragging: false, returning: false };
      if (!p.dragging && !p.returning) Object.assign(p, homeXY(it));
      pos.current.set(it.key, p);
      paint(it);
    }
  }, [paint]);

  const tweenHome = useCallback(
    (it: Item) => {
      const p = pos.current.get(it.key);
      if (!p) return;
      const from = { x: p.x, y: p.y };
      const to = homeXY(it);
      if (prefersReducedMotion()) {
        Object.assign(p, to, { returning: false });
        paint(it);
        return;
      }
      p.returning = true;
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 480);
        const e = 1 - (1 - k) ** 3;
        p.x = from.x + (to.x - from.x) * e;
        p.y = from.y + (to.y - from.y) * e;
        paint(it);
        if (k < 1 && p.returning) requestAnimationFrame(step);
        else p.returning = false;
      };
      requestAnimationFrame(step);
    },
    [paint],
  );

  const place = useCallback(
    (it: Item) => {
      const prev = itemsRef.current.find((x) => x.key === activeRef.current);
      if (prev && prev.key !== it.key) tweenHome(prev);
      setActive(it.key);
      setAnnounce(`${it.caption} is in the frame${it.audioUrl ? ", playing its song" : ""}.`);
      const audio = audioRef.current;
      if (it.audioUrl && audio) {
        if (audio.getAttribute("src") !== it.audioUrl) audio.src = it.audioUrl;
        audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        setToast(false);
      } else {
        audio?.pause();
        setPlaying(false);
        setToast(true);
        window.setTimeout(() => setToast(false), 2600);
      }
    },
    [tweenHome, setActive, setAnnounce, setPlaying, setToast],
  );

  const eject = useCallback(() => {
    const it = itemsRef.current.find((x) => x.key === activeRef.current);
    if (it) tweenHome(it);
    setActive(null);
    setPlaying(false);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
    }
  }, [tweenHome, setActive, setPlaying]);

  const remove = (it: Item) => {
    if (active === it.key) eject();
    if (it.audioUrl?.startsWith("blob:")) URL.revokeObjectURL(it.audioUrl);
    pos.current.delete(it.key);
    threads.current.delete(it.key);
    setItems((xs) => xs.filter((x) => x.key !== it.key));
    setAnnounce(`${it.caption} removed.`);
  };

  const reset = () => {
    eject();
    items.forEach((it) => it.audioUrl?.startsWith("blob:") && URL.revokeObjectURL(it.audioUrl));
    pos.current.clear();
    threads.current.clear();
    spur.current = null;
    setItems(fresh());
    setAnnounce("Board reset.");
  };

  // size, canvas and entrance
  useEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (rootRef.current) ro.observe(rootRef.current);
    const t = window.setTimeout(() => setLoaded(true), 30);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [layout]);

  useEffect(() => {
    layout();
  }, [items, layout]);

  // string simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const root = rootRef.current;
    if (!canvas || !ctx || !root) return;
    const calm = prefersReducedMotion();
    let raf = 0;
    const anchor = (it: Item, frame: { x: number; y: number }) => {
      if (it.key === activeRef.current) return frame;
      const p = pos.current.get(it.key);
      return p ? { x: p.x + it.layout.w / 2, y: p.y + 8 } : frame;
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const { w, h } = size.current;
      ctx.clearRect(0, 0, w, h);
      const fr = frameRef.current?.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const frame = fr ? { x: fr.left - rr.left + fr.width / 2, y: fr.top - rr.top + fr.height / 2 } : { x: w / 2, y: h / 2 };
      const list = itemsRef.current;
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        let th = threads.current.get(a.key);
        if (!th) threads.current.set(a.key, (th = new Thread()));
        const pa = anchor(a, frame);
        const pb = anchor(b, frame);
        th.update(pa.x, pa.y, pb.x, pb.y, t, pointer.current, calm);
        const lit = a.key === activeRef.current || b.key === activeRef.current;
        th.draw(ctx, lit ? 0.85 : 0.55, lit ? 2.2 : 1.5);
      }
      const mid = list[Math.floor(list.length / 2)];
      if (mid && mid.key !== activeRef.current) {
        const pm = anchor(mid, frame);
        spur.current ??= new Thread(12);
        spur.current.update(frame.x, frame.y, pm.x, pm.y, t, pointer.current, calm);
        spur.current.draw(ctx, 0.55, 1.5);
      }
    };
    const start = window.setTimeout(() => (raf = requestAnimationFrame(tick)), 350);
    return () => {
      clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, []);

  // release audio on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      itemsRef.current.forEach((it) => it.audioUrl?.startsWith("blob:") && URL.revokeObjectURL(it.audioUrl));
    };
  }, []);

  const overFrame = (el: HTMLElement) => {
    const f = frameRef.current?.getBoundingClientRect();
    const n = el.getBoundingClientRect();
    if (!f) return false;
    const cx = n.left + n.width / 2;
    const cy = n.top + n.height / 2;
    return cx > f.left && cx < f.right && cy > f.top && cy < f.bottom;
  };

  const activeItem = items.find((x) => x.key === active);

  return (
    <div
      ref={rootRef}
      className={`${grotesk.className} relative h-full w-full touch-none overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(circle at 20% 15%, #ffffff 0%, transparent 55%), radial-gradient(circle at 85% 80%, #ffffff 0%, transparent 50%), linear-gradient(160deg, #f3f4f6, #eceef1)",
        color: "#1f2226",
      }}
      onPointerMove={(e) => {
        const r = rootRef.current!.getBoundingClientRect();
        pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, on: true };
      }}
      onPointerLeave={() => (pointer.current.on = false)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full" />

      <div className="pointer-events-none absolute left-[14px] right-[14px] top-[14px] z-50 flex items-start justify-between sm:left-6 sm:right-6 sm:top-[22px]">
        <div className="pointer-events-auto">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">the board</h2>
          <p className="mt-px text-[11px] text-[#8a8f98]">memories, on a string</p>
          <button type="button" onClick={reset} className="mt-1 cursor-pointer text-[11px] text-[#8a8f98] underline-offset-2 hover:text-[#1f2226] hover:underline">
            reset board
          </button>
        </div>
      </div>

      {/* frame */}
      <div className="absolute left-1/2 top-1/2 z-10 size-[150px] -translate-x-1/2 -translate-y-1/2 sm:size-[min(17vw,245px)]">
        <div
          ref={frameRef}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            const audio = audioRef.current;
            if (!activeItem?.audioUrl || !audio) return;
            if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => {});
            else {
              audio.pause();
              setPlaying(false);
            }
          }}
          className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[18px] transition-shadow duration-[250ms]"
          style={{
            background: "linear-gradient(155deg,#ffffff,#f2f3f5)",
            boxShadow: dragOver
              ? `0 0 0 2.5px rgb(${THREAD}), 0 18px 40px rgba(${THREAD},0.25)`
              : "0 18px 40px rgba(30,30,40,0.14), 0 2px 6px rgba(30,30,40,0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
          }}
        >
          {!activeItem && (
            <p className="pointer-events-none p-3.5 text-center text-[13.5px] leading-relaxed text-[#a7abb3]">
              drop a memory here
              <br />
              see what it sounds like
            </p>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element -- user-replaceable local photo, swapped at runtime */}
          <img
            src={activeItem?.src ?? undefined}
            alt={activeItem ? activeItem.alt : ""}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[350ms] ${activeItem ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
          />
          <div
            className={`absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3.5 py-2.5 text-[13px] font-medium text-white transition-[opacity,transform] duration-300 ${activeItem ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0"}`}
            style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.55), rgba(0,0,0,0))" }}
          >
            <span className="truncate">{activeItem?.caption}</span>
            <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`w-[2.5px] rounded-[1px] bg-white ${playing ? "mb-eq-bar" : "h-[3px] opacity-40"}`} style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
            <button
              type="button"
              onClick={eject}
              tabIndex={activeItem ? 0 : -1}
              aria-label="Put the memory back"
              className="grid size-5 flex-none cursor-pointer place-items-center rounded-full bg-white/25 text-[11px] hover:bg-white/40"
            >
              ✕
            </button>
          </div>
        </div>
        <div
          role="status"
          className={`pointer-events-none absolute bottom-[-42px] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1f2226] px-3 py-[7px] text-[12px] text-white transition-[opacity,transform] duration-[250ms] ${toast ? "translate-y-1.5 opacity-100" : "opacity-0"}`}
        >
          {toast ? "no song linked yet — tap 🎵 on the photo to add one" : ""}
        </div>
      </div>

      {/* photos */}
      <ul aria-label="Memories">
        {items.map((it, i) => {
          const inFrame = it.key === active;
          return (
            <li key={it.key}>
              <div
                ref={(el) => {
                  if (el) nodeEls.current.set(it.key, el);
                  else nodeEls.current.delete(it.key);
                }}
                role="button"
                tabIndex={inFrame ? -1 : 0}
                aria-label={`${it.caption}, ${it.date}. Press Enter to put it in the frame; arrow keys move it.`}
                className={`group absolute left-0 top-0 z-[5] cursor-grab select-none rounded-[14px] bg-white p-1 outline-offset-4 [transition:opacity_.8s_cubic-bezier(.22,1,.36,1),filter_.8s_cubic-bezier(.22,1,.36,1),box-shadow_.18s_ease] [will-change:transform,opacity,filter] ${
                  loaded ? "opacity-100 blur-0" : "opacity-0 blur-[18px]"
                } ${inFrame ? "pointer-events-none !opacity-0 saturate-50" : ""} shadow-[0_10px_22px_rgba(20,20,30,0.14),0_2px_5px_rgba(20,20,30,0.08)] hover:shadow-[0_16px_30px_rgba(20,20,30,0.2),0_2px_6px_rgba(20,20,30,0.1)] data-[dragging=true]:z-[200] data-[dragging=true]:cursor-grabbing data-[dragging=true]:shadow-[0_24px_44px_rgba(20,20,30,0.28)] data-[dragging=true]:[transition:none]`}
                style={{ width: it.layout.w, height: it.layout.h, transitionDelay: loaded ? `${i * 45}ms` : undefined }}
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest("[data-tool]")) return;
                  const p = pos.current.get(it.key);
                  if (!p || inFrame) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  e.currentTarget.dataset.dragging = "true";
                  p.dragging = true;
                  p.returning = false;
                  const start = { cx: e.clientX, cy: e.clientY, sx: e.clientX - p.x, sy: e.clientY - p.y };
                  e.currentTarget.dataset.start = JSON.stringify(start);
                  e.currentTarget.dataset.moved = "";
                  paint(it);
                }}
                onPointerMove={(e) => {
                  const p = pos.current.get(it.key);
                  const s = e.currentTarget.dataset.start;
                  if (!p?.dragging || !s) return;
                  const st = JSON.parse(s);
                  if (Math.hypot(e.clientX - st.cx, e.clientY - st.cy) > 5) e.currentTarget.dataset.moved = "1";
                  p.x = e.clientX - st.sx;
                  p.y = e.clientY - st.sy;
                  paint(it);
                  setDragOver(overFrame(e.currentTarget));
                }}
                onPointerUp={(e) => {
                  const p = pos.current.get(it.key);
                  if (!p?.dragging) return;
                  p.dragging = false;
                  e.currentTarget.dataset.dragging = "false";
                  setDragOver(false);
                  const moved = e.currentTarget.dataset.moved === "1";
                  if (overFrame(e.currentTarget) || !moved) {
                    place(it);
                    tweenHome(it);
                  } else {
                    it.home = { px: ((p.x + it.layout.w / 2) / size.current.w) * 100, py: ((p.y + it.layout.h / 2) / size.current.h) * 100 };
                    paint(it);
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.target as HTMLElement) !== e.currentTarget) return;
                  const p = pos.current.get(it.key);
                  const k: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    place(it);
                  } else if (k[e.key] && p) {
                    e.preventDefault();
                    p.x += k[e.key][0];
                    p.y += k[e.key][1];
                    it.home = { px: ((p.x + it.layout.w / 2) / size.current.w) * 100, py: ((p.y + it.layout.h / 2) / size.current.h) * 100 };
                    paint(it);
                  } else if (e.key === "Delete" || e.key === "Backspace") {
                    e.preventDefault();
                    remove(it);
                  }
                }}
              >
                <div
                  data-tool
                  className="absolute -right-2.5 -top-2.5 z-10 flex -translate-y-1 gap-1 opacity-0 transition-[opacity,transform] duration-150 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
                >
                  <label className="grid size-[22px] cursor-pointer place-items-center rounded-full border-[1.5px] border-white bg-[#1f2226] text-[11px] text-white shadow-[0_3px_6px_rgba(0,0,0,0.25)] hover:bg-[rgb(224,85,156)]">
                    <span aria-hidden="true">🎵</span>
                    <span className="sr-only">Attach a song to {it.caption}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        if (it.audioUrl?.startsWith("blob:")) URL.revokeObjectURL(it.audioUrl);
                        const url = URL.createObjectURL(f);
                        setItems((xs) => xs.map((x) => (x.key === it.key ? { ...x, audioUrl: url } : x)));
                        setToast(false);
                        if (active === it.key) window.setTimeout(() => place({ ...it, audioUrl: url }), 0);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditing(it.key)}
                    aria-label={`Rename ${it.caption}`}
                    className="grid size-[22px] cursor-pointer place-items-center rounded-full border-[1.5px] border-white bg-[#1f2226] text-[11px] text-white shadow-[0_3px_6px_rgba(0,0,0,0.25)] hover:bg-[rgb(224,85,156)]"
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(it)}
                    aria-label={`Remove ${it.caption}`}
                    className="grid size-[22px] cursor-pointer place-items-center rounded-full border-[1.5px] border-white bg-[#1f2226] text-[11px] text-white shadow-[0_3px_6px_rgba(0,0,0,0.25)] hover:bg-[rgb(224,85,156)]"
                  >
                    ✕
                  </button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element -- user-replaceable local photo */}
                <img src={it.src} alt={it.alt} draggable={false} className="pointer-events-none block h-full w-full rounded-[10px] bg-[#e3e5e9] object-cover" />
                {editing === it.key ? (
                  <input
                    data-tool
                    autoFocus
                    defaultValue={it.caption}
                    aria-label="Caption"
                    maxLength={40}
                    className="absolute -bottom-6 left-1 w-[90%] rounded bg-white px-1 text-[12px] font-medium text-[#1f2226] outline-none ring-1 ring-[#e0559c]"
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur();
                    }}
                    onBlur={(e) => {
                      const caption = e.target.value.trim() || "untitled";
                      setItems((xs) => xs.map((x) => (x.key === it.key ? { ...x, caption } : x)));
                      setEditing(null);
                    }}
                  />
                ) : (
                  <p className="absolute -bottom-5 left-1.5 max-w-[90%] truncate px-0.5 text-[12px] font-medium leading-[1.1] text-[#8a8f98]">{it.caption}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
      <audio ref={audioRef} onEnded={() => setPlaying(false)} className="hidden" />
    </div>
  );
}
