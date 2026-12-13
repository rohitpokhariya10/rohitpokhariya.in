"use client";
import { useEffect, useRef, useState } from "react";
import type MatterNS from "matter-js";
import { RotateCcw } from "lucide-react";
import { NeonChar, neonFont, useNeonFlicker } from "@/components/interactive/neon";
import { prefersReducedMotion } from "@/lib/motion";

const TEXT = "404";

/* Physics (reference values). */
const GRAVITY_Y = 0.55;
const DIGIT = { restitution: 0.78, friction: 0.45, frictionAir: 0.018, density: 0.0012, chamfer: { radius: 18 } };
const WALL = { isStatic: true, restitution: 0.72, friction: 0.65 };
const MOUSE = { stiffness: 0.22, damping: 0.12 };
const WALL_T = 30;

/* Decorative hanging wires along the top edge: anchor (fraction of width), length, segments, sag. */
const WIRES = [
  { at: 0.06, len: 105, seg: 13, sag: 20 },
  { at: 0.2, len: 68, seg: 9, sag: 15 },
  { at: 0.8, len: 75, seg: 10, sag: 17 },
  { at: 0.94, len: 112, seg: 14, sag: 25 },
];

interface WirePt {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

const fg = () => getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#18181b";

function fitCanvas(canvas: HTMLCanvasElement) {
  const r = canvas.parentElement!.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = r.width * dpr;
  canvas.height = r.height * dpr;
  canvas.style.width = `${r.width}px`;
  canvas.style.height = `${r.height}px`;
  canvas.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: r.width, h: r.height };
}

/**
 * A transparent sign hung on two wires. The three neon digits are Matter.js
 * bodies you can throw around; the sign swings like a pendulum and leans away
 * from the pointer.
 */
