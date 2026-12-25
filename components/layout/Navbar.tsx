"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { nav, org } from "@/lib/site";
import { ScrollProgress, useScrolled } from "@/components/motion/scroll";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const menuItem = {
  closed: { opacity: 0, y: 18 },
  open: { opacity: 1, y: 0 },
};

export default function Navbar() {
  const scrolled = useScrolled(60);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const firstLink = dialogRef.current?.querySelector<HTMLElement>("a[href]");
    firstLink?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      else menuButtonRef.current?.focus();
    };
  }, [open]);

  const motionDuration = reduceMotion ? 0 : 0.32;

  return (
    <>
      <ScrollProgress />
      <header
        className={`site-header fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || open
            ? "glass border-b border-mist/10 py-3"
            : "border-b border-transparent py-6"
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 md:px-14 lg:px-20"
        >
          <Link href="/" aria-label={`${org.name} — home`} className="shrink-0">
            <img
              src={`${basePath}/logo-script.png`}
              alt={org.name}
              width={374}
              height={48}
              className={`w-auto transition-all duration-500 ${
                scrolled || open
                  ? "h-7"
                  : "h-7 drop-shadow-[0_2px_10px_rgba(7,11,20,0.85)] sm:h-8 md:h-9"
              }`}
            />
          </Link>

          <ul className="hidden items-center gap-4 lg:flex xl:gap-8">
            {nav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative py-2 text-sm transition-colors duration-300 ${
                      active ? "text-azure" : "text-cream/75 hover:text-cream"
                    }`}
                  >
                    {item.label}
                    {active ? (
                      <motion.span
                        layoutId="dariva-nav-indicator"
                        aria-hidden="true"
                        className="absolute -bottom-0.5 left-0 h-px w-full bg-azure"
                        transition={{ duration: motionDuration, ease: "easeOut" }}
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <Link
              href="/assessment"
              className="hidden rounded-full bg-azure px-5 py-2.5 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-azure-light hover:shadow-[0_8px_28px_-12px_rgba(42,168,246,0.9)] active:translate-y-0 xl:inline-flex"
            >
              Free Check-In
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-mist/20 text-cream transition-colors duration-300 hover:border-azure/60 hover:text-azure active:scale-95 lg:hidden"
            >
              <span className="relative block h-3.5 w-4">
                <motion.span
                  animate={open ? { top: 6, rotate: 45 } : { top: 0, rotate: 0 }}
                  transition={{ duration: motionDuration }}
                  className="absolute left-0 block h-[1.5px] w-4 bg-current"
                />
                <motion.span
                  animate={open ? { opacity: 0, scaleX: 0.5 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: motionDuration }}
                  className="absolute left-0 top-1.5 block h-[1.5px] w-4 bg-current"
                />
                <motion.span
                  animate={open ? { top: 6, rotate: -45 } : { top: 12, rotate: 0 }}
                  transition={{ duration: motionDuration }}
                  className="absolute left-0 block h-[1.5px] w-4 bg-current"
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-nav-backdrop"
            id="mobile-nav"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionDuration }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
            className="mobile-nav-overlay fixed inset-0 z-40 bg-ink/95 backdrop-blur-2xl lg:hidden"
          >
            <div className="mobile-nav-content relative mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-6 md:px-14">
              <div aria-hidden="true" className="pointer-events-none absolute right-[-7rem] top-28 h-64 w-64 rounded-full bg-azure/10 blur-3xl" />
              <div className="relative">
                <p className="eyebrow mb-5 text-azure">Explore Dariva</p>
                <motion.ul
                  initial="closed"
                  animate="open"
                  exit="closed"
                  variants={{
                    open: {
                      transition: {
                        staggerChildren: reduceMotion ? 0 : 0.055,
                        delayChildren: reduceMotion ? 0 : 0.04,
                      },
                    },
                    closed: { transition: { staggerChildren: 0.025, staggerDirection: -1 } },
                  }}
                  className="space-y-0"
                >
                  {nav.map((item, index) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <motion.li key={item.href} variants={menuItem}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={`group flex items-center justify-between border-b border-mist/10 py-3.5 font-display text-[clamp(1.65rem,7vw,2.35rem)] tracking-tight transition-colors duration-200 hover:text-azure focus-visible:text-azure ${
                            active ? "text-azure" : "text-cream"
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="text-sm text-azure/70 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">↗</span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: motionDuration, delay: reduceMotion ? 0 : 0.12 }}
                className="relative space-y-4 pb-3"
              >
                <Link
                  href="/assessment"
                  onClick={() => setOpen(false)}
                  className="group flex min-h-14 items-center justify-between rounded-full bg-azure px-6 py-4 text-base font-semibold text-ink transition-all duration-300 hover:bg-azure-light active:scale-[0.99]"
                >
                  <span>Take the Free Wellness Check-In</span>
                  <span aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-cream/55">
                  <a href={`mailto:${org.email}`} className="transition-colors hover:text-azure">{org.email}</a>
                  <a href={org.whatsapp} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-azure">Chat on WhatsApp ↗</a>
                </div>
                <p className="eyebrow pt-3 text-cream/30">{org.slogan}</p>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
