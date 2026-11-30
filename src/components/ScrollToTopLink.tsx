"use client";

import type { ReactNode } from "react";

/** In-text link that smoothly scrolls back to the top (no hash in the URL). */
export default function ScrollToTopLink({ children }: { children: ReactNode }) {
  return (
    <a
      href="#top"
      onClick={(e) => {
        e.preventDefault();
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className="font-semibold text-sky-600 underline decoration-sky-600/40 underline-offset-4 hover:decoration-sky-600 dark:text-sky-400 dark:decoration-sky-400/40 dark:hover:decoration-sky-400"
    >
      {children}
    </a>
  );
}
