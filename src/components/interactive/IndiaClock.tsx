"use client";
import { useEffect, useState } from "react";
import { formatClock } from "@/lib/dates";

export function IndiaClock({ location }: { location: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(formatClock(new Date(), "Asia/Kolkata"));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
      {location} · <time suppressHydrationWarning>{time ?? "--:--:--"}</time> IST
    </span>
  );
}
