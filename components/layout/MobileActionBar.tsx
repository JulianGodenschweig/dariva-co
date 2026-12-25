"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import { org } from "@/lib/site";

export default function MobileActionBar() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (value) => {
    const hero = document.querySelector<HTMLElement>(".zoom-hero-track");
    const revealAfter = hero
      ? hero.offsetTop + hero.offsetHeight
      : window.innerHeight * 0.6;
    setVisible(value > revealAfter);
  });

  const duration = reduceMotion ? 0 : 0.24;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.nav
          aria-label="Quick actions"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration, ease: "easeOut" }}
          className="mobile-action-bar fixed inset-x-0 bottom-0 z-30 px-4 sm:hidden"
        >
          <div className="mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-mist/15 bg-[#101a2a]/95 p-2 shadow-[0_12px_48px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
            <Link
              href="/programmes"
              className="group flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-azure px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-azure-light active:scale-[0.98]"
            >
              Explore programmes
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
            <a
              href={org.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Dariva on WhatsApp"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-mist/15 text-cream transition-colors duration-200 hover:border-azure/60 hover:text-azure active:scale-95"
            >
              <svg viewBox="0 0 32 32" width="22" height="22" fill="currentColor" aria-hidden="true">
                <path d="M16 2C8.27 2 2 8.27 2 16c0 2.44.65 4.73 1.79 6.72L2 30l7.5-1.96A13.93 13.93 0 0016 30c7.73 0 14-6.27 14-14S23.73 2 16 2zm7.19 19.19c-.3.84-1.75 1.61-2.4 1.71-.62.1-1.41.14-4.07-.87-3.44-1.24-5.65-4.74-5.82-4.96-.17-.22-1.4-1.86-1.4-3.55 0-1.69.88-2.52 1.19-2.86.31-.34.68-.43.91-.43h.65c.21 0 .5-.08.77.59.3.73 1.01 2.48 1.1 2.66.09.18.14.4.03.64-.11.24-.17.39-.34.6l-.51.6c-.17.17-.35.36-.15.7.2.34.9 1.48 1.93 2.4 1.33 1.18 2.44 1.55 2.78 1.72.34.17.54.14.74-.08.2-.22.85-1 1.08-1.34.22-.34.45-.28.77-.17.31.11 1.99.94 2.33 1.11.34.17.57.25.65.4.09.14.09.8-.21 1.63z" />
              </svg>
            </a>
          </div>
        </motion.nav>
      ) : null}
    </AnimatePresence>
  );
}
