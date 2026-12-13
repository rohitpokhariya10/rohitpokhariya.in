/**
 * Damped spring (mass–spring–damper) integrated at a fixed 1/240 s step,
 * the same model as stiffness/damping/mass springs in motion libraries.
 */
export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

export interface SpringState {
  x: number;
  v: number;
}

const DT = 1 / 240;

/** Advance one spring by `seconds`; returns true while still moving. */
export function stepSpring(s: SpringState, target: number, cfg: SpringConfig, seconds: number): boolean {
  const m = cfg.mass ?? 1;
  let t = Math.min(seconds, 0.064);
  while (t > 0) {
    const h = Math.min(DT, t);
    const a = (-cfg.stiffness * (s.x - target) - cfg.damping * s.v) / m;
    s.v += a * h;
    s.x += s.v * h;
    t -= h;
  }
  const settled = Math.abs(s.x - target) < 0.005 && Math.abs(s.v) < 0.005;
  if (settled) {
    s.x = target;
    s.v = 0;
  }
  return !settled;
}
