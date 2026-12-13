import { LabBackLink } from "@/components/experiments/LabBackLink";
import { SiteEffects } from "@/components/interactive/SiteEffects";

/** Standalone layout for full-screen experiments (no portfolio shell, like the reference). */
export default function LabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <a href="#main" className="fixed left-3 top-3 z-[300] -translate-y-24 rounded-md bg-fg px-3 py-2 text-[13px] font-semibold text-bg transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <LabBackLink />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteEffects />
    </div>
  );
}
