"use client";

import { useSyncExternalStore } from "react";
import Logo from "@/components/Logo";
import { links, scrollToSection } from "@/components/Navbar";

// The page is static, so the year is read in the visitor's browser. Otherwise
// it would stay stuck at the year of the last build.
const subscribe = () => () => {};
const getYear = () => new Date().getFullYear();
const getServerYear = () => null;

export default function Footer() {
  const year = useSyncExternalStore(subscribe, getYear, getServerYear);

  return (
    <footer className="flex flex-col bg-taupe-300 dark:bg-taupe-800">
      <button
        type="button"
        onClick={() => scrollToSection("top")}
        className="z-10 w-full cursor-pointer bg-taupe-400/60 py-3 text-center font-semibold text-zinc-900 hover:bg-taupe-400 dark:bg-taupe-900 dark:text-zinc-200 dark:hover:bg-taupe-950"
      >
        back to top
      </button>

      <div className="mx-auto flex max-w-7xl flex-col items-center overflow-hidden px-6 pt-8 lg:px-8">
        <Logo large />
        <nav
          aria-label="Footer"
          className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-3 text-base/6"
        >
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(link.id);
              }}
              className="text-zinc-800 hover:underline dark:text-zinc-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="mt-14 pb-3 text-center text-base/6 text-zinc-700 dark:text-zinc-400">
          <p>For informational purposes only.</p>
          <p>&copy; {year} Skincare Stuff. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
