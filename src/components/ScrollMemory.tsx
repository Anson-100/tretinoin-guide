"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookmarkIcon } from "@heroicons/react/20/solid";

const KEY = "scroll-position";
const FINISHED_KEY = "reached-footer"; // set for good once they get to the footer
const NOTICE_MS = 5000; // how long the "saved your spot" notice stays up

/**
 * Remembers how far down the page someone was (localStorage) and puts them
 * back there when they return later, with a notice explaining why. Once they
 * have scrolled all the way to the footer they're done: no more jumping back
 * and no more notice, on this visit or any later one.
 */
export default function ScrollMemory() {
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    let noticeTimer: number | undefined;

    let finished = localStorage.getItem(FINISHED_KEY) !== null;
    let ready = false; // the page has loaded, so its height can be trusted
    let lastY = 0;
    let lastHeight = 0;
    const pageHeight = () => document.documentElement.scrollHeight;
    const footerInView = () => {
      const footer = document.querySelector("footer")?.getBoundingClientRect();
      // At least half of it, so a sliver at the bottom of the screen doesn't count.
      return !!footer && footer.top + footer.height / 2 <= window.innerHeight;
    };
    const finish = () => {
      finished = true;
      localStorage.setItem(FINISHED_KEY, "1");
      setShowNotice(false);
    };
    // Only scrolling down to the footer counts. If the page height changed too,
    // it was a section opening or closing that moved things, not the reader.
    const checkFinished = () => {
      if (finished || !ready) return;
      const y = window.scrollY;
      const height = pageHeight();
      if (y > lastY && height === lastHeight && footerInView()) finish();
      lastY = y;
      lastHeight = height;
    };

    // Restore once the page (images, videos' frames) has laid out, so the
    // saved position still lands on the same content.
    const restore = () => {
      const saved = finished ? 0 : Number(localStorage.getItem(KEY));
      if (saved > 0) window.scrollTo({ top: saved, behavior: "instant" });
      ready = true;
      lastY = window.scrollY;
      lastHeight = pageHeight();
      // They had already left off at the footer.
      if (saved > 0 && Math.abs(lastY - saved) <= 1 && footerInView()) {
        finish();
        return;
      }
      // Only explain it when it's a noticeable jump (past the first screen).
      if (saved > window.innerHeight) {
        setShowNotice(true);
        noticeTimer = window.setTimeout(() => setShowNotice(false), NOTICE_MS);
      }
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
    const save = () =>
      localStorage.setItem(KEY, String(Math.round(window.scrollY)));
    const onScroll = () => {
      checkFinished();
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
      window.clearTimeout(noticeTimer);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // The notice sits in the middle of the screen, so get out of the way as soon
  // as they start reading (scroll wheel, touch scroll, or keyboard).
  useEffect(() => {
    if (!showNotice) return;
    const dismiss = () => setShowNotice(false);
    window.addEventListener("wheel", dismiss, { passive: true });
    window.addEventListener("touchmove", dismiss, { passive: true });
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, [showNotice]);

  const startOver = () => {
    setShowNotice(false);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const buttonClass =
    "rounded-md px-3 py-1.5 text-base font-semibold text-sky-700 hover:cursor-pointer hover:bg-sky-500/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-500/50 dark:text-sky-300";

  return (
    <AnimatePresence>
      {showNotice && (
        // Centered on screen; the wrapper ignores clicks so only the card is interactive.
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-6">
          <motion.div
            role="status"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            // Solid base so page text never shows through, sky tint on top.
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl dark:bg-taupe-900"
          >
            <div className="bg-sky-500/10 p-6 outline -outline-offset-1 outline-sky-500/20">
              <div className="flex">
                <div className="shrink-0">
                  <BookmarkIcon
                    aria-hidden="true"
                    className="mt-0.5 size-6 text-sky-600 dark:text-sky-400"
                  />
                </div>
                <div className="ml-3">
                  <h3 className="text-xl font-semibold text-sky-700 dark:text-sky-300">
                    Welcome back!
                  </h3>
                  <p className="mt-2 text-lg text-zinc-700 dark:text-zinc-300">
                    We saved your spot, so you&apos;re right where you left
                    off.
                  </p>
                  <div className="mt-4 -mx-3 -my-1.5 flex gap-x-2">
                    <button
                      type="button"
                      onClick={() => setShowNotice(false)}
                      className={buttonClass}
                    >
                      Keep reading
                    </button>
                    <button
                      type="button"
                      onClick={startOver}
                      className={buttonClass}
                    >
                      Start from top
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
