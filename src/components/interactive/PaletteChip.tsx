"use client";
import { Search } from "lucide-react";
import { openCommandMenu } from "./commandEvents";

export function PaletteChip() {
  return (
    <button
      type="button"
      onClick={(e) => openCommandMenu(e.currentTarget)}
      aria-keyshortcuts="Meta+K Control+K"
      data-cursor="open command menu"
      className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-chip px-3 py-1.5 font-mono text-[11px] text-muted shadow-sm transition-colors hover:border-soft hover:text-fg"
    >
      <Search size={14} aria-hidden="true" />
      <span className="sr-only">Open command menu</span>
      <span>⌘K</span>
    </button>
  );
}
