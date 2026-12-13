"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Way back to the experiments list; moves to the bottom corner where a demo uses the top-left. */
export function LabBackLink() {
  const low = usePathname() === "/experiments/memory-box";
  return (
    <Link
      href="/experiments"
      className={`fixed left-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/80 px-3 py-1.5 font-mono text-[11px] text-muted backdrop-blur hover:text-fg ${low ? "bottom-3" : "top-3"}`}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" /> Experiments
    </Link>
  );
}
