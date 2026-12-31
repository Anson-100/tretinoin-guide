"use client";

import { HandThumbUpIcon, StarIcon } from "@heroicons/react/24/solid";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

// Where each star lands, in px from the middle of the thumb. They fan out
// upward, and stay within the page's side padding on phones.
const stars = [
  { x: -25, y: -8, size: 11, spin: -60 },
  { x: -18, y: -27, size: 14, spin: -40 },
  { x: 1, y: -36, size: 12, spin: 30 },
  { x: 20, y: -28, size: 15, spin: 50 },
  { x: 31, y: -11, size: 10, spin: 70 },
];

/** Thumbs up that pops once, with a few gold stars, when scrolled into view. */
export default function ThumbsUp() {
  const ref = useRef<HTMLSpanElement>(null);
  // Wait until it's a quarter of the way up the screen, so it isn't missed.
  const inView = useInView(ref, { once: true, margin: "0px 0px -25% 0px" });
  const reduceMotion = useReducedMotion();
  const play = inView && !reduceMotion;

  return (
    <span ref={ref} className="relative mt-1 size-6 flex-none">
      <motion.span
        className="block origin-bottom-left"
        animate={
          play ? { scale: [1, 0.75, 1.4, 1], rotate: [0, 8, -14, 0] } : undefined
        }
        transition={{ duration: 0.6, times: [0, 0.2, 0.55, 1], ease: "easeOut" }}
      >
        <HandThumbUpIcon
          aria-label="Recommended"
          className="size-6 text-emerald-600 dark:text-emerald-400"
        />
      </motion.span>

      {play &&
        stars.map((star) => (
          <motion.span
            key={star.x}
            aria-hidden="true"
            className="pointer-events-none absolute text-amber-400"
            style={{
              width: star.size,
              height: star.size,
              left: 12 - star.size / 2,
              top: 12 - star.size / 2,
            }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              x: star.x,
              y: star.y,
              rotate: star.spin,
              scale: [0, 1.15, 1, 0],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 1,
              delay: 0.22,
              ease: "easeOut",
              scale: { duration: 1, delay: 0.22, times: [0, 0.3, 0.65, 1] },
              opacity: { duration: 1, delay: 0.22, times: [0, 0.1, 0.65, 1] },
            }}
          >
            <StarIcon className="size-full" />
          </motion.span>
        ))}
    </span>
  );
}
