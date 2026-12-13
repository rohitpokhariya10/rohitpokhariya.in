/**
 * The Crowd: a few hundred tiny walkers who wander, then walk to their spot in a
 * face or a word. A little red car follows the pointer and nudges people aside.
 * Pure canvas; no React state in the loop.
 */

export type Mood = "smile" | "angry" | "sad";
export type Formation = "scatter" | "word" | Mood;
type Vec = [number, number];

interface Walker {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** assigned spot in the current formation, or null while wandering */
  hx: number | null;
  hy: number | null;
  shirt: string;
  skin: string;
  size: number;
  phase: number;
  stroll: number;
  stride: number;
  wait: number;
  step: number;
  facing: 1 | -1;
  speed: number;
  heading: number;
}

interface Mark {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  life: number;
}

/** Clothing palette: warm yellows, oranges, reds, greens, purple, blue, pink. */
export const SHIRTS = ["#e8a21c", "#e8a21c", "#e2581e", "#d9362b", "#2f8f5b", "#1f7a52", "#6a3d9a", "#2a6fb8", "#f0c419", "#e0608e"];
const SKINS = ["#3a2a22", "#4a3326", "#5c3d2a", "#2e211b"];
const CAR = { body: "#d9362b", roof: "#b32a21", glass: "#2d3a4a", tyre: "#1b1917", head: "#ffe27a", tail: "#7a1710" };

/** Crowd size for a stage: one walker per ~1300px², clamped to 200–430. */
export function crowdSize(w: number, h: number) {
  return Math.round(Math.min(430, Math.max(200, (w * h) / 1300)));
}

/* ------------------------------------------------------------ shapes */

