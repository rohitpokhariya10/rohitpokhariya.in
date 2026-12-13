"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { OPEN_COMMAND_MENU } from "./commandEvents";

const CommandMenu = dynamic(() => import("./CommandMenu").then((m) => m.CommandMenu), { ssr: false });

export function CommandMenuHost() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback((trigger?: HTMLElement | null) => {
    returnFocus.current = trigger ?? (document.activeElement as HTMLElement | null);
    setLoaded(true);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) setOpen(false);
        else show();
      }
    };
    const onOpen = (e: Event) => show((e as CustomEvent<{ trigger: HTMLElement | null }>).detail?.trigger);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_MENU, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_MENU, onOpen);
    };
  }, [open, show]);

  const close = useCallback(() => {
    setOpen(false);
    const el = returnFocus.current;
    if (el && document.contains(el)) requestAnimationFrame(() => el.focus());
  }, []);

  return loaded ? <CommandMenu open={open} onClose={close} /> : null;
}
