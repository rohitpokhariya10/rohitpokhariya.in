import type { Metadata } from "next";
import { MemoryBoard } from "@/components/experiments/MemoryBoard";

export const metadata: Metadata = {
  title: "Memory Box experiment",
  description: "Rohit’s milestones hanging on a string. Drag a photo into the frame to see it, rename it or attach a song.",
  alternates: { canonical: "/experiments/memory-box" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <div className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden bg-bg">
      <h1 className="sr-only">Memory Box experiment</h1>
      <MemoryBoard />
    </div>
  );
}