function paintMood(g: CanvasRenderingContext2D, w: number, h: number, mood: Mood) {
  const r = Math.min(w, h) * 0.42;
  const cx = w / 2;
  const cy = h / 2;
  g.fillStyle = g.strokeStyle = "#000";
  g.lineCap = "round";
  g.lineWidth = r * 0.1;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();

  const eye = (dx: number, dy: number) => {
    g.beginPath();
    g.arc(cx + dx * r, cy + dy * r, r * 0.1, 0, Math.PI * 2);
    g.fill();
  };
  if (mood === "smile") {
    eye(-0.35, -0.2);
    eye(0.35, -0.2);
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.arc(cx, cy + r * 0.02, r * 0.55, 0.2, Math.PI - 0.2);
    g.stroke();
    return;
  }
  eye(-0.35, -0.05);
  eye(0.35, -0.05);
  // brows: angry slant down toward the nose, sad slant up
  const inner = mood === "angry" ? -0.25 : -0.45;
  const outer = mood === "angry" ? -0.5 : -0.22;
  g.lineWidth = r * 0.1;
  g.beginPath();
  g.moveTo(cx - r * 0.62, cy + r * outer);
  g.lineTo(cx - r * 0.12, cy + r * inner);
  g.moveTo(cx + r * 0.62, cy + r * outer);
  g.lineTo(cx + r * 0.12, cy + r * inner);
  g.stroke();
  // frown
  g.lineWidth = r * 0.12;
  g.beginPath();
  g.arc(cx, cy + r * 0.6, r * 0.38, Math.PI + 0.3, Math.PI * 2 - 0.3);
  g.stroke();
  if (mood === "sad") {
    g.beginPath();
    g.ellipse(cx - r * 0.42, cy + r * 0.3, r * 0.07, r * 0.12, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function paintWord(g: CanvasRenderingContext2D, w: number, h: number, text: string) {
  const t = text.toUpperCase().slice(0, 14);
  g.fillStyle = "#000";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = h * 0.5;
  const font = (s: number) => `900 ${s}px "Arial Black", "Arial Bold", Arial, sans-serif`;
  g.font = font(size);
  const width = g.measureText(t).width;
  if (width > w * 0.9) size *= (w * 0.9) / width;
  g.font = font(size);
  g.fillText(t, w / 2, h / 2);
}

/**
 * Sample a shape into evenly spaced target points (hex-offset grid) sized so
 * about `count` points fit inside the ink.
 */
export function sampleShape(g: CanvasRenderingContext2D, w: number, h: number, count: number): Vec[] {
  const data = g.getImageData(0, 0, w, h).data;
  let ink = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] > 128) ink++;
  const step = Math.max(4, Math.sqrt((ink * 4) / Math.max(1, count)));
  const pts: Vec[] = [];
  for (let y = step / 2, row = 0; y < h; y += step, row++) {
    for (let x = step / 2 + (row % 2) * (step / 2); x < w; x += step) {
      if (data[((y | 0) * w + (x | 0)) * 4 + 3] > 128) pts.push([x, y]);
    }
  }
  return pts;
}

const shuffle = <T,>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ------------------------------------------------------------ engine */

export interface CrowdEngine {
  form: (f: Formation, word: string) => void;
  drive: (dx: number, dy: number) => void;
  park: () => void;
  stats: () => { walkers: number; placed: number; carVisible: boolean };
  destroy: () => void;
}

export function createCrowd(canvas: HTMLCanvasElement, opts: { still: () => boolean }): CrowdEngine {
  const ctx = canvas.getContext("2d")!;
  const walkers: Walker[] = [];
  const order: Walker[] = [];
  const pointer = { x: 0, y: 0, on: false };
  const car = { x: 0, y: 0, r: 14, angle: 0, shown: false, wheels: null as Vec[] | null, marks: [] as Mark[] };
  let W = 0;
  let H = 0;
  let tick = 0;
  let raf = 0;
  let formation: Formation = "scatter";
  let text = "";

  const spawn = (): Walker => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: 0,
    vy: 0,
    hx: null,
    hy: null,
    shirt: SHIRTS[(Math.random() * SHIRTS.length) | 0],
    skin: SKINS[(Math.random() * SKINS.length) | 0],
    size: 0.85 + Math.random() * 0.3,
    phase: Math.random() * 9,
    stroll: 0.25 + Math.random() * 0.3,
    stride: 0.8 + Math.random() * 0.5,
    wait: 0,
    step: Math.random() * 6,
    facing: 1,
    speed: 0,
    heading: Math.random() * Math.PI * 2,
  });

  function assign() {
    if (formation === "scatter") {
      for (const p of walkers) p.hx = p.hy = null;
      return;
    }
    const w = Math.round(W);
    const h = Math.round(H);
    if (!w || !h) return;
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const g = off.getContext("2d", { willReadFrequently: true })!;
    if (formation === "word") paintWord(g, w, h, text.trim() || "HI");
    else paintMood(g, w, h, formation);
    const want = Math.floor(walkers.length * 0.86);
    const spots = shuffle(sampleShape(g, w, h, want));
    const k = Math.min(want, spots.length);
    // pair walkers and spots left-to-right so fewer paths cross
    const chosen = shuffle([...walkers]).slice(0, k).sort((a, b) => a.x - b.x);
    const targets = spots.slice(0, k).sort((a, b) => a[0] - b[0]);
    const still = opts.still();
    const picked = new Set<Walker>();
    chosen.forEach((p, i) => {
      p.hx = targets[i][0];
      p.hy = targets[i][1];
      p.wait = (Math.random() * 30) | 0;
      picked.add(p);
      if (still) {
        p.x = p.hx;
        p.y = p.hy;
        p.vx = p.vy = 0;
      }
    });
    for (const p of walkers) if (!picked.has(p)) p.hx = p.hy = null;
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = crowdSize(W, H);
    while (walkers.length < n) walkers.push(spawn());
    walkers.length = n;
    order.length = 0;
    order.push(...walkers);
    assign();
    if (opts.still()) draw();
  }

  /* ---- drawing ---- */
  function drawWalker(p: Walker) {
    const s = p.size * Math.max(0.8, Math.min(1.25, W / 760)) * 1.1;
    const moving = p.speed > 0.12;
    const swing = moving ? Math.sin(p.step) : 0;
    const bob = moving ? -Math.abs(Math.cos(p.step)) * 1.1 * s : 0;
    const x = p.x + (moving ? Math.cos(p.step) * 0.5 * s : 0);
    const y = p.y;
    const f = p.facing;

    // contact shadow
    ctx.fillStyle = "rgba(60,45,30,.16)";
    ctx.beginPath();
    ctx.ellipse(p.x - 2 * s, y + 7.4 * s, 6 * s, 1.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // legs: the forward leg lifts as it swings through
    ctx.strokeStyle = p.shirt;
    ctx.lineWidth = 1.7 * s;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      const ph = swing * side;
      const lift = Math.max(0, ph) * 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(x + side * 1.1 * s, y + 3.5 * s + bob);
      ctx.lineTo(x + side * 1.1 * s + f * ph * 2.2 * s, y + 7 * s - lift);
      ctx.stroke();
    }
    // arms swing opposite to the legs
    ctx.lineWidth = 1.1 * s;
    for (const side of [-1, 1]) {
      const ph = -swing * side;
      ctx.beginPath();
      ctx.moveTo(x + side * 2.3 * s, y - 1.4 * s + bob);
      ctx.lineTo(x + side * 2.6 * s + f * ph * 1.4 * s, y + 2.6 * s + bob);
      ctx.stroke();
    }
    // body and head
    ctx.fillStyle = p.shirt;
    ctx.beginPath();
    ctx.roundRect(x - 2.6 * s, y - 2.5 * s + bob, 5.2 * s, 7 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(x, y - 4.6 * s + bob, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function wheelPoints(): Vec[] {
    const c = Math.cos(car.angle);
    const s = Math.sin(car.angle);
    const lx = car.r * 1.3 * 0.62;
    const ly = car.r * 0.7 * 0.95;
    return ([[lx, ly], [lx, -ly], [-lx, ly], [-lx, -ly]] as Vec[]).map(([a, b]) => [car.x + a * c - b * s, car.y + a * s + b * c] as Vec);
  }

  function steer(dx: number, dy: number) {
    if (Math.hypot(dx, dy) <= 0.5) {
      car.wheels = null;
      return;
    }
    const turn = ((Math.atan2(dy, dx) - car.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    car.angle += turn * 0.18;
    const now = wheelPoints();
    if (car.wheels) {
      // rear wheels leave tyre marks
      for (const i of [2, 3]) car.marks.push({ ax: car.wheels[i][0], ay: car.wheels[i][1], bx: now[i][0], by: now[i][1], life: 1 });
    }
    car.wheels = now;
  }

  function drawMarks() {
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.2, car.r * 0.15);
    for (let i = car.marks.length - 1; i >= 0; i--) {
      const m = car.marks[i];
      m.life -= 0.009;
      if (m.life <= 0) {
        car.marks.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(50,44,38,${0.2 * Math.min(1, m.life * 1.6)})`;
      ctx.beginPath();
      ctx.moveTo(m.ax, m.ay);
      ctx.lineTo(m.bx, m.by);
      ctx.stroke();
    }
  }

  function drawCar() {
    if (!car.shown) return;
    const r = car.r;
    const L = r * 1.3;
    const Wd = r * 0.7;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.fillStyle = "rgba(50,40,30,.2)";
    ctx.beginPath();
    ctx.roundRect(-L + r * 0.15, -Wd + r * 0.25, L * 2, Wd * 2, r * 0.5);
    ctx.fill();
    ctx.fillStyle = CAR.tyre;
    for (const [a, b] of [[0.62, 1], [0.62, -1], [-0.62, 1], [-0.62, -1]]) ctx.fillRect(a * L - r * 0.3, b * Wd * 0.95 - r * 0.13, r * 0.6, r * 0.26);
    ctx.fillStyle = CAR.body;
    ctx.beginPath();
    ctx.roundRect(-L, -Wd, L * 2, Wd * 2, r * 0.5);
    ctx.fill();
    ctx.fillStyle = CAR.roof;
    ctx.beginPath();
    ctx.roundRect(-L * 0.35, -Wd * 0.72, L * 0.8, Wd * 1.44, r * 0.3);
    ctx.fill();
    ctx.fillStyle = CAR.glass;
    ctx.beginPath();
    ctx.roundRect(L * 0.22, -Wd * 0.62, L * 0.28, Wd * 1.24, r * 0.12);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-L * 0.56, -Wd * 0.58, L * 0.16, Wd * 1.16, r * 0.1);
    ctx.fill();
    ctx.fillStyle = CAR.head;
    ctx.fillRect(L - r * 0.16, -Wd * 0.82, r * 0.16, r * 0.3);
    ctx.fillRect(L - r * 0.16, Wd * 0.82 - r * 0.3, r * 0.16, r * 0.3);
    ctx.fillStyle = CAR.tail;
    ctx.fillRect(-L, -Wd * 0.82, r * 0.12, r * 0.3);
    ctx.fillRect(-L, Wd * 0.82 - r * 0.3, r * 0.12, r * 0.3);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawMarks();
    order.sort((a, b) => a.y - b.y);
    for (const p of order) drawWalker(p);
    drawCar();
  }

  /* ---- simulation ---- */
  function update() {
    tick++;
    const still = opts.still();
    car.r = Math.max(11, Math.min(20, W / 40));
    if (pointer.on) {
      if (!car.shown) {
        car.x = pointer.x;
        car.y = pointer.y;
        car.shown = true;
      }
      const ox = car.x;
      const oy = car.y;
      car.x += (pointer.x - car.x) * 0.14;
      car.y += (pointer.y - car.y) * 0.14;
      steer(car.x - ox, car.y - oy);
    } else {
      car.shown = false;
      car.wheels = null;
    }

    for (const p of walkers) {
      if (p.hx !== null && p.hy !== null) {
        if (p.wait > 0) {
          p.wait--;
          p.vx *= 0.8;
          p.vy *= 0.8;
        } else {
          const dx = p.hx - p.x;
          const dy = p.hy - p.y;
          const d = Math.hypot(dx, dy);
          if (still && d > 0.5 && !car.shown) {
            p.x = p.hx;
            p.y = p.hy;
            p.vx = p.vy = 0;
          } else if (d > 2.5) {
            const sp = Math.min(p.stride * 1.7, d * 0.08 + 0.25);
            p.vx += ((dx / d) * sp - p.vx) * 0.1;
            p.vy += ((dy / d) * sp - p.vy) * 0.1;
          } else {
            p.x += dx * 0.25;
            p.y += dy * 0.25;
            p.vx *= 0.6;
            p.vy *= 0.6;
          }
        }
      } else if (!still) {
        // wander, with pauses, turning back at the edges
        p.heading += (Math.random() - 0.5) * 0.12;
        const go = Math.sin(tick * 0.006 + p.phase) > 0.2 ? p.stroll * 1.5 : 0;
        p.vx += (Math.cos(p.heading) * go - p.vx) * 0.08;
        p.vy += (Math.sin(p.heading) * go - p.vy) * 0.08;
        if (p.x < 10) p.heading = 0;
        if (p.x > W - 10) p.heading = Math.PI;
        if (p.y < 14) p.heading = Math.PI / 2;
        if (p.y > H - 12) p.heading = -Math.PI / 2;
      } else {
        p.vx *= 0.6;
        p.vy *= 0.6;
      }

      // people step out of the car's way
      if (car.shown) {
        const mx = p.x - car.x;
        const my = p.y - car.y;
        const md = Math.hypot(mx, my);
        const reach = car.r + 30;
        if (md < reach) {
          const push = ((reach - md) / reach) * 3;
          p.vx += (mx / (md || 1)) * push;
          p.vy += (my / (md || 1)) * push;
        }
      }

      p.x += p.vx;
      p.y += p.vy;
      p.speed = Math.hypot(p.vx, p.vy);
      if (p.speed > 0.12) {
        p.step += p.speed * 0.2;
        if (Math.abs(p.vx) > 0.08) p.facing = p.vx > 0 ? 1 : -1;
      }
    }
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    update();
    draw();
  }

  /* ---- input ---- */
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.on = true;
  };
  const leave = () => (pointer.on = false);
  const lift = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") leave();
  };
  canvas.addEventListener("pointermove", at);
  canvas.addEventListener("pointerdown", at);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", leave);

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement ?? canvas);
  resize();
  raf = requestAnimationFrame(loop);

  return {
    form(f, word) {
      formation = f;
      text = word;
      assign();
    },
    drive(dx, dy) {
      if (!pointer.on) {
        pointer.x = car.shown ? car.x : W / 2;
        pointer.y = car.shown ? car.y : H / 2;
        pointer.on = true;
      }
      pointer.x = Math.max(0, Math.min(W, pointer.x + dx));
      pointer.y = Math.max(0, Math.min(H, pointer.y + dy));
    },
    park: leave,
    stats: () => ({
      walkers: walkers.length,
      placed: walkers.filter((p) => p.hx !== null && Math.hypot(p.hx - p.x, (p.hy ?? 0) - p.y) < 3).length,
      carVisible: car.shown,
    }),
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", at);
      canvas.removeEventListener("pointerdown", at);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerup", lift);
      canvas.removeEventListener("pointercancel", leave);
    },
  };
}
