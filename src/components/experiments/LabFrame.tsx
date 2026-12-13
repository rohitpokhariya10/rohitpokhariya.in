import type { ReactNode } from "react";

/** Shared title strip for an experiment page. */
export function LabFrame({ title, hint, children, dark = false }: { title: string; hint: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className={`relative min-h-screen ${dark ? "bg-[#0e0e0e] text-white" : ""}`}>
      <header className="pointer-events-none relative z-10 px-4 pt-14 text-center sm:pt-6">
        <h1 className="text-[15px] font-semibold">{title}</h1>
        <p className={`mx-auto mt-1 max-w-md text-[12px] ${dark ? "text-white/60" : "text-muted"}`}>{hint}</p>
      </header>
      {children}
    </div>
  );
}
