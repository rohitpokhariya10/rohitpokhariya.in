/**
 * Original pixel football engine. Fixed-step simulation (call step() at 60 Hz),
 * logical low-resolution canvas scaled up by CSS with pixelated rendering.
 * Pure TypeScript: no DOM access except inside render().
 */

export const WIN_SCORE = 3;
export const STEP_MS = 1000 / 60;

export interface Controls {
  left: boolean;
  right: boolean;
  jump: boolean;
  kick: boolean;
}
export const emptyControls = (): Controls => ({ left: false, right: false, jump: false, kick: false });

export type Side = "left" | "right";
export type Phase = "ready" | "countdown" | "play" | "goal" | "over";
export type Sfx = "kick" | "bounce" | "goal" | "whistle" | "post";

export interface Score {
  left: number;
  right: number;
}

export interface UiState {
  phase: Phase;
  score: Score;
  winner: Side | null;
}

/* ------------------------------------------------------------------ pure rules */

export function addGoal(score: Score, scorer: Side): Score {
  return scorer === "left" ? { ...score, left: score.left + 1 } : { ...score, right: score.right + 1 };
}

export function winnerOf(score: Score, target = WIN_SCORE): Side | null {
  if (score.left >= target) return "left";
  if (score.right >= target) return "right";
  return null;
}

/**
 * Which side scored, if any. The ball must be completely over the goal line
 * and under the crossbar. Ball in the LEFT goal means the RIGHT side scored.
 */
export function goalScorer(
  ball: { x: number; y: number; r: number },
  field: { W: number; groundY: number; goalDepth: number; goalHeight: number },
): Side | null {
  const underBar = ball.y - ball.r > field.groundY - field.goalHeight;
  if (!underBar) return null;
  if (ball.x + ball.r < field.goalDepth) return "right";
  if (ball.x - ball.r > field.W - field.goalDepth) return "left";
  return null;
}

/* ------------------------------------------------------------------ tuning */

const PW = 10;
const PH = 20;
const GRAV_P = 0.34;
const GRAV_B = 0.17;
const RUN = 1.45;
const JUMP_V = -5.0;
const KICK_V = 5.0;
const BALL_MAX = 7;
const KICK_CD = 16;
const COUNT_FRAMES = 36;
const GOAL_FRAMES = 120;

/* ------------------------------------------------------------------ pixel font (original 3×5 glyphs) */

const FONT: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110",
  E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101",
  I: "111010010010111", J: "001001001101010", K: "101101110101101", L: "100100100100111",
  M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101",
  Y: "101101010010010", Z: "111001010100111", "0": "111101101101111", "1": "010110010010111",
  "2": "110001010100111", "3": "110001010001110", "4": "101101111001001", "5": "111100110001110",
  "6": "011100111101111", "7": "111001010010010", "8": "111101111101111", "9": "111101111001110",
  "!": "010010010000010", ":": "000010000010000", "-": "000000111000000", "·": "000000010000000",
  ".": "000000000000010", " ": "000000000000000", "?": "110001010000010",
};

export function pixelTextWidth(text: string, size: number): number {
  return text.length ? (text.length * 4 - 1) * size : 0;
}

function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  shadow?: string,
) {
  const pass = (ox: number, oy: number, c: string) => {
    ctx.fillStyle = c;
    let cx = x + ox;
    for (const ch of text.toUpperCase()) {
      const g = FONT[ch] ?? FONT["?"];
      for (let i = 0; i < 15; i++) {
        if (g[i] === "1") ctx.fillRect(cx + (i % 3) * size, y + oy + Math.floor(i / 3) * size, size, size);
      }
      cx += 4 * size;
    }
  };
  if (shadow) pass(size, size, shadow);
  pass(0, 0, color);
}

/* ------------------------------------------------------------------ deterministic random */

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ------------------------------------------------------------------ entities */

interface Kit {
  shirt: string;
  trim: string;
  shorts: string;
  socks: string;
  hair: string;
  skin: string;
}

