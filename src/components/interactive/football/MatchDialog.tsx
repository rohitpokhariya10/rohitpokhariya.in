"use client";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { ArrowBigLeft, ArrowBigRight, ArrowBigUp, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { Match, WIN_SCORE, emptyControls, type Controls, type UiState } from "@/lib/game/engine";
import { play, setSoundEnabled } from "@/lib/sound";
import { useFocusTrap } from "../useFocusTrap";
import { useSoundEnabled } from "../useSound";
import { Pitch } from "./Pitch";

const KEYMAP: Record<string, keyof Controls> = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "jump",
  w: "jump",
  W: "jump",
  " ": "kick",
  x: "kick",
  X: "kick",
};

export function MatchDialog({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const matchRef = useRef<Match | null>(null);
  const keys = useRef<Controls>(emptyControls());
  const touch = useRef<Controls>(emptyControls());
  const [ui, setUi] = useState<UiState>({ phase: "ready", score: { left: 0, right: 0 }, winner: null });
  const [paused, setPaused] = useState(false);
  const [announce, setAnnounce] = useState("");
  const soundOn = useSoundEnabled();
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useFocusTrap(panelRef, true, onClose);

  const getControls = useCallback((): Controls => {
    const k = keys.current;
    const t = touch.current;
    return { left: k.left || t.left, right: k.right || t.right, jump: k.jump || t.jump, kick: k.kick || t.kick };
  }, []);

  const start = useCallback(() => {
    setPaused(false);
    matchRef.current?.start();
  }, []);

  const onUi = useCallback((u: UiState) => {
    setUi((prev) => {
      if (u.score.left !== prev.score.left || u.score.right !== prev.score.right) {
        const who = u.score.left > prev.score.left ? "You scored" : "Rohit scored";
        setAnnounce(`${who}. Score ${u.score.left} to ${u.score.right}.`);
      }
      if (u.phase === "over" && prev.phase !== "over") {
        setAnnounce(u.winner === "left" ? `You win ${u.score.left} to ${u.score.right}.` : `Rohit wins ${u.score.right} to ${u.score.left}.`);
      }
      return u;
    });
  }, []);

  // keyboard: movement keys + start/pause; release everything on blur
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const onButton = target?.tagName === "BUTTON";
      const m = matchRef.current;
      if ((e.key === "Enter" || e.key === " ") && m && (m.phase === "ready" || m.phase === "over")) {
        if (onButton) return; // let the focused button handle activation
        e.preventDefault();
        start();
        return;
      }
      if (e.key === "p" || e.key === "P") {
        setPaused((p) => !p);
        return;
      }
      const k = KEYMAP[e.key];
      if (k) {
        e.preventDefault();
        keys.current[k] = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = KEYMAP[e.key];
      if (k) keys.current[k] = false;
    };
    const blur = () => {
      keys.current = emptyControls();
      touch.current = emptyControls();
      const m = matchRef.current;
      if (m && (m.phase === "play" || m.phase === "countdown")) setPaused(true);
    };
    const vis = () => document.hidden && blur();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [start]);

  const hold = (k: keyof Controls) => ({
    onPointerDown: (e: RPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      touch.current[k] = true;
    },
    onPointerUp: () => (touch.current[k] = false),
    onPointerCancel: () => (touch.current[k] = false),
    onPointerLeave: () => (touch.current[k] = false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const playing = ui.phase === "play" || ui.phase === "countdown" || ui.phase === "goal";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6">
      <div className="fade-in fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="dialog-in relative z-10 flex w-full max-w-[1100px] flex-col overflow-hidden border border-white/15 bg-[#05070d] text-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5">
          <h2 id={titleId} className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/70">
            Football · first to {WIN_SCORE} wins
          </h2>
          <div className="flex items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] tabular-nums text-white/80" aria-label={`Score: you ${ui.score.left}, Rohit ${ui.score.right}`}>
              YOU {ui.score.left} : {ui.score.right} ROHIT
            </span>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundOn)}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Mute game sound" : "Turn on game sound"}
              className="grid size-8 cursor-pointer place-items-center border border-white/20 text-white/70 hover:text-white"
            >
              {soundOn ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              disabled={!playing}
              aria-pressed={paused}
              aria-label={paused ? "Resume match" : "Pause match"}
              className="grid size-8 cursor-pointer place-items-center border border-white/20 text-white/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit game"
              className="grid size-8 cursor-pointer place-items-center border border-white/20 text-white/70 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative aspect-[16/7] max-h-[62vh] w-full bg-[#09101f] sm:aspect-[16/6]">
          <Pitch
            label="Pixel football match: you in red against Rohit in blue"
            paused={paused}
            getControls={getControls}
            onUi={onUi}
            onSfx={(s, v) => play(s, v)}
            matchRef={matchRef}
          />

          {(ui.phase === "ready" || ui.phase === "over") && (
            <div className="absolute inset-0 grid place-items-center bg-black/45 px-4 text-center">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em]">
                  <span className="text-[#ff7a6e]">You</span> <span className="text-white/60">vs</span>{" "}
                  <span className="text-[#7fb0ff]">Rohit</span>
                </p>
                <p className="mt-2 font-mono text-base font-bold uppercase tracking-[0.14em] sm:text-xl">
                  {ui.phase === "over"
                    ? ui.winner === "left"
                      ? `You win ${ui.score.left}–${ui.score.right}`
                      : `Rohit wins ${ui.score.right}–${ui.score.left}`
                    : `First to ${WIN_SCORE} goals wins`}
                </p>
                <button
                  type="button"
                  onClick={start}
                  autoFocus
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-white px-5 py-2 font-mono text-sm font-bold uppercase tracking-[0.12em] text-black hover:bg-white/85"
                >
                  {ui.phase === "over" ? <RotateCcw className="size-4" aria-hidden="true" /> : null}
                  {ui.phase === "over" ? "Play again" : "Kick off"}
                </button>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">Press Enter to start</p>
              </div>
            </div>
          )}
          {paused && playing && (
            <div className="absolute inset-0 grid place-items-center bg-black/55">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="cursor-pointer bg-white px-5 py-2 font-mono text-sm font-bold uppercase tracking-[0.12em] text-black"
              >
                Paused — resume
              </button>
            </div>
          )}
        </div>

        <p id={descId} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
          <span>
            <kbd className="bg-white/10 px-1.5 py-0.5 text-white">← →</kbd> / <kbd className="bg-white/10 px-1.5 py-0.5 text-white">A D</kbd> move
          </span>
          <span>
            <kbd className="bg-white/10 px-1.5 py-0.5 text-white">↑</kbd> / <kbd className="bg-white/10 px-1.5 py-0.5 text-white">W</kbd> jump
          </span>
          <span>
            <kbd className="bg-white/10 px-1.5 py-0.5 text-white">Space</kbd> / <kbd className="bg-white/10 px-1.5 py-0.5 text-white">X</kbd> kick
          </span>
          <span>
            <kbd className="bg-white/10 px-1.5 py-0.5 text-white">P</kbd> pause · <kbd className="bg-white/10 px-1.5 py-0.5 text-white">Esc</kbd> exit
          </span>
        </p>

        {/* touch controls */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-3 py-3 [@media(hover:hover)_and_(pointer:fine)]:hidden">
          <div className="flex gap-2">
            <button type="button" aria-label="Move left" className="grid size-14 touch-none select-none place-items-center border border-white/25 bg-white/5 active:bg-white/20" {...hold("left")}>
              <ArrowBigLeft className="size-6" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Move right" className="grid size-14 touch-none select-none place-items-center border border-white/25 bg-white/5 active:bg-white/20" {...hold("right")}>
              <ArrowBigRight className="size-6" aria-hidden="true" />
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Jump" className="grid size-14 touch-none select-none place-items-center border border-white/25 bg-white/5 active:bg-white/20" {...hold("jump")}>
              <ArrowBigUp className="size-6" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Kick" className="grid h-14 touch-none select-none place-items-center border border-white/25 bg-white/10 px-5 font-mono text-xs font-bold uppercase tracking-widest active:bg-white/25" {...hold("kick")}>
              Kick
            </button>
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
