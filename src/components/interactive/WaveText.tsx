"use client";
import { useState } from "react";
import { play } from "@/lib/sound";
import { prefersReducedMotion } from "@/lib/motion";

const MAX_LIFT = 10;
const SPREAD = 3;

/**
 * Plain text until a mouse first hovers it; then letters lift in a wave.
 * The full sentence stays available to assistive tech at all times.
 */
export function WaveText({ text }: { text: string }) {
  const [split, setSplit] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  if (!split) {
    return (
      <p
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !prefersReducedMotion()) setSplit(true);
        }}
      >
        {text}
      </p>
    );
  }

  const words = text.split(" ");
  const starts = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length + 1, 0));
  return (
    <p onPointerLeave={() => setActive(null)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => {
          const start = starts[w];
          return (
            <span key={w}>
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch, c) => {
                  const idx = start + c;
                  let lift = 0;
                  if (active !== null) {
                    const d = idx - active;
                    lift = MAX_LIFT * Math.exp(-(d * d) / (2 * SPREAD * SPREAD));
                    if (lift < 0.4) lift = 0;
                  }
                  return (
                    <span
                      key={c}
                      className="inline-block"
                      onPointerEnter={() => {
                        setActive(idx);
                        play("pop", 0.6, idx);
                      }}
                    >
                      <span
                        className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.34,1.8,0.64,1)]"
                        style={{ transform: lift ? `translateY(${-lift}px)` : undefined }}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>{" "}
            </span>
          );
        })}
      </span>
    </p>
  );
}
