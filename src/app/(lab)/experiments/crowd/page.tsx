import type { Metadata } from "next";
import { Crowd } from "@/components/experiments/Crowd";

export const metadata: Metadata = {
  title: "The Crowd experiment",
  description: "Hundreds of tiny walkers form a smile, an angry or sad face, or any word you type. Drive the little red car through them to scatter the crowd.",
  alternates: { canonical: "/experiments/crowd" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <div className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden bg-white">
      <Crowd />
    </div>
  );
}