const KIT_LEFT: Kit = { shirt: "#e0453a", trim: "#ffffff", shorts: "#f2f2f2", socks: "#e0453a", hair: "#3b2416", skin: "#f0c39a" };
const KIT_RIGHT: Kit = { shirt: "#2f6fe4", trim: "#0b1d3f", shorts: "#0b1d3f", socks: "#2f6fe4", hair: "#141414", skin: "#c98b5e" };

interface Player {
  side: Side;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  kickCd: number;
  kickAnim: number;
  bot: boolean;
  speed: number;
  kit: Kit;
  ctl: Controls;
  prevJump: boolean;
  prevKick: boolean;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  spin: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface MatchOptions {
  demo?: boolean;
  seed?: number;
  names?: { left: string; right: string };
}

export class Match {
  readonly W: number;
  readonly H: number;
  readonly groundY: number;
  readonly goalDepth: number;
  readonly goalHeight: number;
  readonly fieldTop: number;
  readonly demo: boolean;
  readonly names: { left: string; right: string };

  phase: Phase = "ready";
  score: Score = { left: 0, right: 0 };
  winner: Side | null = null;
  frame = 0;
  private t = 0;
  private firstKickoff = true;
  private lastScorer: Side | null = null;
  private rand: () => number;
  private particles: Particle[] = [];
  private bg: HTMLCanvasElement | null = null;
  left: Player;
  right: Player;
  ball: Ball;
  onSfx: (s: Sfx, strength: number) => void = () => {};

  constructor(W: number, H: number, opts: MatchOptions = {}) {
    this.W = Math.round(W);
    this.H = Math.round(H);
    this.demo = !!opts.demo;
    this.rand = mulberry(opts.seed ?? 20270101);
    this.names = opts.names ?? (this.demo ? { left: "GUEST", right: "ROHIT" } : { left: "YOU", right: "ROHIT" });
    const band = clamp(Math.round(this.H * 0.3), 22, 48);
    this.fieldTop = this.H - band;
    this.groundY = this.H - Math.max(4, Math.round(band * 0.18));
    this.goalDepth = clamp(Math.round(this.W * 0.04), 10, 16);
    this.goalHeight = clamp(Math.round(band * 1.05), 22, 34);
    this.left = this.makePlayer("left", !!opts.demo);
    this.right = this.makePlayer("right", true);
    this.ball = { x: this.W / 2, y: this.groundY - 40, vx: 0, vy: 0, r: this.H > 110 ? 4 : 3, spin: 0 };
    this.kickoff();
    if (this.demo) this.phase = "play";
  }

  private makePlayer(side: Side, bot: boolean): Player {
    return {
      side,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facing: side === "left" ? 1 : -1,
      grounded: true,
      kickCd: 0,
      kickAnim: 0,
      bot,
      speed: bot ? (side === "right" ? 0.86 : 0.9) : 1,
      kit: side === "left" ? KIT_LEFT : KIT_RIGHT,
      ctl: emptyControls(),
      prevJump: false,
      prevKick: false,
    };
  }

  private kickoff() {
    const { W, groundY } = this;
    this.left.x = W * 0.28 - PW / 2;
    this.right.x = W * 0.72 - PW / 2;
    for (const p of [this.left, this.right]) {
      p.y = groundY - PH;
      p.vx = p.vy = 0;
      p.grounded = true;
      p.facing = p.side === "left" ? 1 : -1;
      p.kickCd = 0;
    }
    this.ball.x = W / 2 + (this.lastScorer === "left" ? 6 : this.lastScorer === "right" ? -6 : 0);
    this.ball.y = groundY - Math.min(42, this.H * 0.45);
    this.ball.vx = (this.rand() - 0.5) * 0.4;
    this.ball.vy = 0;
  }

  /** Human controls for the left player (ignored in demo). */
  setControls(c: Controls) {
    if (!this.left.bot) this.left.ctl = { ...c };
  }

