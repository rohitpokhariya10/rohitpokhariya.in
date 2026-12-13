"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";

/**
 * Decorative blueprint overlay drawn from the real, already-rendered page:
 * labelled wireframes at the measured rects, a rising percentage, ghost
 * typography, then a sheet wipe. Runs once per session on a hard load of "/",
 * skips for reduced motion and direct hashes, and always removes itself.
 */

type Kind = "media" | "text" | "btn" | "card";
interface Item {
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  text?: string;
  style?: CSSProperties;
  pad?: { l: number; t: number; r: number };
  radius?: string;
}

const DURATION = 2400;
const TEXT_AT = 88;
const BOX_SPAN = 74;
const HOLD_MS = 350;
const WIPE_MS = 1100;
const MAX_ITEMS = 60;

function measure(): Item[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const items: Item[] = [];
  const n = { copy: 0, nav: 0, btn: 0 };
  const pad2 = (v: number) => String(v).padStart(2, "0");
  const textStyle = (cs: CSSStyleDeclaration): CSSProperties => ({
    fontFamily: cs.fontFamily,
    fontSize: cs.fontSize,
    fontWeight: cs.fontWeight as CSSProperties["fontWeight"],
    lineHeight: cs.lineHeight,
    letterSpacing: cs.letterSpacing,
    textAlign: cs.textAlign as CSSProperties["textAlign"],
  });
  const padOf = (cs: CSSStyleDeclaration) => ({
    l: parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth),
    t: parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth),
    r: parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth),
  });

  const walk = (el: Element) => {
    if (items.length >= MAX_ITEMS) return;
    if (el.closest(".bp-root")) return;
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
    const tag = el.tagName.toLowerCase();
    if (["script", "style", "noscript", "path", "defs", "rect", "pattern", "g"].includes(tag)) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) return;
    if (el.classList.contains("sr-only")) return;
    const r = el.getBoundingClientRect();
    const box = r.width >= 2 && r.height >= 2;
    if (box && (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw)) return;

    if (box && (tag === "img" || tag === "canvas" || (tag === "svg" && r.width >= 60))) {
      const wide = r.width > r.height * 2.2 && r.width > 300;
      items.push({ kind: "media", x: r.left, y: r.top, w: r.width, h: r.height, label: wide ? "BANNER" : r.width >= 60 ? "AVATAR" : "ICON", radius: cs.borderRadius });
      return;
    }
    if (box && tag === "svg") {
      if (r.width >= 10) items.push({ kind: "media", x: r.left, y: r.top, w: r.width, h: r.height, label: "ICON", radius: "4px" });
      return;
    }
    const isBtn = tag === "button";
    const isLink = tag === "a" && r.height < 90;
    if (box && (isBtn || isLink) && r.height < 100) {
      const text = (el as HTMLElement).innerText?.trim();
      const bordered = parseFloat(cs.borderTopWidth) > 0 || cs.backgroundColor !== "rgba(0, 0, 0, 0)";
      const label = !text ? "ICON" : isLink && !bordered ? `NAV ${pad2(++n.nav)}` : `BTN ${pad2(++n.btn)}`;
      items.push({ kind: isLink && !bordered ? "text" : "btn", x: r.left, y: r.top, w: r.width, h: r.height, label, text, style: textStyle(cs), pad: padOf(cs), radius: cs.borderRadius });
      return;
    }
    let own = "";
    el.childNodes.forEach((c) => {
      if (c.nodeType === 3) own += c.textContent ?? "";
    });
    if (box && own.trim() && el instanceof HTMLElement) {
      const label = tag === "h1" ? "TITLE" : /^h[2-6]$/.test(tag) ? tag.toUpperCase() : `COPY ${pad2(++n.copy)}`;
      items.push({ kind: "text", x: r.left, y: r.top, w: r.width, h: r.height, label, text: el.innerText.trim(), style: textStyle(cs), pad: padOf(cs) });
      return;
    }
    Array.from(el.children).forEach(walk);
  };
  const header = document.querySelector("header");
  if (header) walk(header);
  const main = document.querySelector("main");
  if (main) walk(main);
  items.sort((a, b) => a.y - b.y || a.x - b.x);
  return items;
}

