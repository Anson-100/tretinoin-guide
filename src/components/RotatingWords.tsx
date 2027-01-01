"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** Cycles through words in place, one at a time, on their own line. */
export default function RotatingWords({
  words,
  interval = 2200,
  className = "",
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % words.length),
      interval,
    );
    return () => window.clearInterval(id);
  }, [words.length, interval]);

  return (
    <>
      {/* Screen readers get every word once instead of a changing line. */}
      <span className="sr-only">{words.join(" ")} </span>
      {/* Every word sits invisibly in the same grid cell, so the line is always
          as wide and tall as the longest word — nothing gets clipped and the
          text below never jumps, no matter what's around it. They're drawn with
          CSS (data-word), so search engines read the heading once, not jumbled. */}
      <span
        aria-hidden="true"
        className={`relative grid justify-items-center overflow-hidden ${className}`}
      >
        {words.map((word) => (
          <span
            key={word}
            // Padding gives descenders (the g in "aging") room inside the clip.
            data-word={word}
            className="invisible col-start-1 row-start-1 py-[0.1em] pb-[0.2em] whitespace-nowrap before:content-[attr(data-word)]"
          />
        ))}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={words[index]}
            data-word={words[index]}
            className="absolute inset-x-0 top-0 block py-[0.1em] pb-[0.2em] whitespace-nowrap before:content-[attr(data-word)]"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: "60%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: "-60%" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </AnimatePresence>
      </span>
    </>
  );
}