  /** ready → countdown; over → fresh match. */
  start() {
    if (this.phase === "ready") {
      this.phase = "countdown";
      this.t = 0;
      this.onSfx("whistle", 0.6);
    } else if (this.phase === "over") {
      this.reset();
      this.phase = "countdown";
      this.onSfx("whistle", 0.6);
    }
  }

  reset() {
    this.score = { left: 0, right: 0 };
    this.winner = null;
    this.firstKickoff = true;
    this.lastScorer = null;
    this.particles = [];
    this.phase = this.demo ? "play" : "ready";
    this.t = 0;
    this.kickoff();
  }

  ui(): UiState {
    return { phase: this.phase, score: { ...this.score }, winner: this.winner };
  }

  /* ---------------------------------------------------------------- simulation */

  step() {
    this.frame++;
    this.t++;
    if (this.phase === "countdown") {
      const n = this.firstKickoff ? 4 : 3;
      if (this.t >= COUNT_FRAMES * n) {
        this.phase = "play";
        this.firstKickoff = false;
        this.t = 0;
      }
    } else if (this.phase === "goal") {
      if (this.t >= GOAL_FRAMES) {
        if (this.winner) {
          this.phase = "over";
          this.t = 0;
          this.onSfx("whistle", 1);
        } else {
          this.kickoff();
          this.phase = this.demo ? "play" : "countdown";
          this.t = 0;
        }
      }
    } else if (this.phase === "over" && this.demo && this.t > 200) {
      this.reset();
    }

    const live = this.phase === "play" || this.phase === "goal";
    if (this.left.bot) this.left.ctl = live && this.phase === "play" ? this.think(this.left) : emptyControls();
    this.right.ctl = live && this.phase === "play" ? this.think(this.right) : emptyControls();
    if (!this.left.bot && this.phase !== "play") this.left.ctl = emptyControls();

    this.movePlayer(this.left);
    this.movePlayer(this.right);
    if (this.phase === "play" || this.phase === "goal") {
      this.handleKicks();
      this.moveBall();
      this.collidePlayerBall(this.left);
      this.collidePlayerBall(this.right);
      if (this.phase === "play") this.checkGoal();
    } else if (this.phase === "ready" || this.phase === "countdown") {
      // ball idles on its kickoff spot
      this.ball.vx = 0;
    }

    for (const q of this.particles) {
      q.x += q.vx;
      q.y += q.vy;
      q.vy += 0.08;
      q.life--;
    }
    this.particles = this.particles.filter((q) => q.life > 0);
  }

  private think(p: Player): Controls {
    const b = this.ball;
    const attackDir = p.side === "left" ? 1 : -1;
    const cx = p.x + PW / 2;
    const behind = b.x - attackDir * (PW / 2 + 5);
    const lead = clamp(b.vx * 6, -20, 20);
    const target = behind + lead;
    const c = emptyControls();
    const dx = target - cx;
    if (Math.abs(dx) > 2) {
      if (dx < 0) c.left = true;
      else c.right = true;
    }
    const near = Math.abs(b.x - cx) < 16;
    const ballHigh = b.y < this.groundY - PH - 2;
    if (near && ballHigh && b.vy > -0.5 && p.grounded && this.rand() < 0.12) c.jump = true;
    const ballAhead = (b.x - cx) * attackDir > -2;
    if (this.inFoot(p) && ballAhead && this.rand() < 0.3) c.kick = true;
    return c;
  }

