"use client";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-fg px-4 py-2 text-[13px] font-semibold text-bg transition-transform hover:-translate-y-0.5"
    >
      <Printer className="size-3.5" aria-hidden="true" /> Print / Save PDF
    </button>
  );
}
