"use client";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Rotates role titles in a fixed-height line. The first title is server-rendered. */
export function TitleRotator({ titles }: { titles: readonly string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion() || titles.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % titles.length), 3200);
    return () => clearInterval(t);
  }, [titles.length]);
  return (
    <span className="relative mt-1 block h-5 overflow-hidden">
      <span key={i} className={`block font-mono text-[13px] leading-5 text-muted ${i ? "role-in" : ""}`}>
        {titles[i]}
      </span>
    </span>
  );
}