export function NotFoundSign({ label = "Page not found" }: { label?: string }) {
  const neon = useNeonFlicker(TEXT);
  const signRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const digitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wireCanvas = useRef<HTMLCanvasElement>(null);
  const hangCanvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<{ reset: () => void; push: (i: number, x: number, y: number) => void } | null>(null);
  const [ticks] = useState(() => [1, 2, 3, 4, 5, 6].map((i) => 0.2 + ((i * 37) % 10) / 20));
  const [focused, setFocused] = useState(0);

  /* ---------------------------------------------------------- physics digits */
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let disposed = false;
    let cleanup = () => {};
    import("matter-js").then((mod) => {
      if (disposed) return;
      const Matter = ((mod as unknown as { default?: typeof MatterNS }).default ?? mod) as typeof MatterNS;
      const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Runner } = Matter;
      const engine = Engine.create();
      engine.gravity.y = GRAVITY_Y;
      engine.gravity.x = 0;
      const w = area.clientWidth;
      const h = area.clientHeight;
      const floor = Bodies.rectangle(w / 2, h + WALL_T / 2 - 2, w, WALL_T, WALL);
      const ceiling = Bodies.rectangle(w / 2, -WALL_T / 2 + 2, w, WALL_T, WALL);
      const left = Bodies.rectangle(-WALL_T / 2 + 2, h / 2, WALL_T, h, WALL);
      const right = Bodies.rectangle(w + WALL_T / 2 - 2, h / 2, WALL_T, h, WALL);
      const bw = Math.min(170, w * 0.19);
      const bh = Math.min(175, h * 0.58);
      const start = () => [
        { x: w * 0.3, y: h * 0.38, a: -0.035 },
        { x: w * 0.5, y: h * 0.38 - 15, a: 0.025 },
        { x: w * 0.7, y: h * 0.38 + 8, a: 0.045 },
      ];
      const digits = start().map((s) => {
        const b = Bodies.rectangle(s.x, s.y, bw, bh, DIGIT);
        Body.setAngle(b, s.a);
        return b;
      });
      Composite.add(engine.world, [floor, ceiling, left, right, ...digits]);

      const mouse = Mouse.create(area);
      // let the page scroll over the sign
      const m = mouse as unknown as { mousewheel: EventListener; element: HTMLElement };
      m.element.removeEventListener("wheel", m.mousewheel);
      m.element.removeEventListener("mousewheel", m.mousewheel);
      m.element.removeEventListener("DOMMouseScroll", m.mousewheel);
      const drag = MouseConstraint.create(engine, { mouse, constraint: { ...MOUSE, render: { visible: false } } as MatterNS.IConstraintDefinition });
      Composite.add(engine.world, drag);
      area.style.touchAction = "none";

      const paint = () =>
        digits.forEach((b, i) => {
          const el = digitRefs.current[i];
          if (el) el.style.transform = `translate3d(${b.position.x - bw / 2}px, ${b.position.y - bh / 2}px, 0) rotate(${b.angle}rad)`;
        });

      const still = prefersReducedMotion();
      const runner = Runner.create();
      let raf = 0;
      if (still) paint();
      else {
        Runner.run(runner, engine);
        const loop = () => {
          paint();
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      }

      world.current = {
        reset: () => {
          start().forEach((s, i) => {
            Body.setPosition(digits[i], { x: s.x, y: s.y });
            Body.setAngle(digits[i], s.a);
            Body.setVelocity(digits[i], { x: 0, y: 0 });
            Body.setAngularVelocity(digits[i], 0);
          });
          paint();
        },
        push: (i, x, y) => {
          const b = digits[i];
          Body.setVelocity(b, { x: b.velocity.x + x, y: b.velocity.y + y });
          Body.setAngularVelocity(b, b.angularVelocity + x * 0.01);
          if (still) {
            Body.setPosition(b, { x: Math.min(w - bw / 2, Math.max(bw / 2, b.position.x + x * 4)), y: Math.min(h - bh / 2, Math.max(bh / 2, b.position.y + y * 4)) });
            paint();
          }
        },
      };

      const onResize = () => {
        const nw = area.clientWidth;
        const nh = area.clientHeight;
        Body.setPosition(floor, { x: nw / 2, y: nh + WALL_T / 2 - 2 });
        Body.setPosition(ceiling, { x: nw / 2, y: -WALL_T / 2 + 2 });
        Body.setPosition(left, { x: -WALL_T / 2 + 2, y: nh / 2 });
        Body.setPosition(right, { x: nw + WALL_T / 2 - 2, y: nh / 2 });
      };
      window.addEventListener("resize", onResize);
      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
        Runner.stop(runner);
        Mouse.clearSourceEvents(mouse);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
        world.current = null;
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  /* ------------------------------------------------------ decorative wires */
  useEffect(() => {
    const canvas = wireCanvas.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const still = prefersReducedMotion();
    let size = { w: 0, h: 0 };
    let wires: WirePt[][] = [];
    let px = -9999;
    let py = -9999;
    let raf = 0;
    const build = () => {
      size = fitCanvas(canvas);
      wires = WIRES.map((c) =>
        Array.from({ length: c.seg }, (_, i) => {
          const k = i / (c.seg - 1);
          const x = size.w * c.at + Math.sin(k * Math.PI) * c.sag;
          const y = c.len * k;
          return { x, y, ox: x, oy: y };
        }),
      );
    };
    const step = () => {
      wires.forEach((wire, wi) => {
        const c = WIRES[wi];
        for (let i = 1; i < wire.length; i++) {
          const p = wire[i];
          const vx = (p.x - p.ox) * 0.985;
          const vy = (p.y - p.oy) * 0.985;
          p.ox = p.x;
          p.oy = p.y;
          p.x += vx;
          p.y += vy + 0.075;
          const dx = p.x - px;
          const dy = p.y - py;
          const d = Math.hypot(dx, dy);
          if (d > 0.001 && d < 60) {
            const f = (1 - d / 60) ** 2 * 0.5;
            p.x += (dx / d) * f;
            p.y += (dy / d) * f;
          }
        }
        const seg = c.len / (c.seg - 1);
        for (let it = 0; it < 5; it++) {
          wire[0].x = size.w * c.at;
          wire[0].y = 0;
          for (let i = 0; i < wire.length - 1; i++) {
            const a = wire[i];
            const b = wire[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            if (d < 0.001) continue;
            const diff = (seg - d) / d;
            if (i === 0) {
              b.x += dx * diff;
              b.y += dy * diff;
            } else {
              a.x -= dx * diff * 0.5;
              a.y -= dy * diff * 0.5;
              b.x += dx * diff * 0.5;
              b.y += dy * diff * 0.5;
            }
          }
        }
      });
    };
    const draw = () => {
      ctx.clearRect(0, 0, size.w, size.h);
      const color = fg();
      wires.forEach((wire, i) => {
        ctx.beginPath();
        ctx.moveTo(wire[0].x, wire[0].y);
        for (let k = 1; k < wire.length - 1; k++) ctx.quadraticCurveTo(wire[k].x, wire[k].y, (wire[k].x + wire[k + 1].x) / 2, (wire[k].y + wire[k + 1].y) / 2);
        ctx.lineTo(wire[wire.length - 1].x, wire[wire.length - 1].y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = i % 2 === 0 ? 0.22 : 0.15;
        ctx.lineWidth = i % 2 === 0 ? 1.1 : 0.65;
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(255,255,255,0.16)";
        ctx.shadowBlur = 3;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    };
    const loop = () => {
      step();
      draw();
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
    };
    const leave = () => (px = py = -9999);
    build();
    if (still) {
      for (let i = 0; i < 200; i++) step();
      draw();
    } else raf = requestAnimationFrame(loop);
    const onResize = () => {
      build();
      if (still) {
        for (let i = 0; i < 200; i++) step();
        draw();
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    const themeObs = new MutationObserver(() => still && draw());
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      themeObs.disconnect();
    };
  }, []);

  /* ------------------------------------- pendulum swing + suspension wires */
  useEffect(() => {
    const canvas = hangCanvas.current;
    const sign = signRef.current;
    if (!canvas || !sign) return;
    const ctx = canvas.getContext("2d")!;
    const still = prefersReducedMotion();
    let size = fitCanvas(canvas);
    let px = -9999;
    let py = -9999;
    let raf = 0;
    const swing = { angle: 0, v: 0, last: performance.now() };
    let impulseAt = performance.now() + 1800 + Math.random() * 3000;

    const wire = (sx: number, sy: number, ex: number, ey: number, side: number, color: string) => {
      const d = Math.hypot(ex - sx, ey - sy);
      const sag = Math.min(42, d * 0.16);
      ctx.shadowColor = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + (ex - sx) * 0.5 + side * 8, sy + (ey - sy) * 0.5 + sag, ex, ey);
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";
      ctx.shadowBlur = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx + side * 2, sy);
      ctx.quadraticCurveTo(sx + (ex - sx) * 0.5 - side * 4, sy + (ey - sy) * 0.5 + sag + 2, ex + side * 1.5, ey);
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 0.55;
      ctx.shadowBlur = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.35;
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const frame = (time: number) => {
      const dt = Math.min((time - swing.last) / 16.6667, 2);
      swing.last = time;
      if (!still) {
        swing.v += -Math.sin(swing.angle) * 0.0012 * dt;
        swing.v *= Math.pow(0.975, dt);
        const sr = sign.getBoundingClientRect();
        const cr = canvas.getBoundingClientRect();
        const cx = sr.left + sr.width / 2 - cr.left;
        const cy = sr.top + sr.height / 2 - cr.top;
        const pd = Math.hypot(px - cx, py - cy);
        if (pd < 280) swing.v += (px < cx ? 1 : -1) * (1 - pd / 280) * 0.00035 * dt;
        if (time > impulseAt) {
          swing.v += (Math.random() - 0.5) * 0.0005;
          impulseAt = time + 2500 + Math.random() * 4500;
        }
        swing.v = Math.max(-0.008, Math.min(0.008, swing.v));
        swing.angle += swing.v * dt;
        sign.style.transform = `rotate(${swing.angle}rad)`;
      }
      ctx.clearRect(0, 0, size.w, size.h);
      const sr = sign.getBoundingClientRect();
      const cr = canvas.getBoundingClientRect();
      const sw = sign.offsetWidth;
      const sh = sign.offsetHeight;
      const cos = Math.cos(swing.angle);
      const sin = Math.sin(swing.angle);
      const cx = sr.left - cr.left + sr.width / 2;
      const cy = sr.top - cr.top + sr.height / 2;
      const pivX = cx + (sh / 2) * sin;
      const pivY = cy - (sh / 2) * cos;
      const lx = pivX - (sw / 2) * cos;
      const ly = pivY - (sw / 2) * sin;
      const rx = pivX + (sw / 2) * cos;
      const ry = pivY + (sw / 2) * sin;
      const anchorY = Math.max(18, Math.min(ly, ry) - 125);
      const color = fg();
      const la = size.w * 0.27;
      const ra = size.w * 0.73;
      wire(la, anchorY, lx, ly, -1, color);
      wire(ra, anchorY, rx, ry, 1, color);
      for (const x of [la, ra]) {
        ctx.beginPath();
        ctx.arc(x, anchorY, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.35;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, anchorY, 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.08;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
    };
    const leave = () => (px = py = -9999);
    const onResize = () => {
      size = fitCanvas(canvas);
      if (still) frame(performance.now());
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    const themeObs = new MutationObserver(() => still && frame(performance.now()));
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      themeObs.disconnect();
      sign.style.transform = "";
    };
  }, []);

  return (
    <section className="relative flex min-h-[calc(100vh-80px)] w-full items-center justify-center overflow-hidden px-5 py-24 sm:px-8 lg:px-12" data-cursor="drag the numbers">
      <canvas ref={hangCanvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] h-full w-full" />
      <canvas ref={wireCanvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[980px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-[30px] bg-[var(--neon-color)] opacity-[0.018] blur-[70px]" />

      <div ref={signRef} className="relative z-10 w-full max-w-[1080px]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-[28px] left-[9%] h-[30px] w-px bg-fg/[0.18]" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-[45px] right-[12%] h-[47px] w-px bg-fg/[0.14]" />
        <div className="relative rounded-[10px] border border-fg/[0.14] bg-bg p-[10px] shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_0_70px_rgba(255,255,255,0.025),inset_0_0_60px_rgba(255,255,255,0.025)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-[6px] border border-fg/[0.06]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-[11px] rounded-[4px] border border-dashed border-fg/[0.055]" />
          {["left-[15px] top-[15px]", "right-[15px] top-[15px]", "bottom-[15px] left-[15px]", "bottom-[15px] right-[15px]"].map((p) => (
            <span key={p} aria-hidden="true" className={`absolute ${p} z-30 size-[5px] rounded-full bg-fg/20 shadow-[0_0_5px_var(--neon-glow)]`} />
          ))}
          {/* decorative stencil (fg/30 like the reference); drawn as generated content so it stays out of the text layer */}
          <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[22px] z-30 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.48em] text-fg/30 before:content-['SYSTEM_ERROR']" />

          <div
            ref={areaRef}
            role="application"
            aria-roledescription="physics sign"
            aria-label={`${label}. The digits 4, 0 and 4 can be dragged and thrown. With the keyboard, Tab to a digit and push it with the arrow keys.`}
            className="relative h-[470px] w-full select-none overflow-hidden rounded-[4px] [-webkit-touch-callout:none]"
          >
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[700px] max-w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--neon-color)] opacity-[0.012] blur-[80px]" />
            {TEXT.split("").map((ch, i) => (
              <div
                key={i}
                ref={(el) => {
                  digitRefs.current[i] = el;
                }}
                className="pointer-events-none absolute left-0 top-0 z-20 flex h-[175px] w-[170px] items-center justify-center will-change-transform"
              >
                <NeonChar ch={ch} state={neon[i]} className={`${neonFont.className} text-[400px] leading-[400px] tracking-[-0.12em]`} />
                <button
                  type="button"
                  aria-label={`Digit ${ch}, number ${i + 1} of 3. Arrow keys push it.`}
                  onFocus={() => setFocused(i)}
                  onKeyDown={(e) => {
                    const k: Record<string, [number, number]> = { ArrowLeft: [-9, -2], ArrowRight: [9, -2], ArrowUp: [0, -12], ArrowDown: [0, 6] };
                    if (k[e.key]) {
                      e.preventDefault();
                      world.current?.push(i, ...k[e.key]);
                    }
                  }}
                  className={`pointer-events-none absolute inset-2 rounded-xl outline-none ${focused === i ? "focus-visible:ring-2 focus-visible:ring-[var(--neon-color)]" : ""}`}
                />
              </div>
            ))}
            <div aria-hidden="true" className="pointer-events-none absolute right-[22px] top-[28px] flex gap-[3px] opacity-30">
              {ticks.map((o, i) => (
                <span key={i} className="h-[3px] w-[7px] bg-[var(--neon-color)]" style={{ opacity: o }} />
              ))}
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[42px] left-[15%] h-[48px] w-px rotate-[8deg] bg-fg/[0.13]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[30px] right-[20%] h-[36px] w-px -rotate-[7deg] bg-fg/[0.12]" />
      </div>

      <button
        type="button"
        onClick={() => world.current?.reset()}
        className="absolute bottom-4 right-4 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg/70 px-3 py-1.5 font-mono text-[11px] text-muted opacity-60 backdrop-blur transition-opacity hover:text-fg hover:opacity-100 focus-visible:opacity-100"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
      </button>
    </section>
  );
}
