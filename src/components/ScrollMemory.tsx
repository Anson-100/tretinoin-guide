"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookmarkIcon } from "@heroicons/react/20/solid";
import { jumpToHash } from "@/components/Navbar";

const KEY = "scroll-position";
const OFF_KEY = "scroll-memory-off"; // set for good once they tap "Don't show again"

// True once the guide has opened in this tab, so coming back from /about
// returns to the same spot without the "Welcome back!" card.
let openedBefore = false;

/** Opens the section in a link like "/#cleansers", then tidies the address. */
function followHash() {
  const id = window.location.hash.slice(1);
  if (!id) return false;
  jumpToHash(id);
  window.history.replaceState(window.history.state, "", "/");
  return true;
}

/**
 * Remembers how far down the page someone was (localStorage) and puts them
 * back there when they return later, with a notice explaining why. It stays
 * on however far they scroll (some people skim to the bottom before reading)
 * and the notice stays up until they tap a button. "Don't show again" closes it
 * and turns the whole thing off for good.
 */
export default function ScrollMemory() {
  const [showNotice, setShowNotice] = useState(false);

  // Coming from /about through a section link: jump before the first paint, so
  // the top of the guide doesn't show first. followHash() below then repeats
  // the jump once the page has settled, and tidies the address.
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1);
    if (id && document.readyState === "complete") jumpToHash(id);
  }, []);

  useEffect(() => {
    if (localStorage.getItem(OFF_KEY) !== null) {
      const id = requestAnimationFrame(followHash);
      return () => cancelAnimationFrame(id);
    }

    // Restore once the page (images, videos' frames) has laid out, so the
    // saved position still lands on the same content.
    const restore = () => {
      const returning = openedBefore;
      openedBefore = true;
      if (followHash()) return; // they picked a section, so go there instead
      const saved = Number(localStorage.getItem(KEY));
      if (saved > 0) window.scrollTo({ top: saved, behavior: "instant" });
      // Only explain it when it's a noticeable jump (past the first screen).
      if (saved > window.innerHeight && !returning) setShowNotice(true);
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

  const buttonClass =
    "cursor-pointer rounded-md px-2 py-1.5 text-base font-medium whitespace-nowrap text-sky-800 hover:bg-sky-500/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-500/50 dark:text-sky-200 dark:hover:bg-white/10";

  return (
    <AnimatePresence>
      {showNotice && (
        // Centered on screen; the wrapper ignores clicks so only the card is interactive.
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-3">
          <motion.div
            role="status"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            // Solid color so page text never shows through.
            className="pointer-events-auto w-full max-w-lg rounded-md bg-sky-100 p-4 shadow-xl outline -outline-offset-1 outline-sky-500/40 dark:bg-sky-950"
          >
            <div className="flex">
              <BookmarkIcon
                aria-hidden="true"
                className="mt-1 size-5 shrink-0 text-sky-600 dark:text-sky-400"
              />
              <div className="ml-3">
                <h3 className="text-lg font-medium text-sky-900 dark:text-sky-100">
                  Welcome back!
                </h3>
                <p className="mt-2 text-base text-sky-900/85 dark:text-sky-100/85">
                  We saved your spot, so you&apos;re right where you left off.
                </p>
              </div>
            </div>
            {/* One line on phones too: full card width and a shorter middle label there. */}
            <div className="mt-4 -mx-2 -mb-1.5 flex justify-between sm:ml-6 sm:justify-start sm:gap-x-3">
              <button type="button" onClick={backToTop} className={buttonClass}>
                Back to top
              </button>
              <button type="button" onClick={close} className={buttonClass}>
                Continue<span className="max-sm:sr-only"> reading</span>
              </button>
              <button type="button" onClick={turnOff} className={buttonClass}>
                Don&apos;t show again
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
