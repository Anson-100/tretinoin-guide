"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpIcon } from "@heroicons/react/20/solid";
import Logo from "@/components/Logo";

// The page is static, so the year is read in the visitor's browser. Otherwise
// it would stay stuck at the year of the last build.
const subscribe = () => () => {};
const getYear = () => new Date().getFullYear();
const getServerYear = () => null;

function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

export default function Footer() {
  const year = useSyncExternalStore(subscribe, getYear, getServerYear);

  return (
    <footer className="border-t border-taupe-300 px-6 py-16 lg:px-8 dark:border-taupe-800">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-y-8 text-center text-lg text-zinc-700 dark:text-zinc-400">
        <button
          type="button"
          onClick={scrollToTop}
          className="flex cursor-pointer items-center gap-x-2 rounded-full px-5 py-2 font-semibold text-sky-700 ring-1 ring-sky-600/30 transition-colors hover:bg-sky-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-sky-400 dark:ring-sky-400/30"
        >
          <ArrowUpIcon aria-hidden="true" className="size-5" />
          Back to top
        </button>
        <p>For informational purposes only.</p>
        <div className="flex flex-col items-center gap-y-2">
          <Logo />
          <p>&copy; {year} Skincare Stuff</p>
        </div>
      </div>
    </footer>
  );
}
