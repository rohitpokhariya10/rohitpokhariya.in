/**
 * Tiny synthesized sound cues (Web Audio, no audio files).
 * Sound is OFF until the visitor opts in; the choice is stored locally.
 */
export const SOUND_KEY = "sound";
type Cue = "pop" | "tick" | "kick" | "bounce" | "goal" | "whistle" | "post" | "coin" | "drop";

let ctx: AudioContext | null = null;
let enabled = false;
const listeners = new Set<() => void>();

export function soundEnabled() {
  return enabled;
}

export function initSound() {
  try {
    enabled = localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    enabled = false;
  }
  listeners.forEach((l) => l());
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
  if (on) unlock();
  listeners.forEach((l) => l());
}

export function subscribeSound(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function unlock() {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function play(cue: Cue, strength = 1, variant = 0) {
  if (!enabled) return;
  unlock();
  if (!ctx) return;
  const s = Math.max(0.2, Math.min(1, strength));
  switch (cue) {
    case "pop":
      tone(520 + (variant % 12) * 40, 0.07, "sine", 0.05 * s, 900 + (variant % 12) * 30);
      break;
    case "tick":
      tone(1400, 0.025, "square", 0.015 * s);
      break;
    case "kick":
      tone(180, 0.09, "triangle", 0.12 * s, 70);
      break;
    case "bounce":
      tone(120, 0.06, "sine", 0.08 * s, 80);
      break;
    case "post":
      tone(880, 0.12, "square", 0.04 * s, 660);
      break;
    case "whistle":
      tone(2100, 0.25, "sine", 0.05 * s, 2300);
      break;
    case "goal":
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, "square", 0.04), i * 90));
      break;
    case "coin":
      tone(988, 0.06, "square", 0.04);
      setTimeout(() => tone(1319, 0.18, "square", 0.04), 60);
      break;
    case "drop":
      tone(300, 0.2, "triangle", 0.1, 90);
      break;
  }
}