  private movePlayer(p: Player) {
    const c = p.ctl;
    const dir = (c.right ? 1 : 0) - (c.left ? 1 : 0);
    const target = dir * RUN * p.speed;
    p.vx += (target - p.vx) * (p.grounded ? 0.35 : 0.12);
    if (dir) p.facing = dir > 0 ? 1 : -1;
    else if (p.bot) p.facing = p.side === "left" ? 1 : -1;
    const jumpEdge = c.jump && !p.prevJump;
    if ((p.bot ? c.jump : jumpEdge) && p.grounded) {
      p.vy = JUMP_V;
      p.grounded = false;
    }
    p.prevJump = c.jump;
    p.vy += GRAV_P;
    p.x += p.vx;
    p.y += p.vy;
    p.x = clamp(p.x, this.goalDepth + 1, this.W - this.goalDepth - 1 - PW);
    const floor = this.groundY - PH;
    if (p.y >= floor) {
      p.y = floor;
      p.vy = 0;
      p.grounded = true;
    }
    if (p.kickCd > 0) p.kickCd--;
    if (p.kickAnim > 0) p.kickAnim--;
  }

  private inFoot(p: Player): boolean {
    const b = this.ball;
    const cx = p.x + PW / 2;
    const reachFront = PW / 2 + 9;
    const dx = (b.x - cx) * p.facing;
    return dx > -4 && dx < reachFront && b.y > p.y + PH * 0.35 - b.r && b.y < p.y + PH + b.r;
  }

  private handleKicks() {
    for (const p of [this.left, this.right]) {
      const wants = p.bot ? p.ctl.kick : p.ctl.kick && !p.prevKick;
      p.prevKick = p.ctl.kick;
      if (!wants || p.kickCd > 0) continue;
      p.kickAnim = 8;
      p.kickCd = KICK_CD;
      if (!this.inFoot(p)) continue;
      const b = this.ball;
      const aerial = b.y < this.groundY - 10;
      const loft = p.bot ? -(1.2 + this.rand() * 2.2) : aerial ? -1.4 : -2.2;
      b.vx = p.facing * KICK_V + p.vx * 0.4;
      b.vy = loft;
      b.spin = p.facing * 0.4;
      this.onSfx("kick", 0.8);
      this.burst(b.x, b.y, "#ffffff", 4);
    }
  }

  private moveBall() {
    const b = this.ball;
    const { W, groundY, goalDepth: gd, goalHeight: gh } = this;
    b.vy += GRAV_B;
    b.vx *= 0.996;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > BALL_MAX) {
      b.vx *= BALL_MAX / sp;
      b.vy *= BALL_MAX / sp;
    }
    b.x += b.vx;
    b.y += b.vy;
    b.spin += b.vx * 0.15;
    // ground
    if (b.y > groundY - b.r) {
      b.y = groundY - b.r;
      if (Math.abs(b.vy) > 1.2) this.onSfx("bounce", Math.min(1, Math.abs(b.vy) / 5));
      b.vy = -b.vy * 0.55;
      if (Math.abs(b.vy) < 0.5) b.vy = 0;
      b.vx *= 0.94;
    }
    // ceiling (top of the stands)
    if (b.y < b.r + 2) {
      b.y = b.r + 2;
      b.vy = Math.abs(b.vy) * 0.5;
    }
    // back walls
    if (b.x < b.r) {
      b.x = b.r;
      b.vx = Math.abs(b.vx) * 0.5;
    }
    if (b.x > W - b.r) {
      b.x = W - b.r;
      b.vx = -Math.abs(b.vx) * 0.5;
    }
    // crossbars
    this.bounceRect(0, groundY - gh - 2, gd + 1, 2);
    this.bounceRect(W - gd - 1, groundY - gh - 2, gd + 1, 2);
  }

