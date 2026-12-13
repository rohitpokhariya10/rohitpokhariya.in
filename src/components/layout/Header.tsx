"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { navLinks, profile } from "@/data/portfolio";
import { ThemeSwitch } from "@/components/interactive/ThemeSwitch";
import { openCommandMenu } from "@/components/interactive/commandEvents";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openedFor, setOpenedFor] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // close the drawer whenever the route changes
  if (open && openedFor !== pathname) {
    setOpen(false);
    setOpenedFor(pathname);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => window.matchMedia("(min-width: 640px)").matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? "mt-2 w-[763px] max-w-[calc(100%-24px)] border border-line bg-bg/90 shadow-2xl backdrop-blur-md"
            : "mt-0 w-full border-b border-line bg-bg/85 backdrop-blur-md"
        }`}
      >
        <div className="relative mx-auto flex w-full max-w-[760px] items-center justify-between border-x border-dashed border-line px-6 py-4 sm:px-8">
          <Link
            href="/"
            className="font-serif text-xl tracking-wide text-fg transition-opacity hover:opacity-80"
            aria-label={`${profile.name}, home`}
          >
            {profile.brand}
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 text-[13px] text-muted sm:flex">
            {navLinks.map(({ label, href }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative transition-colors hover:text-fg ${active ? "font-semibold text-fg" : ""}`}
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 left-0 h-px w-full bg-current transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100 ${
                      active ? "origin-left scale-x-100" : "origin-right scale-x-0"
                    }`}
                  />
                </Link>
              );
            })}
            <button
              type="button"
              onClick={(e) => openCommandMenu(e.currentTarget)}
              aria-label="Open command menu"
              aria-keyshortcuts="Meta+K Control+K"
              className="grid size-7 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors hover:text-fg"
            >
              <Search className="size-3.5" aria-hidden="true" />
            </button>
            <ThemeSwitch />
          </nav>

          <div className="flex items-center gap-3 sm:hidden">
            <button
              type="button"
              onClick={(e) => openCommandMenu(e.currentTarget)}
              aria-label="Open command menu"
              className="grid size-8 cursor-pointer place-items-center rounded-full border border-line text-muted hover:text-fg"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <ThemeSwitch size="md" />
            <button
              ref={toggleRef}
              type="button"
              onClick={() => {
                setOpenedFor(pathname);
                setOpen((o) => !o);
              }}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-8 cursor-pointer place-items-center rounded-full border border-line text-muted hover:text-fg"
            >
              {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          ref={menuRef}
          hidden={!open}
          className="absolute left-0 top-full z-50 w-full border-b border-line bg-bg shadow-lg sm:hidden fade-in"
        >
          <nav aria-label="Mobile" className="flex flex-col space-y-4 px-6 py-6 font-serif text-lg">
            {navLinks.map(({ label, href }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 border-b border-dashed border-line pb-2.5 transition-colors ${
                    active ? "font-semibold text-fg" : "text-muted"
                  }`}
                >
                  <span aria-hidden="true" className={`size-1.5 rounded-full bg-fg ${active ? "opacity-100" : "opacity-0"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <div aria-hidden="true" className="h-16" />
    </>
  );
}
