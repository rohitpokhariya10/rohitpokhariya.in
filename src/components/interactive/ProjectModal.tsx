"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useFocusTrap } from "./useFocusTrap";

/** Dialog shell for the intercepted /projects/[slug] route. Back (or Esc) closes it. */
export function ProjectModal({ children, crumb }: { children: ReactNode; crumb: string[] }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const close = useCallback(() => router.back(), [router]);
  useFocusTrap(ref, true, close);

  useEffect(() => {
    opener.current = document.activeElement;
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const el = opener.current;
    return () => {
      if (el instanceof HTMLElement && document.contains(el)) el.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6">
      <div className="fade-in fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={close} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="dialog-in relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-line bg-bg shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4 sm:px-7">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {crumb.map((c, i) => (
              <span key={c} className="flex items-center gap-2">
                {i > 0 && <span className="text-soft" aria-hidden="true">/</span>}
                <span className={i === crumb.length - 1 ? "text-fg" : ""}>{c}</span>
              </span>
            ))}
          </p>
          <button
            type="button"
            data-autofocus
            onClick={close}
            aria-label="Close project details"
            className="flex size-8 cursor-pointer items-center justify-center rounded-md border border-line text-muted transition-colors hover:bg-hover hover:text-fg"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
}
