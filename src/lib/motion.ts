export const MOTION_KEY = "reduce-motion";

/** True when the OS asks for reduced motion or the visitor turned motion off on this site. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("reduce-motion")
  );
}

export function setReducedMotion(on: boolean) {
  document.documentElement.classList.toggle("reduce-motion", on);
  try {
    localStorage.setItem(MOTION_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("motionchange", { detail: on }));
}
