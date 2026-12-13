import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SectionRail } from "@/components/layout/SectionRail";
import { CommandMenuHost } from "@/components/interactive/CommandMenuHost";
import { SiteEffects } from "@/components/interactive/SiteEffects";
import { BlueprintIntro } from "@/components/interactive/BlueprintIntro";

export default function SiteLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <a
        href="#main"
        className="fixed left-3 top-3 z-[300] -translate-y-24 rounded-md bg-fg px-3 py-2 text-[13px] font-semibold text-bg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <SectionRail />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        {children}
      </main>
      <Footer />
      {modal}
      <CommandMenuHost />
      <SiteEffects />
      <BlueprintIntro />
      <div className="bottom-blur" aria-hidden="true" />
    </div>
  );
}
