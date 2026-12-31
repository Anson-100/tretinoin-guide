"use client";

import { ChevronDownIcon } from "@heroicons/react/20/solid";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

// Page-title bar at the very top of a section (lands directly under the navbar
// when you click that section's nav link). Not sticky. Clicking it collapses /
// expands the section's content (its children) with a slide.

// Fire this on a <section> to open it right away (no slide), e.g. before
// scrolling to something inside it.
export const OPEN_SECTION_EVENT = "open-section";

const SLIDE_MS = 400;

type Phase = "open" | "closing" | "closed" | "opening";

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
  const [phase, setPhase] = useState<Phase>("open");
  const open = phase === "open" || phase === "opening";
  const contentRef = useRef<HTMLDivElement>(null);
  // Height showing at the moment of the click (part way if clicked mid-slide).
  const startHeightRef = useRef(0);

  const toggle = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase(open ? "closed" : "open");
      return;
    }
    startHeightRef.current = contentRef.current?.offsetHeight ?? 0;
    setPhase(open ? "closing" : "opening");
  };

  useEffect(() => {
    const section = contentRef.current?.parentElement;
    const openNow = () => flushSync(() => setPhase("open"));
    section?.addEventListener(OPEN_SECTION_EVENT, openNow);
    return () => section?.removeEventListener(OPEN_SECTION_EVENT, openNow);
  }, []);

  // Slide the content's height. Sections are many screens tall, so only the
  // part that fits on screen is animated; the rest is added or dropped below
  // the bottom of the screen, where nobody sees it.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || phase === "open" || phase === "closed") return;

    let fullHeight = 0;
    if (phase === "opening") {
      // Measure as if open, so a full-height section (TLDR) counts its min height.
      el.removeAttribute("data-collapsed");
      fullHeight = el.offsetHeight;
      el.setAttribute("data-collapsed", "");
    }
    const onScreen = Math.max(
      0,
      window.innerHeight - el.getBoundingClientRect().top,
    );
    const from = Math.min(startHeightRef.current, onScreen);
    const to = phase === "opening" ? Math.min(fullHeight, onScreen) : 0;

    el.style.flex = "none"; // flex-1 would ignore the animated height
    el.style.overflow = "hidden";
    const slide = el.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      // "forwards" holds the last frame until React renders the end state.
      { duration: SLIDE_MS, easing: "ease-in-out", fill: "forwards" },
    );
    slide.onfinish = () => setPhase(phase === "opening" ? "open" : "closed");

    return () => {
      slide.cancel();
      el.style.flex = "";
      el.style.overflow = "";
    };
  }, [phase]);

  const styles =
    !step && color ? otherStyles[color] : stepStyles[step ?? 2];


  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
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
          {/* Phones: small "Step N" above the title, so a long title still fits. */}
          <span className="flex flex-col items-center gap-x-3 sm:flex-row">
            {step && (
              <strong
                className={`text-base font-semibold sm:text-lg ${styles.text}`}
              >
                Step {step}
              </strong>
            )}
            <span className="text-xl font-semibold">{title}</span>
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className={`size-5 transition-transform duration-400 ease-in-out motion-reduce:transition-none ${open ? "" : "rotate-180"} ${styles.text}`}
          />
        </span>
      </button>
      {/* flex-1 so full-height sections (TLDR) still center their
          content; data-collapsed lets the <section> drop its min height. */}
      <div
        ref={contentRef}
        className={phase === "closed" ? "hidden" : "flex flex-1 flex-col"}
        data-collapsed={phase === "open" ? undefined : ""}
        inert={!open}
      >
        {children}
      </div>
    </>
  );
}