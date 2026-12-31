"use client";

import { HandThumbUpIcon, StarIcon } from "@heroicons/react/24/solid";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// A full circle of stars around the thumb. x and y are where each one lands,
// in px from the middle of the thumb: just far enough to stay on phone screens.
const STAR_COUNT = 8;
const STAR_SIZE = 13;
const DISTANCE = 32;
const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
  const angle = ((i + 0.5) / STAR_COUNT) * 2 * Math.PI;
  return {
    x: Math.round(Math.cos(angle) * DISTANCE),
    y: Math.round(Math.sin(angle) * DISTANCE),
  };
});

// The stars burst out just as the thumb reaches full size.
const starTiming = { duration: 1.2, delay: 0.25 };

/** Thumbs up that pops once, in a ring of gold stars, when scrolled into view. */
export default function ThumbsUp() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { margin: "-80px 0px -25% 0px" });
  const reduceMotion = useReducedMotion();
  const [popped, setPopped] = useState(false);

  // Wait for it to stay on screen a moment, so that jumping past it to another
  // section doesn't use up the one time it plays.
  useEffect(() => {
    if (!inView || popped) return;
    const timer = setTimeout(() => setPopped(true), 300);
    return () => clearTimeout(timer);
  }, [inView, popped]);

  const play = popped && !reduceMotion;

  return (
    <span ref={ref} className="relative mt-1 size-6 flex-none">
      <motion.span
        // Above the stars, so they come out from behind the thumb.
        className="relative z-10 block"
        animate={
          play
            ? { scale: [1, 0.8, 1.8, 1.8, 1], rotate: [0, 6, -10, -10, 0] }
            : undefined
        }
        transition={{ duration: 1, times: [0, 0.12, 0.35, 0.55, 1], ease: "easeOut" }}
      >
        <HandThumbUpIcon
          aria-label="Recommended"
          className="size-6 text-emerald-600 dark:text-emerald-400"
        />
      </motion.span>

      {play &&
        stars.map((star, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute text-amber-400"
            style={{
              width: STAR_SIZE,
              height: STAR_SIZE,
              left: 12 - STAR_SIZE / 2,
              top: 12 - STAR_SIZE / 2,
            }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              x: star.x,
              y: star.y,
              rotate: 72,
              scale: [0, 1.2, 1, 0],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              ...starTiming,
              ease: "easeOut",
              scale: { ...starTiming, times: [0, 0.25, 0.7, 1] },
              opacity: { ...starTiming, times: [0, 0.1, 0.7, 1] },
            }}
          >
            <StarIcon className="size-full" />
          </motion.span>
        ))}
    </span>
  );
}
