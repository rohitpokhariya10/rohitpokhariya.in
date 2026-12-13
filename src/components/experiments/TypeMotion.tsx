"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type MatterNS from "matter-js";
import { prefersReducedMotion } from "@/lib/motion";
import { STICKERS } from "./typeStickers";

/**
 * Rohit Type Motion: stickers are dealt around a loading ring, fly into the
 * letters of the name, and then the letters swap to stickers as you move over
 * them. Five modes: Lens, Pop, Wave, Sticker and Burst (thrown with Matter.js).
 */

export const WORD = "Rohit Pokhariya";
export const MODES = ["Lens", "Pop", "Wave", "Sticker", "Burst"] as const;
const OWN = [...WORD].map((_, i) => i % STICKERS.length);
const BURST = 4;
const MAX_PARTICLES = 40;
const EDGE = "drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff)";
const MIN_LOAD = 2.0;
const HOLD = 0.35;
const FLY = 0.7;
const STAGGER = 0.045;

type Phase = "hold" | "wait" | "fly" | "live";
interface Letter {
  i: number;
  ch: string;
  slot: HTMLElement;
  glyph: HTMLElement;
  thing: HTMLElement;
  a: number;
  v: number;
  sticker: number;
  rot: number;
  popUntil: number;
  stuck: boolean;
  tilt: number;
  ox: number;
  oy: number;
  filter: string;
  phase: Phase;
  flyAt: number;
  fx: number;
  fy: number;
  s0: number;
  hot: boolean;
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const easeBack = (u: number) => 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2);
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const randInt = (n: number) => Math.floor(Math.random() * n);

/* ------------------------------------------------------------- sound (opt-in) */
const PENT = [0, 2, 4, 7, 9];
const pent = (k: number, base = 262) => base * Math.pow(2, (PENT[k % 5] + 12 * Math.floor(k / 5)) / 12);

function createSfx() {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let enabled = false;
  const stamps: Record<string, number> = {};
  const gate = (key: string, ms: number) => {
    const n = performance.now();
    if (n - (stamps[key] ?? 0) < ms) return false;
    stamps[key] = n;
    return true;
  };
  const unlock = () => {
    if (!enabled) return;
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp);
      comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume();
  };
  const ready = () => enabled && !!ctx && !!master && ctx.state === "running";
  const tone = (f0: number, o: { to?: number; dur: number; vol: number; type?: OscillatorType; delay?: number }) => {
    if (!ready()) return;
    const c = ctx!;
    const t = c.currentTime + (o.delay ?? 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.type ?? "sine";
    osc.frequency.setValueAtTime(f0, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g).connect(master!);
    osc.start(t);
    osc.stop(t + o.dur + 0.03);
  };
  const noise = (o: { dur: number; vol: number; f0: number; f1: number; q?: number; type?: BiquadFilterType; delay?: number }) => {
    if (!ready()) return;
    const c = ctx!;
    const t = c.currentTime + (o.delay ?? 0);
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = o.type ?? "bandpass";
    f.Q.value = o.q ?? 1;
    f.frequency.setValueAtTime(o.f0, t);
    f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), t + Math.min(0.02, o.dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f).connect(g).connect(master!);
    src.start(t);
    src.stop(t + o.dur + 0.05);
  };
  return {
    setEnabled(on: boolean) {
      enabled = on;
      if (on) unlock();
    },
    unlock,
    dispose() {
      void ctx?.close();
      ctx = null;
      master = null;
      noiseBuf = null;
    },
    tick: (k: number) => tone(pent(k, 262), { type: "triangle", dur: 0.14, vol: 0.13 }),
    whoosh: () => noise({ dur: 0.55, vol: 0.1, f0: 300, f1: 3200, q: 0.8 }),
    land(i: number) {
      const f = pent(i, 330);
      tone(f * 1.4, { to: f, dur: 0.13, vol: 0.12 });
      noise({ dur: 0.03, vol: 0.03, f0: 2000, f1: 4000, type: "highpass" });
    },
    hover(i: number, vol = 1) {
      if (!gate("hover", 28)) return;
      const f = pent(i, 392);
      tone(f, { to: f * 1.25, dur: 0.1, vol: 0.07 * vol });
    },
    pop(i: number) {
      if (!gate("pop", 40)) return;
      const f = pent(i, 330);
      tone(f * 0.6, { to: f * 1.5, dur: 0.1, vol: 0.14 });
    },
    stick(on: boolean) {
      if (on) {
        tone(200, { to: 80, dur: 0.14, vol: 0.28 });
        noise({ dur: 0.05, vol: 0.08, f0: 3000, f1: 1500, type: "highpass" });
      } else {
        noise({ dur: 0.16, vol: 0.07, f0: 800, f1: 4000, q: 2 });
        tone(500, { to: 900, dur: 0.08, vol: 0.05 });
      }
    },
    toss(delay = 0) {
      noise({ dur: 0.25, vol: 0.12, f0: 1200, f1: 200, type: "lowpass", delay });
      tone(240, { to: 60, dur: 0.22, vol: 0.22, delay });
    },
    hit(v: number) {
      if (!gate("hit", 45)) return;
      const vol = clamp(v * 0.02, 0.02, 0.18);
      tone(150 + Math.random() * 60, { to: 60, dur: 0.09, vol });
      noise({ dur: 0.04, vol: vol * 0.4, f0: 2500, f1: 1200 });
    },
    click: (i: number) => tone(500 + i * 110, { type: "square", dur: 0.05, vol: 0.04 }),
  };
}
type Sfx = ReturnType<typeof createSfx>;

