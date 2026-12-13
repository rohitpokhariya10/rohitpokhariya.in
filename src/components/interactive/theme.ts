export type Theme = "light" | "dark";
export const THEME_KEY = "theme";

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage blocked: theme still applies for this page */
  }
  window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
}

/** Circular reveal from the trigger point when View Transitions are available. */
export function switchTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.style.setProperty("--theme-x", `${origin?.x ?? window.innerWidth / 2}px`);
  root.style.setProperty("--theme-y", `${origin?.y ?? window.innerHeight / 2}px`);
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduce) doc.startViewTransition(() => applyTheme(next));
  else applyTheme(next);
}

/** Inline, render-blocking script: applies the stored theme before first paint. Light is the default. */
export const themeBootScript = `(function(){try{var d=document.documentElement;var t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t="light";d.classList.remove("light","dark");d.classList.add(t,"js");var rmSite=null;try{rmSite=localStorage.getItem("reduce-motion")}catch(e){}if(rmSite==="1")d.classList.add("reduce-motion");var rm=rmSite==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches;var seen=null;try{seen=sessionStorage.getItem("bp-seen")}catch(e){seen="1"}if(!rm&&seen!=="1"&&!location.hash&&location.pathname==="/"){d.classList.add("bp-pending");setTimeout(function(){d.classList.remove("bp-pending")},7000)}}catch(e){}})();`;
