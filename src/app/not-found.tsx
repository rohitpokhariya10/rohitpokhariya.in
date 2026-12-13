import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NotFoundSign } from "@/components/experiments/NotFoundSign";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main" className="relative min-h-screen overflow-hidden bg-bg text-fg">
      <h1 className="sr-only">Page not found</h1>
      <NotFoundSign label="This page does not exist" />
      <nav aria-label="Not found" className="absolute inset-x-0 bottom-6 z-30 flex flex-wrap justify-center gap-2 px-4">
        <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 font-mono text-[11px] font-semibold text-bg">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to home
        </Link>
        <Link href="/projects" className="rounded-full border border-line bg-bg/70 px-4 py-2 font-mono text-[11px] text-fg backdrop-blur hover:bg-hover">
          See projects
        </Link>
      </nav>
    </main>
  );
}
