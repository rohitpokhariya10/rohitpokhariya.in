"use client";
import { Moon, Sun } from "lucide-react";
import { switchTheme } from "./theme";
import { useTheme } from "./useTheme";

export function ThemeSwitch({ size = "sm" }: { size?: "sm" | "md" }) {
  const theme = useTheme();
  const dark = theme === "dark";
  const box = size === "sm" ? "size-7" : "size-8";
  const icon = size === "sm" ? "size-3.5" : "size-4";
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        switchTheme(dark ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={`grid ${box} cursor-pointer place-items-center rounded-full border border-line text-muted transition-all duration-300 hover:rotate-45 hover:text-fg`}
    >
      {dark ? <Sun className={icon} aria-hidden="true" /> : <Moon className={icon} aria-hidden="true" />}
    </button>
  );
}
