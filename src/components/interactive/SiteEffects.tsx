"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { initSound } from "@/lib/sound";
import { prefersReducedMotion } from "@/lib/motion";
import { stepSpring } from "@/lib/spring";

/** Reveal-on-scroll for any [data-reveal] element. Text is always in the HTML. */
function useReveal(pathname: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"));
    if (!els.length) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    // safety: never leave content hidden
    const t = window.setTimeout(() => els.forEach((el) => el.classList.add("is-visible")), 6000);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [pathname]);
}

/** Small "YOU" label that trails a fine pointer (spring 500/35, mass .4) and shows contextual hints. */
function CursorGuide() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("YOU");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;
    const cfg = { stiffness: 500, damping: 35, mass: 0.4 };
    const sx = { x: -100, v: 0 };
    const sy = { x: -100, v: 0 };
    let tx = -100;
    let ty = -100;
    let raf = 0;
    let last = 0;
    const paint = () => (el.style.transform = `translate3d(${sx.x}px, ${sy.x}px, 0)`);
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const a = stepSpring(sx, tx, cfg, dt);
      const b = stepSpring(sy, ty, cfg, dt);
      paint();
      raf = a && b ? 0 : requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX + 14;
      ty = e.clientY + 18;
      const first = el.style.opacity !== "1";
      el.style.opacity = "1";
      const hit = document.elementFromPoint(e.clientX, e.clientY) as Element | null;
      setLabel(hit?.closest("[data-cursor]")?.getAttribute("data-cursor") ?? "YOU");
      if (first || prefersReducedMotion()) {
        sx.x = tx;
        sy.x = ty;
        sx.v = sy.v = 0;
        paint();
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[999999] opacity-0 transition-opacity duration-150">
      <div
        key={label}
        className="cursor-guide-label whitespace-nowrap rounded-[2px_10px_10px_10px] bg-fg px-2.5 py-1.5 font-mono text-[13px] font-semibold leading-tight tracking-tighter text-bg shadow-[0_4px_15px_rgba(0,0,0,0.15)]"
      >
        {label}
      </div>
    </div>
  );
}

export function SiteEffects() {
  const pathname = usePathname();
  useEffect(() => {
    initSound();
  }, []);
  useReveal(pathname);
  return <CursorGuide />;
}