/* ------------------------------------------------------------- component */
export function TypeMotion() {
  const nameRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(0);
  const lettersRef = useRef<Letter[]>([]);
  const sfxRef = useRef<Sfx | null>(null);
  const [mode, setModeState] = useState(0);
  const [run, setRun] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const setMode = (i: number, quiet = false) => {
    modeRef.current = i;
    setModeState(i);
    lettersRef.current.forEach((s) => {
      s.stuck = false;
      s.hot = false;
    });
    if (!quiet) sfxRef.current?.click(i);
  };

  useEffect(() => {
    const sfx = createSfx();
    sfxRef.current = sfx;
    return () => {
      sfx.dispose();
      sfxRef.current = null;
    };
  }, []);

  useEffect(() => {
    sfxRef.current?.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    const nameEl = nameRef.current;
    const wordEl = wordRef.current;
    const cap = capRef.current;
    const countEl = countRef.current;
    const ringEl = ringRef.current;
    const burstLayer = burstRef.current;
    if (!nameEl || !wordEl || !cap || !countEl || !ringEl || !burstLayer) return;
    const sfx = () => sfxRef.current;
    const still = prefersReducedMotion();
    const slots = Array.from(wordEl.querySelectorAll<HTMLElement>(".tm-slot"));
    const rings = Array.from(ringEl.children) as HTMLElement[];
    const N = rings.length;
    const art = (k: number) => rings[k].firstElementChild!.cloneNode(true);
    const paint = (s: Letter) => s.thing.replaceChildren(art(s.sticker));
    const setSticker = (s: Letter, k: number) => {
      s.sticker = k;
      paint(s);
    };

    const L: Letter[] = slots.map((slot, i) => {
      const s: Letter = {
        i,
        ch: WORD[i],
        slot,
        glyph: slot.children[0] as HTMLElement,
        thing: slot.children[1] as HTMLElement,
        a: 0,
        v: 0,
        sticker: OWN[i],
        rot: 0,
        popUntil: 0,
        stuck: false,
        tilt: 0,
        ox: 0,
        oy: 0,
        filter: "",
        phase: still ? "live" : "hold",
        flyAt: 0,
        fx: 0,
        fy: 0,
        s0: 1,
        hot: false,
      };
      paint(s);
      s.glyph.style.transform = still ? "" : "scale(0)";
      s.thing.style.filter = "";
      s.thing.style.transform = "translate3d(-50%,-50%,0) scale(0)";
      return s;
    });
    lettersRef.current = L;
    rings.forEach((r) => (r.style.visibility = still ? "hidden" : "visible"));
    cap.classList.remove("show");
    countEl.textContent = "0";
    countEl.style.opacity = still ? "0" : "1";

    let fs = 100;
    const fit = () => {
      wordEl.style.fontSize = "100px";
      const natural = wordEl.scrollWidth || 600;
      fs = Math.min((innerWidth * 0.67 * 100) / natural, innerHeight * 0.42);
      wordEl.style.fontSize = `${fs}px`;
    };
    fit();

    /* Burst physics, loaded on demand */
    let M: typeof MatterNS | null = null;
    let engine: MatterNS.Engine | null = null;
    let walls: MatterNS.Body[] = [];
    const particles: { body: MatterNS.Body; item: HTMLSpanElement }[] = [];
    const placeWalls = () => {
      if (!M || !engine) return;
      const W = innerWidth;
      const H = innerHeight;
      const T = 400;
      const dims = [
        [W / 2, H + T / 2, W * 3, T],
        [-T / 2, H / 2, T, H * 3],
        [W + T / 2, H / 2, T, H * 3],
      ];
      walls.forEach((b, k) => {
        const [x, y, w, h] = dims[k];
        M!.Body.setVertices(b, M!.Bodies.rectangle(x, y, w, h).vertices);
        M!.Body.setPosition(b, { x, y });
      });
    };
    const onHit = (e: { pairs: { bodyA: MatterNS.Body; bodyB: MatterNS.Body }[] }) => {
      let v = 0;
      e.pairs.forEach((p) => (v = Math.max(v, p.bodyA.speed, p.bodyB.speed)));
      if (v > 1.2) sfx()?.hit(v);
    };
    let disposed = false;
    if (!still) {
      void import("matter-js").then((mod) => {
        if (disposed) return;
        M = (mod.default ?? mod) as typeof MatterNS;
        engine = M.Engine.create();
        engine.gravity.y = 1.1;
        walls = [0, 1, 2].map(() => M!.Bodies.rectangle(0, 0, 1, 1, { isStatic: true }));
        M.World.add(engine.world, walls);
        placeWalls();
        M.Events.on(engine, "collisionStart", onHit);
      });
    }
    const removeParticle = (p: { body: MatterNS.Body; item: HTMLSpanElement }) => {
      if (M && engine) M.World.remove(engine.world, p.body);
      p.item.remove();
    };

    let px = -9999;
    let py = -9999;
    let lastMove = 0;
    let prev = 0;
    let raf = 0;
    let lastCount = -1;
    const t0 = performance.now();
    const dealt: (number | undefined)[] = [];
    let doneAt: number | null = still ? -10 : null;
    let handed = still;

    const burst = () => {
      const live = L.filter((s) => s.phase === "live" && s.ch !== " ").map((s) => {
        const r = s.slot.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        return { s, cx, cy, dx: cx - px, dy: cy - py, d: Math.hypot(cx - px, cy - py) };
      });
      if (!live.length) return;
      const reach = Math.max(fs * 1.8, Math.min(...live.map((o) => o.d)) + 1);
      live
        .filter((o) => o.d <= reach)
        .forEach(({ s, cx, cy, dx, d }, n) => {
          sfx()?.toss(n * 0.03);
          s.a = 1;
          s.v = 0;
          if (!M || !engine) return;
          const k = Math.max(0.3, 1 - d / reach);
          let ux = dx / (d || 1);
          if (d < 4) ux = Math.cos(Math.random() * Math.PI * 2);
          const item = document.createElement("span");
          item.className = "tm-burst-item";
          item.style.setProperty("--burst-size", `${fs * 0.8}px`);
          item.append(art(s.sticker));
          burstLayer.append(item);
          const body = M.Bodies.circle(cx, cy, fs * 0.36, { restitution: 0.45, friction: 0.5, frictionAir: 0.01 });
          const u = fs / 60;
          M.Body.setVelocity(body, { x: ux * u * (1.5 + 2.5 * k) + (Math.random() - 0.5) * u, y: -u * (1.8 + 2 * Math.random()) });
          M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
          M.World.add(engine.world, body);
          particles.push({ body, item });
          if (particles.length > MAX_PARTICLES) removeParticle(particles.shift()!);
        });
    };

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      lastMove = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      sfx()?.unlock();
      onMove(e);
      if ((e.target as Element | null)?.closest(".tm-modes,.tm-top")) return;
      const m = modeRef.current;
      if (m === BURST) return burst();
      if (m !== 3) return;
      L.forEach((s) => {
        if (s.phase !== "live" || s.ch === " ") return;
        const r = s.slot.getBoundingClientRect();
        if (Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py) < fs * 0.5) {
          s.stuck = !s.stuck;
          s.tilt = (Math.random() - 0.5) * 30;
          setSticker(s, s.stuck ? randInt(STICKERS.length) : OWN[s.i]);
          sfx()?.stick(s.stuck);
        }
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      sfx()?.unlock();
      if (e.key >= "1" && e.key <= "5") {
        setMode(+e.key - 1);
        return;
      }
      const c = e.key.toUpperCase();
      if (c.length !== 1 || c === " ") return;
      L.forEach((s) => {
        if (s.ch.toUpperCase() === c && s.phase === "live") {
          setSticker(s, (s.sticker + 1 + randInt(STICKERS.length - 1)) % STICKERS.length);
          s.popUntil = performance.now() + 900;
          sfx()?.pop(s.i);
        }
      });
    };
    const onUp = () => sfx()?.unlock();
    const onResize = () => {
      fit();
      placeWalls();
    };
    addEventListener("resize", onResize);
    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("keydown", onKey);

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.033, (now - (prev || now)) / 1000);
      prev = now;
      const t = (now - t0) / 1000;
      const m = modeRef.current;

      if (m === BURST && M && engine) M.Engine.update(engine, dt * 1000);
      else while (particles.length) removeParticle(particles.pop()!);
      particles.forEach(({ body, item }) => {
        item.style.transform = `translate3d(${body.position.x - fs * 0.4}px,${body.position.y - fs * 0.4}px,0) rotate(${body.angle}rad)`;
      });

      /* loader ring: stickers are dealt one by one with the counter */
      if (!still) {
        const p = clamp(t / MIN_LOAD, 0, 1);
        if (p >= 1 && doneAt === null) doneAt = t;
        const base = Math.min(innerWidth, innerHeight) * 0.3;
        const size = base * 0.34;
        const spin = (t * 12 * Math.PI) / 180;
        const R = base * (0.62 + 0.38 * p);
        rings.forEach((el, k) => {
          if (dealt[k] == null && p * N > k) {
            dealt[k] = t;
            sfx()?.tick(k);
          }
          const dk = dealt[k];
          let sc = dk == null ? 0 : easeBack(clamp((t - dk) / 0.3, 0, 1));
          if (handed && doneAt !== null) sc *= 1 - clamp((t - (doneAt + HOLD) - 0.1) / 0.4, 0, 1);
          const ang = -Math.PI / 2 + (k / N) * Math.PI * 2 + spin;
          el.style.fontSize = `${size}px`;
          el.style.transform = `translate3d(calc(-50% + ${Math.cos(ang) * R}px),calc(-50% + ${Math.sin(ang) * R}px),0) scale(${Math.max(0, sc)})`;
        });
        const cu = doneAt === null ? 0 : clamp((t - doneAt - 0.1) / 0.3, 0, 1);
        countEl.style.opacity = String(1 - cu);
        countEl.style.transform = `translate(-50%,calc(-50% - ${cu * 24}px))`;
        const count = Math.round(p * 100);
        if (count !== lastCount) {
          lastCount = count;
          countEl.textContent = String(count);
        }
        /* hand-off: each letter starts its sticker exactly on its ring item */
        if (!handed && doneAt !== null && t >= doneAt + HOLD) {
          handed = true;
          sfx()?.whoosh();
          L.forEach((s, i) => {
            const rr = rings[OWN[i]].getBoundingClientRect();
            const r = s.slot.getBoundingClientRect();
            s.fx = rr.left + rr.width / 2 - (r.left + r.width / 2);
            s.fy = rr.top + rr.height / 2 - (r.top + r.height / 2);
            s.s0 = rr.width / (fs * 0.8) || 0.3;
            s.flyAt = t + i * STAGGER;
            s.phase = "wait";
          });
        }
      }

      /* idle ghost pointer */
      if (!still && now - lastMove > 3500 && L.every((s) => s.phase === "live")) {
        const r = wordEl.getBoundingClientRect();
        px = r.left + r.width / 2 + Math.sin(t * 0.7) * r.width * 0.4;
        py = r.top + r.height / 2 + Math.cos(t * 1.1) * fs * 0.35;
      }
      const active = now - lastMove <= 3500;
      let best = -1;
      let bestA = 0.45;

      L.forEach((s, i) => {
        if (s.phase !== "live") {
          let sc = 0;
          if (s.phase === "wait" && t >= s.flyAt) {
            s.phase = "fly";
            rings[OWN[i]].style.visibility = "hidden";
          }
          if (s.phase === "fly") {
            const u = clamp((t - s.flyAt) / FLY, 0, 1);
            const e = easeInOut(u);
            s.ox = s.fx * (1 - e);
            s.oy = s.fy * (1 - e) - Math.sin(Math.PI * u) * fs * 0.25;
            sc = s.s0 + (1 - s.s0) * e;
            if (u >= 1) {
              s.phase = "live";
              s.a = 1;
              s.v = 0;
              s.ox = s.oy = 0;
              sfx()?.land(i);
              lastMove = now;
            }
          }
          if (s.phase !== "live") {
            s.glyph.style.transform = "scale(0)";
            s.thing.style.transform = `translate3d(calc(-50% + ${s.ox}px),calc(-50% + ${s.oy}px),0) scale(${sc})`;
            return;
          }
        }
        const r = s.slot.getBoundingClientRect();
        const dx = r.left + r.width / 2 - px;
        const dy = r.top + r.height / 2 - py;
        const d = Math.hypot(dx, dy);
        let tg = 0;
        let lean = 0;
        if (s.ch === " ") tg = 0;
        else if (m === 0) {
          tg = smooth(1.15 - d / (fs * 1.1));
          lean = clamp(-dx / fs, -1, 1) * 22;
        } else if (m === 1) {
          if (d < fs * 0.45 && now > s.popUntil) {
            s.popUntil = now + 900;
            setSticker(s, (s.sticker + 1) % STICKERS.length);
            if (active) sfx()?.pop(i);
          }
          tg = now < s.popUntil ? 1 : 0;
        } else if (m === 2) {
          const dir = px > innerWidth / 2 ? 1 : -1;
          tg = still ? 0 : Math.pow(Math.max(0, Math.sin(i * 0.9 - dir * t * 3.2)), 3);
        } else if (m === 3) {
          tg = s.stuck ? 1 : 0;
          lean = s.tilt;
        }
        if (s.popUntil > now && m !== 1) tg = Math.max(tg, 1);
        const isHot = (m === 0 || m === 2) && tg > 0.6;
        if (isHot && !s.hot && active) sfx()?.hover(i, m === 2 ? 0.5 : 1);
        s.hot = isHot;
        s.rot = lean;

        if (still) {
          s.a = tg;
          s.v = 0;
        } else {
          s.v += ((tg - s.a) * 240 - s.v * 19) * dt;
          s.a += s.v * dt;
        }
        const g = clamp(1 - s.a, 0, 1.3);
        const o = m === BURST ? 0 : Math.max(0, s.a);
        s.glyph.style.transform = still && s.a === 0 ? "" : `translate3d(0,${-s.a * fs * 0.04}px,0) scale(${g})`;
        s.thing.style.transform = `translate3d(-50%,-50%,0) rotate(${s.rot}deg) scale(${o})`;
        const f = m === 3 || s.stuck ? EDGE : "";
        if (s.filter !== f) {
          s.filter = f;
          s.thing.style.filter = f;
        }
        if (o > bestA && (m < 2 || m === 3)) {
          bestA = o;
          best = i;
        }
      });

      if (best >= 0) {
        const s = L[best];
        const r = s.slot.getBoundingClientRect();
        cap.textContent = STICKERS[s.sticker].cap;
        cap.style.left = `${r.left + r.width / 2}px`;
        cap.style.top = `${r.bottom + fs * 0.06}px`;
        cap.classList.add("show");
      } else cap.classList.remove("show");
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      while (particles.length) removeParticle(particles.pop()!);
      if (M && engine) {
        M.Events.off(engine, "collisionStart", onHit);
        M.World.clear(engine.world, false);
        M.Engine.clear(engine);
      }
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("keydown", onKey);
    };
  }, [run]);

  return (
    <div className="tm" role="application" aria-label={`Rohit Type Motion, ${MODES[mode].toLowerCase()} mode. Move over the letters, press 1 to 5 to switch the effect, or type a letter of the name to change its sticker.`}>
      <h1 className="sr-only">Rohit Type Motion</h1>
      <div className="tm-top">
        <Link href="/experiments" className="tm-back">
          <span aria-hidden="true">←</span> RP
          <span className="sr-only"> · back to experiments</span>
        </Link>
        <span className="tm-title">
          Type motion <i>Move over the letters</i>
        </span>
        <span className="tm-top-r">
          <button type="button" className={soundOn ? "" : "off"} aria-pressed={soundOn} onClick={() => setSoundOn((on) => !on)}>
            {soundOn ? "Sound on" : "Sound off"}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRun((r) => r + 1);
            }}
          >
            Replay
          </button>
        </span>
      </div>
      <p className="sr-only">{WORD}</p>
      <div className="tm-name" ref={nameRef} aria-hidden="true">
        <span className="tm-word" ref={wordRef}>
          {[...WORD].map((ch, i) => (
            <span className={`tm-slot${ch === " " ? " tm-space" : ""}`} key={i}>
              <span className="tm-glyph">{ch}</span>
              <span className="tm-obj" />
            </span>
          ))}
        </span>
      </div>
      <div className="tm-ring" ref={ringRef} aria-hidden="true">
        {STICKERS.map((s) => (
          <span className="tm-ri" key={s.name} dangerouslySetInnerHTML={{ __html: s.svg }} />
        ))}
      </div>
      <div className="tm-burst-layer" ref={burstRef} aria-hidden="true" />
      <div className="tm-count" ref={countRef} aria-hidden="true">
        0
      </div>
      <div className="tm-cap" ref={capRef} aria-hidden="true" />
      <ul className="sr-only">
        {STICKERS.map((s) => (
          <li key={s.name}>{s.cap}</li>
        ))}
      </ul>
      <div className="tm-modes" role="group" aria-label="Effects">
        {MODES.map((label, i) => (
          <button
            key={label}
            type="button"
            className={i === mode ? "on" : ""}
            aria-pressed={i === mode}
            onClick={(e) => {
              e.stopPropagation();
              setMode(i);
            }}
          >
            {i + 1} {label}
          </button>
        ))}
      </div>
    </div>
  );
}
