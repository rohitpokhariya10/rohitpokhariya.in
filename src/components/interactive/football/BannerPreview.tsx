"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Pitch } from "./Pitch";

const MatchDialog = dynamic(() => import("./MatchDialog").then((m) => m.MatchDialog), { ssr: false });

/** Idle bot-vs-bot preview over the static poster; "Play me" opens the playable match. */
export function BannerPreview() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // start the live preview once the browser is idle, so it never competes with first paint
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 2500 });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <div
        className="group absolute inset-0 cursor-pointer"
        data-cursor="click to play"
        onClick={() => setOpen(true)}
        aria-hidden="true"
      >
        {ready && !open && <Pitch demo label="Pixel football preview: GUEST against ROHIT" />}
      </div>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="absolute bottom-2 right-2 z-10 flex cursor-pointer items-center gap-2 border border-white/30 bg-black/70 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
      >
        Play me
      </button>
      {open && (
        <MatchDialog
          onClose={() => {
            setOpen(false);
            requestAnimationFrame(() => triggerRef.current?.focus());
          }}
        />
      )}
    </>
  );
}