export function BlueprintIntro() {
  const [run, setRun] = useState(false);
  const [phase, setPhase] = useState<"load" | "wipe" | "done">("load");
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const frozen = useRef(false);
  const timers = useRef<number[]>([]);

  // decide synchronously before paint whether the boot script queued the intro
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("bp-pending")) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must flip before first paint to avoid a flash
    setRun(true);
  }, []);

  const finish = useCallback(() => {
    document.documentElement.classList.remove("bp-pending");
    try {
      sessionStorage.setItem("bp-seen", "1");
    } catch {
      /* ignore */
    }
    setPhase("done");
  }, []);

  const skip = useCallback(() => {
    setPhase((p) => (p === "load" ? "wipe" : p));
  }, []);

  // measure after fonts settle, a few times while things load
  useEffect(() => {
    if (!run) return;
    document.documentElement.classList.remove("bp-pending");
    const doMeasure = () => {
      if (!frozen.current) setItems(measure());
    };
    document.fonts?.ready.then(doMeasure).catch(doMeasure);
    timers.current.push(...[150, 600, 1200].map((t) => window.setTimeout(doMeasure, t)));
    // hard safety net: never keep the overlay longer than this
    timers.current.push(window.setTimeout(finish, DURATION + HOLD_MS + WIPE_MS + 2500));
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") skip();
      if ([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) e.preventDefault();
    };
    const stop = (e: Event) => e.preventDefault();
    window.addEventListener("keydown", keys, true);
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    const t = timers.current;
    return () => {
      t.forEach(clearTimeout);
      window.removeEventListener("keydown", keys, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [run, finish, skip]);

  // progress driver
  useEffect(() => {
    if (!run || phase !== "load") return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const loaded = document.readyState === "complete";
      const p = Math.min(Math.floor(eased * 100), loaded ? 100 : 92);
      setProgress(p);
      frozen.current = p >= TEXT_AT - 4;
      if (p >= 100) {
        timers.current.push(window.setTimeout(() => setPhase("wipe"), HOLD_MS));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, phase]);

  useEffect(() => {
    if (phase !== "wipe") return;
    const t = window.setTimeout(finish, WIPE_MS + 100);
    return () => clearTimeout(t);
  }, [phase, finish]);

  const col = useMemo(() => {
    if (!run || typeof document === "undefined") return null;
    const frame = document.querySelector("main .max-w-\\[760px\\]");
    if (!frame) return null;
    const r = frame.getBoundingClientRect();
    return { l: r.left, r: r.right };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, items]);

  if (!run || phase === "done") return null;
  const textPhase = progress >= TEXT_AT;
  const last = Math.max(items.length - 1, 1);

  return (
    <div className={`bp-root ${phase === "wipe" ? "bp-wipe" : ""} ${textPhase ? "bp-text" : ""}`} data-testid="blueprint-intro">
      <div className="bp-sheet" aria-hidden="true" onClick={skip}>
        {col && (
          <>
            <div className="bp-guide" style={{ left: col.l }} />
            <div className="bp-guide" style={{ left: col.r - 1 }} />
          </>
        )}
        <span className="bp-pct">{String(progress).padStart(3, "0")}%</span>
        <span className="bp-note" style={{ left: 18, bottom: 16 }}>
          sheet 01 · rohit · setting out
        </span>
        <span className="bp-note" style={{ right: 18, bottom: 16 }}>
          issue 01 · {Math.round(col ? col.r - col.l : 0)}px column
        </span>
        {items.map((it, i) => {
          const on = progress >= 4 + (i / last) * (BOX_SPAN - 4);
          const p = it.pad ?? { l: 0, t: 0, r: 0 };
          return (
            <div key={`${i}-${it.label}`}>
              <div className={`bp-box ${it.kind} ${on ? "on" : ""}`} style={{ left: it.x, top: it.y, width: it.w, height: it.h, ["--r" as string]: it.radius ?? "0px" }}>
                <div className="fill" />
                {it.kind === "media" && (
                  <svg className="cross" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M0 0 L100 100 M100 0 L0 100" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                {it.w >= 56 && it.h >= 14 && <span className="bp-chip lab">{it.label}</span>}
                {it.text && (
                  <div
                    className={`ghost ${it.kind === "btn" ? "center" : ""}`}
                    style={{ ...it.style, left: p.l, top: p.t, width: Math.max(0, it.w - p.l - p.r), height: it.kind === "btn" ? it.h - p.t * 2 : undefined }}
                  >
                    {it.text}
                  </div>
                )}
              </div>
              {it.kind === "text" && it.w >= 300 && it.h >= 20 && (
                <div className={`bp-dim ${on ? "on" : ""}`} style={{ left: it.x, top: it.y + it.h + 7, width: it.w }}>
                  <span className="bp-chip">{Math.round(it.w)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="bp-edge" aria-hidden="true" />
      {phase === "load" && (
        <button type="button" className="bp-skip" onClick={skip}>
          Skip intro
        </button>
      )}
    </div>
  );
}
