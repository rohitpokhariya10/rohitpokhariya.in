"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { play } from "@/lib/sound";

const SLOTS = [
  { code: "A1", skill: "React.js", color: "#61dafb" },
  { code: "A2", skill: "Next.js", color: "#e4e4e7" },
  { code: "A3", skill: "TypeScript", color: "#3178c6" },
  { code: "B1", skill: "Node.js", color: "#5fa04e" },
  { code: "B2", skill: "Express.js", color: "#a1a1aa" },
  { code: "B3", skill: "Socket.IO", color: "#f4f4f5" },
  { code: "C1", skill: "MongoDB", color: "#47a248" },
  { code: "C2", skill: "PostgreSQL", color: "#4169e1" },
  { code: "C3", skill: "Redis", color: "#ff4438" },
  { code: "D1", skill: "Docker", color: "#2496ed" },
  { code: "D2", skill: "AWS", color: "#f59e0b" },
  { code: "D3", skill: "GitHub Actions", color: "#2088ff" },
] as const;

type Slot = (typeof SLOTS)[number];

/** Black or white text, whichever contrasts more with the tile colour. */
function inkFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // compare against the actual dark ink (#111, luminance ≈ 0.0056), not pure black
  return (L + 0.05) / (0.0056 + 0.05) >= 1.05 / (L + 0.05) ? "#111111" : "#ffffff";
}

export function VendingMachine() {
  const [coin, setCoin] = useState(false);
  const [entry, setEntry] = useState("");
  const [dropping, setDropping] = useState<Slot | null>(null);
  const [tray, setTray] = useState<Slot | null>(null);
  const [collected, setCollected] = useState<Slot[]>([]);
  const [message, setMessage] = useState("Insert a coin to begin.");

  const vend = (slot: Slot) => {
    if (!coin) {
      setMessage("Insert a coin first.");
      return;
    }
    if (dropping || tray) {
      setMessage("Take your tile from the tray first.");
      return;
    }
    setCoin(false);
    setEntry("");
    setDropping(slot);
    setMessage(`Dispensing ${slot.skill}…`);
    play("drop");
    window.setTimeout(() => {
      setDropping(null);
      setTray(slot);
      setMessage(`${slot.skill} is in the tray.`);
    }, 900);
  };

  const press = (ch: string) => {
    play("tick");
    const next = ch.match(/[A-D]/) ? ch : entry.slice(0, 1) + ch;
    setEntry(next);
    if (next.length === 2) {
      const slot = SLOTS.find((s) => s.code === next);
      if (slot) vend(slot);
      else {
        setMessage(`No slot ${next}.`);
        setEntry("");
      }
    }
  };

  const reset = () => {
    setCoin(false);
    setEntry("");
    setDropping(null);
    setTray(null);
    setCollected([]);
    setMessage("Insert a coin to begin.");
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 pb-16 lg:flex-row lg:items-start lg:justify-center">
      <div className="w-full max-w-[380px] rounded-[18px] border-2 border-fg bg-[#f4f1ea] p-4 text-zinc-900 shadow-[8px_8px_0_0_var(--fg)] dark:bg-[#1c1b19] dark:text-zinc-100">
        <div className="grid grid-cols-[1fr_96px] gap-3">
          {/* window */}
          <div className="relative overflow-hidden rounded-lg border-2 border-fg bg-white/70 p-2 dark:bg-black/30">
            <div className="grid grid-cols-3 gap-x-1.5 gap-y-3">
              {SLOTS.map((s) => (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => vend(s)}
                  className={`group flex cursor-pointer flex-col items-center gap-1 border-b-2 border-fg/60 pb-1 transition-opacity ${dropping?.code === s.code || tray?.code === s.code ? "opacity-20" : ""}`}
                >
                  <span className="grid h-9 w-full place-items-center rounded-sm border border-fg/40 px-0.5 text-center text-[8.5px] font-semibold leading-tight transition-transform group-hover:-translate-y-0.5" style={{ background: s.color, color: inkFor(s.color) }}>
                    {s.skill}
                  </span>
                  <span className="font-mono text-[9px]">{s.code}</span>
                </button>
              ))}
            </div>
            {dropping && (
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/3 grid h-9 w-16 -translate-x-1/2 place-items-center rounded-sm border border-fg text-[9px] font-semibold [animation:vend-drop_900ms_cubic-bezier(.5,0,.75,0)_forwards]"
                style={{ background: dropping.color, color: inkFor(dropping.color) }}
              >
                {dropping.skill}
              </span>
            )}
          </div>
          {/* panel */}
          <div className="flex flex-col gap-2">
            <div className="rounded border-2 border-fg bg-[#10261a] px-1.5 py-1 text-center font-mono text-[13px] tracking-widest text-[#7dff9a]" aria-hidden="true">
              {entry || (coin ? "••" : "--")}
            </div>
            <button
              type="button"
              onClick={() => {
                if (coin) return setMessage("A coin is already in.");
                setCoin(true);
                play("coin");
                setMessage("Coin accepted. Pick a code.");
              }}
              aria-pressed={coin}
              className="cursor-pointer rounded border-2 border-fg bg-amber-300 py-1.5 font-mono text-[10px] font-bold uppercase text-black hover:bg-amber-200"
            >
              {coin ? "Coin in" : "Insert coin"}
            </button>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label="Keypad">
              {["A", "B", "C", "D", "1", "2", "3"].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => press(k)}
                  className="cursor-pointer rounded border border-fg bg-white py-1 font-mono text-[11px] font-bold text-black hover:bg-zinc-200"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* tray */}
        <div className="mt-3 flex h-16 items-center justify-center rounded-lg border-2 border-fg bg-black/80">
          {tray ? (
            <button
              type="button"
              onClick={() => {
                setCollected((c) => [...c, tray]);
                setTray(null);
                setMessage(`You took ${tray.skill}. Insert another coin for more.`);
              }}
              className="cursor-pointer rounded-sm border border-white px-3 py-2 text-[11px] font-semibold"
              style={{ background: tray.color, color: inkFor(tray.color) }}
            >
              Take {tray.skill}
            </button>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">Tray</span>
          )}
        </div>
      </div>

      <div className="w-full max-w-xs">
        <p role="status" aria-live="polite" className="min-h-5 font-mono text-[12px] text-fg">
          {message}
        </p>
        <h2 className="mt-6 font-mono text-[10px] uppercase tracking-widest text-soft-label">Collected ({collected.length})</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {collected.map((c, i) => (
            <li key={`${c.code}-${i}`} className="chip-in rounded-md border border-line px-2.5 py-1 text-[11px] font-semibold" style={{ background: c.color, color: inkFor(c.color) }}>
              {c.skill}
            </li>
          ))}
        </ul>
        <button type="button" onClick={reset} className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-muted hover:text-fg">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reset machine
        </button>
      </div>
    </div>
  );
}
