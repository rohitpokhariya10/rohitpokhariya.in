"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { MemoryBoard } from "@/components/experiments/MemoryBoard";
import { useFocusTrap } from "./useFocusTrap";

/** Bottom sheet that holds the memory board (opened from the hero folder). */
export function MemorySheet({ leaving, onClose }: { leaving: boolean; onClose: () => void }) {
  const boardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(boardRef, true, onClose);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const body = document.body.style;
    const prev = body.overscrollBehavior;
    body.overscrollBehavior = "none";
    return () => {
      body.overscrollBehavior = prev;
    };
  }, []);

  return createPortal(
    <div className={leaving ? "ms-leaving" : ""}>
      <div className="ms-backdrop fixed inset-0 z-[998] bg-black/45 backdrop-blur-[6px]" onClick={onClose} aria-hidden="true" />
      <div className="ms-container pointer-events-none fixed inset-x-0 bottom-0 z-[999] flex h-[94vh] items-end justify-center px-3 pb-3 sm:px-5 sm:pb-5">
        <div
          ref={boardRef}
          role="dialog"
          aria-modal="true"
          aria-label="Memory board"
          data-memory-board-modal
          className="ms-board pointer-events-auto relative h-full w-full max-w-[1600px] overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-[0_25px_100px_rgba(0,0,0,0.35)]"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close memory board"
            className="ms-close absolute right-4 top-4 z-[60] flex size-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/90 text-black/60 shadow-md backdrop-blur transition hover:bg-white hover:text-black"
          >
            <X className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
          <MemoryBoard />
        </div>
      </div>
    </div>,
    document.body,
  );
}
