"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookmarkIcon } from "@heroicons/react/20/solid";
import { RAISED } from "@/components/PairButtons";

const KEY = "scroll-position";
const OFF_KEY = "scroll-memory-off"; // set for good once they tap "Don't show again"

/**
 * Remembers how far down the page someone was (localStorage) and puts them
 * back there when they return later, with a notice explaining why. It stays
 * on however far they scroll (some people skim to the bottom before reading)
 * and the notice stays up until they tap a button. "Don't show again" closes it
 * and turns the whole thing off for good.
 */
export default function ScrollMemory() {
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(OFF_KEY) !== null) return;

    // Restore once the page (images, videos' frames) has laid out, so the
    // saved position still lands on the same content.
    const restore = () => {
      const saved = Number(localStorage.getItem(KEY));
      if (saved > 0) window.scrollTo({ top: saved, behavior: "instant" });
      // Only explain it when it's a noticeable jump (past the first screen).
      if (saved > window.innerHeight) setShowNotice(true);
    };
    let rafId = 0;
    if (document.readyState === "complete") {
      // Already loaded: restore on the next frame (keeps setState out of the effect body).
      rafId = requestAnimationFrame(restore);
    } else {
      window.addEventListener("load", restore, { once: true });
    }

    // Save while scrolling, at most every 250ms, plus when the tab is hidden/closed.
    let timer: number | undefined;
    const save = () => {
      if (localStorage.getItem(OFF_KEY) !== null) return; // turned off this visit
      localStorage.setItem(KEY, String(Math.round(window.scrollY)));
    };
    const onScroll = () => {
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        save();
      }, 250);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("load", restore);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", save);
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const close = () => setShowNotice(false);

  const turnOff = () => {
    localStorage.setItem(OFF_KEY, "1");
    localStorage.removeItem(KEY);
    close();
  };

  const backToTop = () => {
    close();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  // Same look as the toggle buttons on the animations, and they press in when tapped.
  const buttonClass = `cursor-pointer border bg-linear-to-b px-1 py-3 text-base font-semibold text-zinc-700 select-none hover:text-zinc-900 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 active:shadow-[inset_0_3px_5px_rgb(0_0_0/0.3)] dark:text-zinc-200 dark:hover:text-white dark:active:shadow-[inset_0_3px_5px_rgb(0_0_0/0.45)] ${RAISED}`;

  return (
    <AnimatePresence>
      {showNotice && (
        // Centered on screen; the wrapper ignores clicks so only the card is interactive.
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div
            role="status"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            // Solid base so page text never shows through, sky tint on top.
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-taupe-900"
          >
            <div className="bg-sky-500/10 px-5 py-6 sm:p-8 outline -outline-offset-1 outline-sky-500/20">
              <div className="flex items-center gap-x-3">
                <BookmarkIcon
                  aria-hidden="true"
                  className="size-6 shrink-0 text-sky-600 dark:text-sky-400"
                />
                <h3 className="text-xl font-semibold text-sky-700 dark:text-sky-300">
                  Welcome back!
                </h3>
              </div>
              <p className="mt-3 text-lg text-zinc-700 dark:text-zinc-300">
                We saved your spot, so you&apos;re right where you left off.
              </p>
              <div className="mt-6 grid grid-cols-2">
                <button
                  type="button"
                  onClick={backToTop}
                  className={`rounded-l-lg ${buttonClass}`}
                >
                  Back to top
                </button>
                <button
                  type="button"
                  onClick={close}
                  className={`rounded-r-lg ${buttonClass}`}
                >
                  Continue reading
                </button>
              </div>
              <button
                type="button"
                onClick={turnOff}
                className={`mt-3 w-full rounded-lg ${buttonClass}`}
              >
                Don&apos;t show again
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