  private bounceRect(rx: number, ry: number, rw: number, rh: number) {
    const b = this.ball;
    const nx = clamp(b.x, rx, rx + rw);
    const ny = clamp(b.y, ry, ry + rh);
    const dx = b.x - nx;
    const dy = b.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= b.r * b.r) return;
    const d = Math.sqrt(d2) || 1;
    const ux = d2 ? dx / d : 0;
    const uy = d2 ? dy / d : -1;
    b.x = nx + ux * b.r;
    b.y = ny + uy * b.r;
    const vn = b.vx * ux + b.vy * uy;
    if (vn < 0) {
      b.vx -= 1.6 * vn * ux;
      b.vy -= 1.6 * vn * uy;
      this.onSfx("post", 0.7);
    }
  }

  private collidePlayerBall(p: Player) {
    const b = this.ball;
    const nx = clamp(b.x, p.x, p.x + PW);
    const ny = clamp(b.y, p.y + 2, p.y + PH);
    const dx = b.x - nx;
    const dy = b.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= b.r * b.r) return;
    const d = Math.sqrt(d2) || 1;
    const ux = d2 ? dx / d : b.x < p.x + PW / 2 ? -1 : 1;
    const uy = d2 ? dy / d : 0;
    b.x = nx + ux * (b.r + 0.1);
    b.y = ny + uy * (b.r + 0.1);
    const rvx = b.vx - p.vx;
    const rvy = b.vy - p.vy;
    const vn = rvx * ux + rvy * uy;
    if (vn < 0) {
      b.vx -= 1.5 * vn * ux;
      b.vy -= 1.5 * vn * uy;
      // headers send the ball forward a little
      if (uy < -0.5) {
        b.vy = Math.min(b.vy, -2.6);
        b.vx += p.facing * 0.8;
      }
    }
  }

  private checkGoal() {
    const scorer = goalScorer(this.ball, this);
    if (!scorer) return;
    this.score = addGoal(this.score, scorer);
    this.lastScorer = scorer;
    this.winner = winnerOf(this.score);
    this.phase = "goal";
    this.t = 0;
    this.onSfx("goal", 1);
    const gx = scorer === "left" ? this.W - this.goalDepth : this.goalDepth;
    for (let i = 0; i < 3; i++) this.burst(gx, this.groundY - this.goalHeight / 2, ["#ffd23f", "#ffffff", "#5ad1ff"][i], 10);
  }

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x,
        y,
        vx: (this.rand() - 0.5) * 3,
        vy: -this.rand() * 2.5,
        life: 20 + Math.floor(this.rand() * 20),
        color,
      });
    }
  }

  /* ---------------------------------------------------------------- rendering */

  private buildBackground(): HTMLCanvasElement | null {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = this.W;
    c.height = this.H;
    const g = c.getContext("2d");
    if (!g) return null;
    const { W, H, fieldTop, groundY, goalDepth: gd, goalHeight: gh } = this;
    const rnd = mulberry(7);
    const hoardTop = fieldTop - 10;
    // night sky + stands
    g.fillStyle = "#0b1326";
    g.fillRect(0, 0, W, hoardTop);
    const tiers = ["#13254d", "#183064", "#1d3a78"];
    for (let y = 0; y < hoardTop; y += 2) {
      const tier = Math.min(2, Math.floor((y / hoardTop) * 3));
      g.fillStyle = tiers[tier];
      g.fillRect(0, y, W, 1);
    }
    // crowd pixels (stands are blue, fans in mixed shirts)
    const fan = ["#e0453a", "#ffd23f", "#f2f2f2", "#2f6fe4", "#5ad1ff", "#f28c28", "#9aa7c7"];
    for (let y = 2; y < hoardTop - 1; y += 3) {
      for (let x = (y / 3) % 2; x < W; x += 3) {
        const r = rnd();
        if (r < 0.55) continue;
        g.fillStyle = r > 0.93 ? fan[Math.floor(rnd() * fan.length)] : r > 0.75 ? "#2a4a8f" : "#223c75";
        g.fillRect(x, y, 2, 2);
      }
    }
    // floodlights
    g.fillStyle = "#f6f2d8";
    for (const lx of [W * 0.12, W * 0.88]) g.fillRect(Math.round(lx) - 6, 1, 12, 2);
    // hoarding (LED band)
    g.fillStyle = "#0a1733";
    g.fillRect(0, hoardTop, W, 10);
    g.fillStyle = "#e6c23a";
    g.fillRect(0, hoardTop, W, 1);
    const ad = "ROHIT · FULL STACK";
    const adW = pixelTextWidth(ad, 1) + 18;
    for (let x = 4; x < W; x += adW) drawPixelText(g, ad, x, hoardTop + 3, 1, "#cfd8f5");
    // pitch with mowing stripes
    for (let x = 0, i = 0; x < W; x += 18, i++) {
      g.fillStyle = i % 2 ? "#3f9a4f" : "#46a656";
      g.fillRect(x, fieldTop, 18, H - fieldTop);
    }
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.fillRect(0, groundY + 1, W, 1); // goal line strip
    g.fillRect(Math.round(W / 2), fieldTop + 2, 1, H - fieldTop - 2);
    // centre circle (flattened ellipse)
    const cy = (fieldTop + groundY) / 2 + 2;
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      g.fillRect(Math.round(W / 2 + Math.cos(a) * 16), Math.round(cy + Math.sin(a) * 4), 1, 1);
    }
    // penalty boxes
    g.strokeStyle = "rgba(255,255,255,0.6)";
    g.lineWidth = 1;
    g.strokeRect(gd + 0.5, fieldTop + 4.5, 26, groundY - fieldTop - 5);
    g.strokeRect(W - gd - 26.5, fieldTop + 4.5, 26, groundY - fieldTop - 5);
    // goals: posts, bar and net hatch
    for (const left of [true, false]) {
      const x0 = left ? 0 : W - gd - 1;
      g.fillStyle = "rgba(255,255,255,0.18)";
      for (let y = groundY - gh; y < groundY; y += 3) g.fillRect(x0, y, gd + 1, 1);
      for (let x = x0; x < x0 + gd + 1; x += 3) g.fillRect(x, groundY - gh, 1, gh);
      g.fillStyle = "#f4f4f4";
      g.fillRect(left ? gd : W - gd - 1, groundY - gh - 2, 2, gh + 2);
      g.fillRect(x0, groundY - gh - 2, gd + 1, 2);
    }
    return c;
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, p: Player) {
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const k = p.kit;
    const run = p.grounded && Math.abs(p.vx) > 0.3 ? Math.floor(this.frame / 6) % 2 : 0;
    const f = p.facing;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(x - 1, this.groundY - 1, PW + 2, 2);
    // head
    ctx.fillStyle = k.skin;
    ctx.fillRect(x + 2, y, 6, 6);
    ctx.fillStyle = k.hair;
    ctx.fillRect(x + 2, y, 6, 2);
    ctx.fillRect(f > 0 ? x + 2 : x + 7, y + 2, 1, 1);
    ctx.fillStyle = "#111";
    ctx.fillRect(f > 0 ? x + 6 : x + 3, y + 3, 1, 1);
    // shirt
    ctx.fillStyle = k.shirt;
    ctx.fillRect(x + 1, y + 6, 8, 6);
    ctx.fillStyle = k.trim;
    ctx.fillRect(x + 1, y + 6, 8, 1);
    ctx.fillRect(x + 4, y + 8, 2, 3);
    // arms
    ctx.fillStyle = k.skin;
    ctx.fillRect(x, y + 7 + run, 1, 4);
    ctx.fillRect(x + 9, y + 8 - run, 1, 4);
    // shorts
    ctx.fillStyle = k.shorts;
    ctx.fillRect(x + 2, y + 12, 6, 3);
    // legs
    const kick = p.kickAnim > 0;
    ctx.fillStyle = k.socks;
    if (kick) {
      ctx.fillRect(f > 0 ? x + 2 : x + 6, y + 15, 2, 5);
      ctx.fillRect(f > 0 ? x + 7 : x, y + 14, 3, 2);
    } else {
      ctx.fillRect(x + 2 + (run ? 1 : 0), y + 15, 2, 5 - run);
      ctx.fillRect(x + 6 - (run ? 1 : 0), y + 15, 2, 4 + run);
    }
    ctx.fillStyle = "#101010";
    if (!kick) {
      ctx.fillRect(x + 1 + (run ? 1 : 0), y + 19 - run, 3, 1);
      ctx.fillRect(x + 6 - (run ? 1 : 0), y + 19, 3, 1);
    }
  }

  private drawBall(ctx: CanvasRenderingContext2D) {
    const b = this.ball;
    const r = b.r;
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(x - r, this.groundY - 1, r * 2, 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2);
    ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2);
    ctx.fillStyle = "#1b1b1b";
    const s = Math.floor(b.spin) & 1;
    ctx.fillRect(x - 1 + s, y - 1, 2, 2);
    ctx.fillRect(x - r + 1, y + (s ? 1 : -2), 1, 1);
    ctx.fillRect(x + r - 2, y + (s ? -2 : 1), 1, 1);
  }

  private drawScoreboard(ctx: CanvasRenderingContext2D) {
    const s = this.H > 110 ? 2 : 1;
    const text = `${this.score.left}:${this.score.right}`;
    const nameL = this.names.left;
    const nameR = this.names.right;
    const wScore = pixelTextWidth(text, s + 1);
    const wL = pixelTextWidth(nameL, s);
    const wR = pixelTextWidth(nameR, s);
    const pad = 3 * s;
    const total = wL + wScore + wR + pad * 4;
    const x0 = Math.round(this.W / 2 - total / 2);
    const h = 5 * (s + 1) + 4;
    ctx.fillStyle = "rgba(5,10,22,0.92)";
    ctx.fillRect(x0, 1, total, h);
    ctx.fillStyle = "#3a4a72";
    ctx.fillRect(x0, 1 + h, total, 1);
    const ty = 1 + Math.round((h - 5 * s) / 2);
    drawPixelText(ctx, nameL, x0 + pad, ty, s, "#ff7a6e");
    drawPixelText(ctx, text, x0 + pad * 2 + wL, 3, s + 1, "#ffffff");
    drawPixelText(ctx, nameR, x0 + pad * 3 + wL + wScore, ty, s, "#7fb0ff");
  }

  private centerText(ctx: CanvasRenderingContext2D, text: string, y: number, size: number, color: string) {
    drawPixelText(ctx, text, Math.round(this.W / 2 - pixelTextWidth(text, size) / 2), y, size, color, "rgba(0,0,0,0.55)");
  }

  render(ctx: CanvasRenderingContext2D) {
    if (!this.bg) this.bg = this.buildBackground();
    if (this.bg) ctx.drawImage(this.bg, 0, 0);
    // twinkling crowd during goals
    if (this.phase === "goal" && this.frame % 4 === 0) {
      const r = mulberry(this.frame);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 3 ? "#ffd23f" : "#ffffff";
        ctx.fillRect(Math.floor(r() * this.W), Math.floor(r() * (this.fieldTop - 12)), 2, 2);
      }
    }
    this.drawPlayer(ctx, this.left);
    this.drawPlayer(ctx, this.right);
    this.drawBall(ctx);
    for (const q of this.particles) {
      ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }
    this.drawScoreboard(ctx);
    const big = this.H > 110 ? 4 : 2;
    const midY = Math.round(this.fieldTop * 0.42);
    if (this.phase === "countdown") {
      const labels = this.firstKickoff ? ["3", "2", "1", "GO!"] : ["2", "1", "GO!"];
      const label = labels[Math.min(labels.length - 1, Math.floor(this.t / COUNT_FRAMES))];
      this.centerText(ctx, label, midY, big + 1, label === "GO!" ? "#7dff9a" : "#ffffff");
    } else if (this.phase === "goal" && this.frame % 20 < 14) {
      this.centerText(ctx, "GOAL!", midY, big + 1, "#ffd23f");
    } else if (this.phase === "over") {
      const who = this.winner === "left" ? this.names.left : this.names.right;
      const line = this.winner === "left" && !this.demo ? "YOU WIN!" : `${who} WINS`;
      this.centerText(ctx, line, midY, big, "#ffd23f");
    }
  }
}
