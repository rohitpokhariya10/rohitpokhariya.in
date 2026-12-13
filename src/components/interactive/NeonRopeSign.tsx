"use client";
import { useEffect, useRef } from "react";
import { NeonChar, neonFont, useNeonFlicker } from "./neon";
import { prefersReducedMotion } from "@/lib/motion";

/** Neon text hung from the bottom of the hero on a Verlet rope that shies away from the pointer. */
const TEXT = "SAY HI";
const CARD_W = 205;
const CARD_H = 70;
const ROPE = 190;
const POINTS = 22;
const SEG = ROPE / (POINTS - 1);
const GRAVITY = 0.22;
const DAMPING = 0.985;
const RADIUS = 170;

interface P {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export function NeonRopeSign() {
  const neon = useNeonFlicker(TEXT, { firstMs: 1000, minGap: 180, spread: 650 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;
    const ctx = canvas.getContext("2d")!;
    const still = prefersReducedMotion();
    let w = 0;
    let heroH = 0;
    let ax = 0;
    let ay = 0;
    let px = -9999;
    let py = -9999;
    let raf = 0;
    let rope: P[] = [];
    const color = () => getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#18181b";
    const resize = () => {
      const parent = canvas.parentElement!;
      w = parent.clientWidth || window.innerWidth;
      heroH = parent.clientHeight || window.innerHeight;
      const h = heroH + ROPE + CARD_H + 100;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ax = Math.max(105, window.innerWidth / 2 - 770);
      ay = heroH;
      if (rope.length) {
        rope[0].x = ax;
        rope[0].y = ay;
      }
    };
    const build = () => {
      rope = Array.from({ length: POINTS }, (_, i) => ({ x: ax, y: ay + i * SEG, ox: ax, oy: ay + i * SEG }));
    };
    const physics = () => {
      for (let i = 1; i < rope.length; i++) {
        const p = rope[i];
        const vx = (p.x - p.ox) * DAMPING;
        const vy = (p.y - p.oy) * DAMPING;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }
      const r = canvas.getBoundingClientRect();
      for (let i = 1; i < rope.length; i++) {
        const p = rope[i];
        const dx = p.x + r.left - px;
        const dy = p.y + r.top - py;
        const d = Math.hypot(dx, dy);
        if (d > 0.001 && d < RADIUS) {
          const f = (1 - d / RADIUS) ** 2;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
      }
      for (let it = 0; it < 5; it++) {
        rope[0].x = ax;
        rope[0].y = ay;
        for (let i = 0; i < rope.length - 1; i++) {
          const a = rope[i];
          const b = rope[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (!d) continue;
          const diff = (SEG - d) / d;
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
    };
    const path = (offset: number) => {
      ctx.beginPath();
      ctx.moveTo(rope[0].x + offset, rope[0].y);
      for (let i = 1; i < rope.length - 1; i++) ctx.quadraticCurveTo(rope[i].x + offset, rope[i].y, (rope[i].x + rope[i + 1].x) / 2 + offset, (rope[i].y + rope[i + 1].y) / 2);
      const last = rope[rope.length - 1];
      ctx.lineTo(last.x + offset, last.y);
    };
    const draw = () => {
      const c = color();
      ctx.clearRect(0, 0, w, heroH + ROPE + CARD_H + 100);
      path(0);
      ctx.strokeStyle = c;
      ctx.globalAlpha = 0.23;
      ctx.lineWidth = 1.35;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(255,255,255,0.22)";
      ctx.shadowBlur = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      path(1.5);
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.globalAlpha = 1;
      const bottom = rope[rope.length - 1];
      const prev = rope[rope.length - 3];
      const ang = Math.atan2(bottom.y - prev.y, bottom.x - prev.x) - Math.PI / 2;
      const rot = Math.max(-0.045, Math.min(0.045, ang * 0.04));
      card.style.transform = `translate3d(${bottom.x - CARD_W / 2}px, ${bottom.y - 14}px, 0) rotate(${rot}rad)`;
    };
    const loop = () => {
      physics();
      draw();
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    const leave = () => (px = py = -9999);
    resize();
    build();
    if (still) {
      for (let i = 0; i < 300; i++) physics();
      draw();
    } else raf = requestAnimationFrame(loop);
    const onResize = () => {
      resize();
      if (still) draw();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) raf = requestAnimationFrame(loop);
    });
    io.observe(card);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 left-20 z-20 hidden overflow-visible xl:block">
      <canvas ref={canvasRef} className="pointer-events-none absolute left-0 top-0 w-full overflow-visible" />
      <div ref={cardRef} className="absolute left-0 top-0 h-[70px] w-[205px] will-change-transform">
        <div className="relative flex h-full w-full items-center justify-center">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[35px] w-[145px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.018] blur-[18px]" />
          <div className="relative z-10 flex items-center justify-center whitespace-nowrap">
            {TEXT.split("").map((ch, i) =>
              ch === " " ? (
                <span key={i} className="inline-block w-3" />
              ) : (
                <NeonChar key={i} ch={ch} state={neon[i]} className={`${neonFont.className} text-[39px] leading-none tracking-[-0.06em]`} />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
