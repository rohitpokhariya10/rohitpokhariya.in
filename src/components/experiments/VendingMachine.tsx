"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Isometric, line-drawn vending machine stocked with skills.
 * Drag the coin into the slot (or press C), choose with the keypad (1–9),
 * and take what drops from the tray (T). Sound is off until you turn it on.
 */

export const STOCK = [
  ["React.js", "Next.js", "TypeScript"],
  ["Node.js", "Express.js", "Socket.IO"],
  ["MongoDB", "PostgreSQL", "Docker"],
] as const;
const MARKS = [
  ["RE", "NX", "TS"],
  ["ND", "EX", "IO"],
  ["MG", "PG", "DK"],
];
export const keyLabel = (r: number, c: number) => `${"ABC"[r]}${c + 1}`;

const NS = "http://www.w3.org/2000/svg";
type Attrs = Record<string, string | number>;
type Job = (dt: number) => boolean | void;
interface Stock extends SVGGElement {
  row: number;
  col: number;
  trayAt?: number;
  leaving?: boolean;
}

/* the front panel is sheared by matrix(.866 .5 0 1 60 120) */
const iso = (x: number, y: number): [number, number] => [60 + 0.866 * x, 120 + 0.5 * x + y];
const SLOT = iso(209, 44);
const COIN_HOME: [number, number] = [90, 625];
const SHELF_Y = [100, 196, 292];
const ITEM_Y = SHELF_Y.map((y) => y - 4);
const COL_X = [37, 86, 135];
const TRAY_Y = 380;

const FRAME = `<g class="vm-body">
<g transform="matrix(.866 -.5 0 1 285 250)"><rect class="s" width="120" height="400" rx="8"/><path class="dim" d="M26 90h68M26 102h68M26 114h68M26 126h68M14 20v360"/></g>
<path class="s" d="M60 120L285 250L389 190L164 60Z"/><path class="dim" d="M79.7 124.2L277.7 238.6L369.3 185.8L171.3 71.4Z"/>
<g transform="matrix(.866 .5 0 1 60 120)">
<rect class="s" width="260" height="400" rx="10"/>
<rect class="s" x="12" y="12" width="148" height="290" rx="10"/>
<path d="M16 100H156M16 196H156M16 292H156"/>
<g class="vm-coils"></g><g class="vm-shelf"></g>
<path class="dim" d="M132 26l-26 40M144 26l-26 40M132 74l-14 22"/>
<rect class="s" x="170" y="12" width="78" height="290" rx="10"/>
<rect class="vm-slot hi" x="206" y="26" width="6" height="36" rx="3"/>
<circle cx="209" cy="100" r="6"/><circle class="vm-lamp dim" cx="209" cy="100" r="2.4"/>
<rect class="vm-pad dim" x="172" y="126" width="74" height="104" rx="8"/>
<circle class="dim" cx="209" cy="262" r="11"/><path class="dim" d="M190 282h38M190 289h38M190 296h38"/>
<g class="vm-keys"></g>
<rect class="s dim" x="12" y="316" width="148" height="72" rx="8"/><path class="dim" d="M22 323h128"/>
<g class="vm-tray"></g></g></g>
<g transform="translate(${COIN_HOME[0]} ${COIN_HOME[1]}) matrix(.866 .5 0 1 0 0)"><circle class="dim" r="21" stroke-dasharray="2 5"/></g>
<g class="vm-coin" tabindex="0" role="button" aria-label="Coin. Drag it into the slot, or press Enter to insert it."><g class="vm-coin-face"><circle class="s" r="15"/><circle class="dim" r="10"/><circle r="2.2"/></g><circle class="hit" r="28"/></g>`;

