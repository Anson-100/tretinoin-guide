"use client";

import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { useState, type ReactNode } from "react";

// Page-title bar at the very top of a section (lands directly under the navbar
// when you click that section's nav link). Not sticky. Clicking it collapses /
// expands the section's content (its children).

// Full class strings per step so Tailwind can see them (hero step colors).
const stepStyles = {
  1: {
    text: "text-amber-600 dark:text-amber-400",
    blob: "from-amber-300 to-amber-600",
  },
  2: {
    text: "text-sky-600 dark:text-sky-400",
    blob: "from-sky-300 to-sky-600",
  },
  3: {
    text: "text-emerald-600 dark:text-emerald-400",
    blob: "from-emerald-300 to-emerald-600",
  },
};

const blobClipPath =
  "polygon(74.8% 41.9%, 97.2% 73.2%, 100% 34.9%, 92.5% 0.4%, 87.5% 0%, 75% 28.6%, 58.5% 54.6%, 50.1% 56.8%, 46.9% 44%, 48.3% 17.4%, 24.7% 53.9%, 0% 27.9%, 11.9% 74.2%, 24.9% 54.1%, 68.6% 100%, 74.8% 41.9%)";

// Accents for sections that aren't a step.
const otherStyles = {
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    blob: "from-orange-300 to-orange-600",
  },
};

export default function SectionBanner({
  step,
  title,
  color,
  children,
}: {
  // No step (e.g. TLDR): just the title, with the site's sky accent.
  step?: 1 | 2 | 3;
  title: string;
  /** Accent for a non-step section (e.g. Scams). Ignored when `step` is set. */
  color?: keyof typeof otherStyles;
  /** The section's content, hidden while collapsed. */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const styles =
    !step && color ? otherStyles[color] : stepStyles[step ?? 2];


  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative isolate flex w-full cursor-pointer items-center justify-center overflow-hidden px-6 py-3 sm:px-3.5"
      >
        {/* Spans, not divs: a <button> only allows inline content. */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-[max(-7rem,calc(50%-52rem))] -z-10 -translate-y-1/2 transform-gpu blur-2xl"
        >
          <span
            style={{ clipPath: blobClipPath }}
            className={`block aspect-577/310 w-144.25 bg-linear-to-r opacity-40 ${styles.blob}`}
          />
        </span>
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-[max(45rem,calc(50%+8rem))] -z-10 -translate-y-1/2 transform-gpu blur-2xl"
        >
          <span
            style={{ clipPath: blobClipPath }}
            className={`block aspect-577/310 w-144.25 bg-linear-to-r opacity-40 ${styles.blob}`}
          />
        </span>
        <span className="flex items-center gap-x-3 text-lg text-zinc-900 dark:text-zinc-100">
          {step && (
            <strong className={`font-semibold ${styles.text}`}>Step {step}</strong>
          )}
          <span className="text-xl font-semibold">{title}</span>
          <ChevronDownIcon
            aria-hidden="true"
            className={`size-5 transition-transform ${open ? "" : "-rotate-90"} ${styles.text}`}
          />
        </span>
      </button>
      {/* flex-1 so full-height sections (TLDR, Conclusion) still center their
          content; data-collapsed lets the <section> drop its min height. */}
      <div
        className={open ? "flex flex-1 flex-col" : "hidden"}
        data-collapsed={open ? undefined : ""}
      >
        {children}
      </div>
    </>
  );
}