/* ------------------------------------------------------------------ sound */
function createSound() {
  let ctx: AudioContext | undefined;
  let on = false;
  const audio = () => {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };
  const tone = (f: number, d: number, type: OscillatorType = "sine", g = 0.2, f2 = 0, delay = 0) => {
    if (!on) return;
    const a = audio();
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const v = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(g, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(a.destination);
    o.start(t);
    o.stop(t + d + 0.03);
  };
  const hiss = (d: number, type: BiquadFilterType, freq: number, g = 0.3, q = 1, delay = 0) => {
    if (!on) return;
    const a = audio();
    const n = (a.sampleRate * d) | 0;
    const buf = a.createBuffer(1, n, a.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    const f = a.createBiquadFilter();
    const v = a.createGain();
    const t = a.currentTime + delay;
    src.buffer = buf;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    v.gain.setValueAtTime(g, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f).connect(v).connect(a.destination);
    src.start(t);
  };
  return {
    setEnabled(v: boolean) {
      on = v;
    },
    coin() {
      tone(2637, 0.3, "sine", 0.14);
      tone(3520, 0.4, "sine", 0.1, 0, 0.07);
      tone(5274, 0.2, "triangle", 0.04, 0, 0.07);
    },
    drop() {
      tone(1400, 0.12, "triangle", 0.08);
      tone(900, 0.14, "triangle", 0.07, 0, 0.09);
    },
    click() {
      tone(900, 0.05, "square", 0.05, 450);
      hiss(0.03, "highpass", 3000, 0.1);
    },
    buzz() {
      tone(120, 0.28, "sawtooth", 0.12);
      tone(126, 0.28, "square", 0.05);
    },
    tick(f: number) {
      tone(f, 0.07, "triangle", 0.07);
    },
    thud(v: number) {
      tone(150, 0.2, "sine", 0.55 * v, 42);
      hiss(0.12, "lowpass", 500, 0.45 * v);
    },
    take() {
      hiss(0.07, "highpass", 1500, 0.14);
      tone(300, 0.1, "triangle", 0.1, 520);
    },
    rattle(row: number) {
      for (let i = 0; i < 7; i++) {
        if (row < 2) hiss(0.05, "bandpass", 1500 + Math.random() * 2500, 0.16, 3, i * 0.085);
        else hiss(0.06, "highpass", 4500, 0.13, 1, i * 0.07);
      }
    },
    motor(d: number) {
      if (!on) return;
      const a = audio();
      const t = a.currentTime;
      const o = a.createOscillator();
      const f = a.createBiquadFilter();
      const v = a.createGain();
      const lfo = a.createOscillator();
      const lg = a.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(55, t);
      o.frequency.linearRampToValueAtTime(82, t + d * 0.3);
      o.frequency.linearRampToValueAtTime(60, t + d);
      f.type = "lowpass";
      f.frequency.value = 420;
      v.gain.setValueAtTime(0, t);
      v.gain.linearRampToValueAtTime(0.2, t + 0.08);
      v.gain.setValueAtTime(0.2, t + d - 0.1);
      v.gain.linearRampToValueAtTime(0, t + d);
      lfo.frequency.value = 16;
      lg.gain.value = 0.09;
      lfo.connect(lg).connect(v.gain);
      o.connect(f).connect(v).connect(a.destination);
      o.start(t);
      lfo.start(t);
      o.stop(t + d);
      lfo.stop(t + d);
      for (let i = 0; i < d / 0.07; i++) hiss(0.02, "bandpass", 1800, 0.07, 3, i * 0.07);
    },
    close() {
      void ctx?.close().catch(() => {});
    },
  };
}

/* ------------------------------------------------------------------ component */
export function VendingMachine() {
  const [run, setRun] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  return <Machine key={run} soundOn={soundOn} onSound={setSoundOn} onReset={() => setRun((n) => n + 1)} autoFocus={run > 0} />;
}

function Machine({ soundOn, onSound, onReset, autoFocus }: { soundOn: boolean; onSound: (on: boolean) => void; onReset: () => void; autoFocus: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const soundRef = useRef<ReturnType<typeof createSound> | null>(null);
  const soundOnRef = useRef(soundOn);
  const [status, setStatus] = useState("Insert a coin");
  const [collected, setCollected] = useState<string[]>([]);

  useEffect(() => {
    soundOnRef.current = soundOn;
    soundRef.current?.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (autoFocus) rootRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;
    const still = prefersReducedMotion();
    const sound = createSound();
    sound.setEnabled(soundOnRef.current);
    soundRef.current = sound;
    svg.innerHTML = FRAME;
    const q = (c: string) => svg.querySelector(`.${c}`) as SVGElement;
    const el = (name: string, attrs: Attrs, parent?: Element | null) => {
      const node = document.createElementNS(NS, name) as SVGElement;
      for (const k in attrs) node.setAttribute(k, String(attrs[k]));
      parent?.appendChild(node);
      return node;
    };
    const body = q("vm-body");
    const coinG = q("vm-coin");
    const coinFace = q("vm-coin-face");
    const slot = q("vm-slot");
    const lamp = q("vm-lamp");
    const pad = q("vm-pad");

    /* tweens share one rAF loop; with reduced motion they finish at once */
    const jobs = new Set<Job>();
    const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    const tween = (ms: number, fn: (e: number, p: number) => void, ez: (x: number) => number = (x) => x) =>
      new Promise<void>((done) => {
        if (still) {
          fn(1, 1);
          done();
          return;
        }
        let t = 0;
        jobs.add((dt) => {
          t += dt * 1000;
          const p = Math.min(1, t / ms);
          fn(ez(p), p);
          if (p >= 1) {
            done();
            return true;
          }
        });
      });
    const wait = (ms: number) => tween(ms, () => {});

    let credit = false;
    let busy = false;
    let coinBusy = false;
    let disposed = false;
    let restockTimer: ReturnType<typeof setTimeout> | undefined;
    let drag: { ox: number; oy: number; x0: number; y0: number; moved: number } | null = null;
    const coin = { x: COIN_HOME[0], y: COIN_HOME[1], scale: 1, shown: true };
    const shelf: (Stock | null)[][] = [[], [], []];
    const coils: SVGElement[][] = [[], [], []];
    const keys: SVGElement[][] = [[], [], []];
    const tray: (Stock | null)[] = [null, null, null];

    const placeCoin = (x: number, y: number, s: number) => {
      coin.x = x;
      coin.y = y;
      coin.scale = s;
      coinG.setAttribute("transform", `translate(${x} ${y})`);
      coinFace.setAttribute("transform", `matrix(.866 .5 0 1 0 0) scale(${s} 1)`);
    };
    const say = (t: string) => {
      if (!disposed) setStatus(t);
    };
    const idleText = () => {
      const waiting = tray.find(Boolean);
      say(credit ? "Choose" : waiting ? `Take ${STOCK[waiting.row][waiting.col]} from the tray` : "Insert a coin");
    };
    const light = (on: boolean) => {
      lamp.style.fill = on ? "var(--vm-hi)" : "none";
      lamp.style.stroke = on ? "var(--vm-hi)" : "";
      pad.style.stroke = on ? "var(--vm-hi)" : "";
    };
    const shake = () => tween(240, (_, p) => body.setAttribute("transform", `translate(${Math.sin(p * 32) * (1 - p) * 2.6} 0)`));

    /* stock: tall cans, short cans and chip bags, each marked with its skill */
    function stockItem(r: number, c: number): Stock {
      const g = el("g", {}, q("vm-shelf")) as Stock;
      g.row = r;
      g.col = c;
      if (r < 2) {
        const w = r ? 30 : 24;
        const h = r ? 38 : 52;
        const hw = w / 2;
        el("rect", { x: -hw, y: -h, width: w, height: h, rx: 4, class: "s" }, g);
        el("path", { d: `M${-hw} ${-h + 7}H${hw}M${-hw} -6H${hw}` }, g);
      } else {
        let zig = "M-17 -56";
        for (let i = 0; i < 16; i++) zig += `l2.125 ${i % 2 ? -4 : 4}`;
        el("path", { d: "M-17 -56Q-21 -28 -16 -4H16Q21 -28 17 -56", class: "s" }, g);
        el("path", { d: zig }, g);
        el("path", { d: "M-16.5 -9H16.5" }, g);
      }
      const mark = el("text", { x: 0, y: r === 0 ? -24 : r === 1 ? -19 : -28, class: "vm-mark", "text-anchor": "middle", "dominant-baseline": "middle" }, g);
      mark.textContent = MARKS[r][c];
      const hit = el("rect", { x: -22, y: -62, width: 44, height: 62, class: "hit" }, g);
      g.setAttribute("transform", `translate(${COL_X[c]} ${ITEM_Y[r]})`);
      hit.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        if (g.trayAt != null) void take(g);
        else press(r, c);
      });
      hit.addEventListener("pointerenter", () => hover(r, c, true, g));
      hit.addEventListener("pointerleave", () => hover(r, c, false, g));
      g.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && g.trayAt != null) {
          e.preventDefault();
          e.stopPropagation();
          void take(g);
        }
      });
      shelf[r][c] = g;
      return g;
    }
    function hover(r: number, c: number, on: boolean, g: Stock | null) {
      if (g && (g.trayAt != null || shelf[r][c] === g)) g.classList.toggle("hi", on);
      if (!g || g.trayAt == null) keys[r][c].classList.toggle("hi", on);
    }
    const coilPath = (r: number, c: number, ph: number) => {
      let d = "";
      for (let i = 0; i <= 16; i++) d += `${i ? "L" : "M"}${(COL_X[c] - 17 + (i * 34) / 16).toFixed(1)} ${(SHELF_Y[r] - 2 + 2.4 * Math.sin(ph + i * 0.9)).toFixed(1)}`;
      return d;
    };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        coils[r][c] = el("path", { class: "dim", d: coilPath(r, c, 0) }, q("vm-coils"));
        const bx = 185 + c * 24;
        const by = 148 + r * 30;
        const wrap = el("g", { tabindex: 0, role: "button", "aria-label": `${keyLabel(r, c)}: ${STOCK[r][c]}`, class: "vm-key" }, q("vm-keys"));
        const face = el("g", {}, wrap);
        keys[r][c] = face;
        el("rect", { x: bx - 11, y: by - 13, width: 22, height: 26, rx: 5, class: "s" }, face);
        const glyph = r < 2 ? `M${-(r ? 3.5 : 2.5) + bx} ${by - 9 + (r ? 3 : 0)}h${r ? 7 : 5}v${r ? 8 : 12}h${-(r ? 7 : 5)}Z` : `M${bx - 4.5} ${by - 9}h9l-1.5 11h-6Z`;
        el("path", { d: glyph }, face);
        for (let i = 0; i <= c; i++) el("circle", { cx: bx + (i - c / 2) * 4, cy: by + 9, r: 0.9 }, face);
        const hit = el("rect", { x: bx - 12, y: by - 14, width: 24, height: 28, class: "hit" }, wrap);
        hit.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          press(r, c);
        });
        hit.addEventListener("pointerenter", () => hover(r, c, true, shelf[r][c]));
        hit.addEventListener("pointerleave", () => hover(r, c, false, shelf[r][c]));
        wrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            press(r, c);
          }
        });
        stockItem(r, c);
      }
    }

    /* coin */
    const toSvg = (e: PointerEvent): [number, number] => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
      return [p.x, p.y];
    };
    const freeTraySpot = (c: number) => (tray[c] === null ? c : tray.findIndex((x) => x === null));
    coinG.addEventListener("pointerdown", (e) => {
      if (credit || busy || coinBusy) {
        sound.buzz();
        return;
      }
      e.stopPropagation();
      const [x, y] = toSvg(e);
      drag = { ox: coin.x - x, oy: coin.y - y, x0: x, y0: y, moved: 0 };
      svg.setPointerCapture(e.pointerId);
      coinG.classList.add("hi");
    });
    coinG.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        void insert();
      }
    });
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const [x, y] = toSvg(e);
      drag.moved = Math.max(drag.moved, Math.hypot(x - drag.x0, y - drag.y0));
      const nx = x + drag.ox;
      const ny = y + drag.oy;
      placeCoin(nx, ny, 0.45 + 0.55 * Math.min(1, Math.hypot(nx - SLOT[0], ny - SLOT[1]) / 140));
    };
    const onUp = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      coinG.classList.remove("hi");
      if (d.moved < 6 || Math.hypot(coin.x - SLOT[0], coin.y - SLOT[1]) < 50) void insert();
      else void returnCoin();
    };
    async function returnCoin() {
      coinBusy = true;
      const { x, y, scale } = coin;
      await tween(300, (e) => placeCoin(x + (COIN_HOME[0] - x) * e, y + (COIN_HOME[1] - y) * e, scale + (1 - scale) * e), ease);
      coinBusy = false;
    }
    async function insert() {
      if (credit || busy || coinBusy) {
        sound.buzz();
        return;
      }
      if (freeTraySpot(0) < 0) {
        sound.buzz();
        void shake();
        say("Tray is full, take something first");
        void returnCoin();
        return;
      }
      coinBusy = true;
      const { x: x0, y: y0, scale: s0 } = coin;
      await tween(460, (e, p) => placeCoin(x0 + (SLOT[0] - x0) * e, y0 + (SLOT[1] - y0) * e - Math.sin(p * Math.PI) * 28, s0 + (0.12 - s0) * e), ease);
      coinG.style.display = "none";
      coin.shown = false;
      sound.coin();
      await wait(240);
      sound.drop();
      credit = true;
      light(true);
      coinBusy = false;
      idleText();
    }

    /* vending */
    const dip = (r: number, c: number) => tween(150, (_, p) => keys[r][c].setAttribute("transform", `translate(0 ${1.8 * Math.sin(p * Math.PI)})`));
    function press(r: number, c: number) {
      if (drag) return;
      if (busy || coinBusy) {
        sound.buzz();
        return;
      }
      sound.click();
      void dip(r, c);
      if (!credit) {
        void shake();
        sound.buzz();
        say("Insert a coin first");
        return;
      }
      if (!shelf[r][c]) {
        sound.buzz();
        void shake();
        say("Empty, choose another");
        return;
      }
      void vend(r, c);
    }
    function fall(g: Stock, x0: number, y0: number, x1: number, y1: number, spin: number) {
      return new Promise<void>((done) => {
        if (still) {
          g.setAttribute("transform", `translate(${x1} ${y1})`);
          sound.thud(1);
          done();
          return;
        }
        let y = y0;
        let v = 0;
        let a = 0;
        let bounces = 0;
        jobs.add((dt) => {
          v += 1000 * dt;
          y += v * dt;
          a += spin * dt;
          const f = Math.min(1, (y - y0) / (y1 - y0));
          let x = x0 + (x1 - x0) * f;
          if (y >= y1) {
            y = y1;
            x = x1;
            bounces++;
            sound.thud(bounces === 1 ? 1 : 0.35);
            a *= 0.3;
            spin *= -0.3;
            v = -v * 0.3;
            if (bounces >= 3 || v > -70) {
              g.setAttribute("transform", `translate(${x1} ${y1})`);
              done();
              return true;
            }
          }
          g.setAttribute("transform", `translate(${x} ${y}) rotate(${a})`);
          return false;
        });
      });
    }
    async function vend(r: number, c: number) {
      busy = true;
      credit = false;
      light(false);
      say(`Dispensing ${STOCK[r][c]}`);
      const g = shelf[r][c]!;
      const spot = freeTraySpot(c);
      shelf[r][c] = null;
      tray[spot] = g;
      g.trayAt = spot;
      g.classList.remove("hi");
      sound.motor(0.95);
      await tween(950, (_, p) => {
        coils[r][c].setAttribute("d", coilPath(r, c, p * 38));
        g.setAttribute("transform", `translate(${COL_X[c] + Math.sin(p * 80) * 0.8} ${ITEM_Y[r]})`);
      });
      coils[r][c].setAttribute("d", coilPath(r, c, 0));
      q("vm-tray").appendChild(g);
      sound.rattle(r);
      await fall(g, COL_X[c], ITEM_Y[r], COL_X[spot], TRAY_Y - 2, (Math.random() < 0.5 ? -1 : 1) * (r === 2 ? 22 : 30));
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `Take ${STOCK[r][c]} from the tray`);
      busy = false;
      idleText();
      coin.shown = true;
      coinG.style.display = "";
      placeCoin(COIN_HOME[0], COIN_HOME[1], 1);
      coinG.setAttribute("opacity", "0");
      void tween(400, (e) => coinG.setAttribute("opacity", String(e)));
      if (shelf.flat().every((x) => !x)) restockTimer = setTimeout(restock, 1300);
    }
    async function take(g: Stock) {
      if (g.leaving || busy) return;
      g.leaving = true;
      sound.take();
      const spot = g.trayAt!;
      const x = COL_X[spot];
      const y = TRAY_Y - 2;
      await tween(
        280,
        (e) => {
          g.setAttribute("transform", `translate(${x} ${y - 34 * e})`);
          g.setAttribute("opacity", String(1 - e));
        },
        ease,
      );
      const hadFocus = g.contains(document.activeElement);
      g.remove();
      tray[spot] = null;
      if (!disposed) setCollected((list) => [...list, STOCK[g.row][g.col]]);
      idleText();
      if (hadFocus) rootRef.current?.focus({ preventScroll: true });
    }
    async function restock() {
      busy = true;
      say("Restocking");
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const g = stockItem(r, c);
          g.setAttribute("opacity", "0");
          sound.tick(330 + (r * 3 + c) * 55);
          await tween(90, (e) => g.setAttribute("opacity", String(e)));
        }
      }
      busy = false;
      idleText();
    }

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "c" || (k === " " && e.target === root)) {
        e.preventDefault();
        void insert();
      } else if (k === "t") {
        const g = tray.find(Boolean);
        if (g) void take(g);
      } else if (/^[1-9]$/.test(k)) press(((+k - 1) / 3) | 0, (+k - 1) % 3);
    };

    /* main loop: tweens, idle coin bob and the blinking slot */
    let raf = 0;
    let last = 0;
    const loop = (ts: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (ts - last) / 1000 || 0);
      last = ts;
      for (const job of jobs) if (job(dt)) jobs.delete(job);
      if (!drag && !coinBusy && !credit && !busy && coin.shown && !still) {
        placeCoin(COIN_HOME[0], COIN_HOME[1] + Math.sin((ts / 1000) * 2.2) * 2.5, 1);
        slot.style.opacity = String(0.55 + 0.45 * Math.sin((ts / 1000) * 3));
      } else slot.style.opacity = credit ? "0.35" : "1";
      raf = requestAnimationFrame(loop);
    };

    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerup", onUp);
    svg.addEventListener("pointercancel", onUp);
    root.addEventListener("keydown", onKey);
    placeCoin(COIN_HOME[0], COIN_HOME[1], 1);
    idleText();
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(restockTimer);
      jobs.clear();
      svg.removeEventListener("pointermove", onMove);
      svg.removeEventListener("pointerup", onUp);
      svg.removeEventListener("pointercancel", onUp);
      root.removeEventListener("keydown", onKey);
      svg.innerHTML = "";
      sound.close();
      soundRef.current = null;
    };
  }, []);

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      aria-label="Vending machine stocked with skills. Drag the coin into the slot or press C, choose with keys 1 to 9 or the keypad, and press T to take the item from the tray."
      className="vm flex max-w-full select-none flex-col items-center gap-1.5 font-mono text-[13px] leading-normal outline-none"
    >
      <svg ref={svgRef} viewBox="0 0 440 700" role="group" aria-label="Isometric vending machine with a coin, a keypad and a tray" />
      <p aria-live="polite" className="m-0 min-h-[1.5em] tracking-[0.04em]">
        {status}
      </p>
      <p className="vm-dim m-0 px-[18px] text-center text-[12px]">Drag the coin into the slot, press a button, take what drops.</p>
      <button
        type="button"
        aria-pressed={soundOn}
        onClick={() => {
          const on = !soundOn;
          soundRef.current?.setEnabled(on);
          onSound(on);
          if (on) soundRef.current?.click();
        }}
        className="vm-sound cursor-pointer rounded-full border bg-transparent px-2.5 py-0.5 text-[11px]"
      >
        {soundOn ? "sound on" : "sound off"}
      </button>
      <button type="button" onClick={onReset} className="vm-sound cursor-pointer rounded-full border bg-transparent px-2.5 py-0.5 text-[11px]">
        reset machine
      </button>
      <p className="vm-dim m-0 mt-1 min-h-[1.5em] max-w-[440px] text-center text-[11px]">
        {collected.length ? `Collected (${collected.length}): ${collected.join(", ")}` : " "}
      </p>
    </div>
  );
}
