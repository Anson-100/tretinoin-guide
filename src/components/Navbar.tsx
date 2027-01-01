"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ComponentType,
  type SVGProps,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ListBulletIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import Badge, { type BadgeColor } from "@/components/Badge";
import DarkModeToggle from "@/components/DarkModeToggle";
import Logo from "@/components/Logo";
import { OPEN_SECTION_EVENT } from "@/components/SectionBanner";

const NAV_HEIGHT = 72;
const PART_GAP = 24; // space between the navbar and a badge you jump to

// `parts` are the badges inside a section (in its `color`), listed under it in
// the mobile menu.
type NavLink = {
  id: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  color?: BadgeColor;
  parts?: { id: string; label: string }[];
};

export const links: NavLink[] = [
  {
    id: "information",
    label: "Why Tretinoin?",
    icon: QuestionMarkCircleIcon,
    color: "sky",
    parts: [
      { id: "routine", label: "Routine" },
      { id: "retinoids", label: "Retinoids" },
      { id: "how-to-use-it", label: "How to use it" },
      { id: "best-alternative", label: "Best alternative" },
    ],
  },
  {
    id: "cleansers",
    label: "Cleansers",
    icon: SparklesIcon,
    color: "amber",
    parts: [{ id: "exfoliants", label: "Exfoliants" }],
  },
  {
    id: "protect",
    label: "Moisturizers/sunscreen",
    icon: ShieldCheckIcon,
    color: "emerald",
    parts: [
      { id: "moisturizers", label: "Moisturizers" },
      { id: "sunscreen", label: "Sunscreen" },
      { id: "sunshine", label: "Sunshine" },
    ],
  },
  // Muted for now, along with <Scams /> in page.tsx.
  // {
  //   id: "scams",
  //   label: "Scams/useless products",
  //   icon: ExclamationTriangleIcon,
  // },
  {
    id: "tldr",
    label: "TLDR",
    icon: ListBulletIcon,
  },
];
const sectionIds = links.map((l) => l.id);

/** Smoothly scrolls to a section, offset by the fixed navbar height. No route/hash change. */
export function scrollToSection(id: string, how?: ScrollBehavior) {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const behavior = how ?? (prefersReduced ? "auto" : "smooth");

  if (id === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
  window.scrollTo({ top, behavior });
}

/** Smoothly scrolls to a badge inside a section, opening the section first if it's collapsed. */
function scrollToPart(
  sectionId: string,
  partId: string,
  how?: ScrollBehavior,
) {
  document
    .getElementById(sectionId)
    ?.dispatchEvent(new Event(OPEN_SECTION_EVENT));
  // Add up offsetTop instead of measuring on screen, so the fade-in's slide
  // (a transform) doesn't throw the position off.
  let top = -NAV_HEIGHT - PART_GAP;
  let el = document.getElementById(partId);
  if (!el) return;
  while (el) {
    top += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: how ?? (reduce ? "auto" : "smooth") });
}

/** Jumps straight to the section or badge named in a link like "/#cleansers". */
export function jumpToHash(id: string) {
  const section = links.find((l) => l.parts?.some((part) => part.id === id));
  if (section) scrollToPart(section.id, id, "instant");
  else scrollToSection(id, "instant");
}

export default function Navbar() {
  // On other pages (e.g. /about) the links lead back to the guide.
  const pathname = usePathname();
  const onGuide = pathname === "/";
  const onAbout = pathname === "/about";
  const [isMenuToggled, setIsMenuToggled] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // While a nav click's smooth scroll is running, keep the clicked link
  // highlighted instead of recomputing from scroll position.
  const clickLockRef = useRef(false);
  const clickTimerRef = useRef<number | undefined>(undefined);

  // Holds the click lock until scrolling has stopped for 150ms.
  const extendClickLock = useCallback(() => {
    window.clearTimeout(clickTimerRef.current);
    clickTimerRef.current = window.setTimeout(() => {
      clickLockRef.current = false;
    }, 150);
  }, []);

  // Track which section is currently active.
  useEffect(() => {
    const onScroll = () => {
      if (clickLockRef.current) {
        extendClickLock();
        return;
      }
      // Only sections that actually exist on the page (e.g. TLDR may not yet).
      const ids = sectionIds.filter((id) => document.getElementById(id));
      const threshold = NAV_HEIGHT + window.innerHeight * 0.25;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id)!;
        if (el.getBoundingClientRect().top <= threshold) current = id;
      }
      // At the very bottom, the last section is active even if it's short.
      if (
        ids.length &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2
      ) {
        current = ids[ids.length - 1];
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(clickTimerRef.current);
    };
  }, [extendClickLock]);

  // Close mobile menu on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsMenuToggled(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const handleNavClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, id: string, partId?: string) => {
      setIsMenuToggled(false);
      if (!onGuide) return; // let the link open the guide
      e.preventDefault();
      // Highlight the clicked link right away and keep it through the scroll,
      // even if the page can't scroll far enough to bring the section to the top.
      setActiveId(id === "top" ? null : id);
      clickLockRef.current = true;
      extendClickLock();
      if (partId) scrollToPart(id, partId);
      else scrollToSection(id);
    },
    [extendClickLock, onGuide],
  );

  const isActive = (id: string) => activeId === id;

  const desktopLinkClass = (active: boolean) =>
    `flex items-center justify-center whitespace-nowrap mt-1 pb-1 px-1 mx-2 border-b-2 font-semibold text-zinc-900 dark:text-zinc-100 transition-colors ${
      active
        ? "border-sky-600 dark:border-sky-500"
        : "border-transparent hover:border-zinc-300 dark:hover:border-zinc-700"
    }`;

  const mobileLinkClass =
    "font-semibold pt-4 pb-2 w-full px-4 mx-auto flex items-center text-zinc-900 hover:text-sky-600 dark:text-zinc-100 dark:hover:text-sky-500";

  const mobileLabelClass = (active: boolean) =>
    `border-b-2 ${active ? "border-sky-600 dark:border-sky-500" : "border-transparent"}`;

  const renderDesktopLink = (link: NavLink) => (
    <Link
      key={link.id}
      href={`/#${link.id}`}
      scroll={false} // ScrollMemory does the jump
      onClick={(e) => handleNavClick(e, link.id)}
      aria-current={isActive(link.id) ? "true" : undefined}
      className={desktopLinkClass(isActive(link.id))}
    >
      {link.label}
    </Link>
  );

  const renderMobileLink = (link: NavLink) => (
    <li key={link.id}>
      <Link
        href={`/#${link.id}`}
        scroll={false} // ScrollMemory does the jump
        onClick={(e) => handleNavClick(e, link.id)}
        aria-current={isActive(link.id) ? "true" : undefined}
        className={mobileLinkClass}
      >
        <link.icon aria-hidden="true" className="mr-4 size-6 flex-none" />
        <span className={mobileLabelClass(isActive(link.id))}>{link.label}</span>
      </Link>
      {link.parts && (
        // Indented to line up with the section labels.
        <ul role="list" className="flex flex-col items-start gap-2.5 pt-1.5 pr-4 pb-2 pl-14">
          {link.parts.map((part) => (
            <li key={part.id}>
              <Link
                href={`/#${part.id}`}
                scroll={false} // ScrollMemory does the jump
                onClick={(e) => handleNavClick(e, link.id, part.id)}
                className="block rounded-full text-base transition-opacity hover:opacity-75"
              >
                <Badge color={link.color}>{part.label}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );

  return (
    <nav aria-label="Global">
      <div className="fixed top-0 z-50 flex h-[72px] w-full items-center justify-between border-b-taupe-800 bg-taupe-200 px-6 shadow-[0_4px_6px_-2px_rgba(0,0,0,0.08)] dark:border-b-2 dark:bg-taupe-950 dark:shadow-none">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          {/* LEFT SIDE */}
          <Link
            href="/#top"
            scroll={false} // ScrollMemory does the jump
            onClick={(e) => handleNavClick(e, "top")}
          >
            <Logo />
          </Link>

          {/* RIGHT SIDE — desktop */}
          <div className="hidden items-center gap-4 pl-4 xl:flex">
            {links.map(renderDesktopLink)}
            {/* About is its own page, so a line sets it apart from the section links. */}
            <div
              aria-hidden="true"
              className="h-6 w-px bg-zinc-400 dark:bg-zinc-600"
            />
            <Link
              href="/about"
              aria-current={onAbout ? "page" : undefined}
              className={desktopLinkClass(onAbout)}
            >
              About
            </Link>
            <DarkModeToggle />
          </div>

          {/* RIGHT SIDE — mobile */}
          <div className="flex items-center justify-center gap-4 xl:hidden">
            <DarkModeToggle />
            <button
              type="button"
              onClick={() => setIsMenuToggled((v) => !v)}
              aria-expanded={isMenuToggled}
              aria-controls="mobile-menu"
              className="rounded-full p-1 hover:cursor-pointer"
            >
              <span className="sr-only">
                {isMenuToggled ? "Close menu" : "Open menu"}
              </span>
              <svg
                className="w-6 text-zinc-500 dark:text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                aria-hidden="true"
              >
                {isMenuToggled ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 9h16.5m-16.5 6.75h16.5"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Dims the page behind the menu. Tapping anywhere outside the menu closes
          it, without also pressing whatever is underneath (e.g. a product tile). */}
      <AnimatePresence>
        {isMenuToggled && (
          <motion.div
            aria-hidden="true"
            onClick={() => setIsMenuToggled(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs xl:hidden dark:bg-black/60"
          />
        )}
      </AnimatePresence>
      {/* MOBILE MENU: sits over the bar's bottom line and shadow, so there's no
          divider where the two meet and the panel's edge runs on from the line.
          The clip-path keeps the panel's own shadow off the bar. Its bottom edge
          stops 5/6 of the way down the screen, and the rest scrolls inside. */}
      <AnimatePresence>
        {isMenuToggled && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed top-[72px] right-0 z-50 [clip-path:inset(0_-1rem_-1rem_-1rem)] dark:top-[70px] max-h-[calc(100dvh*5/6-72px)] w-7/8 overflow-y-auto overscroll-contain bg-taupe-200 rounded-bl-2xl shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06),0_4px_6px_-2px_rgba(0,0,0,0.08)] md:w-2/5 md:rounded-bl-lg xl:hidden dark:border-b-2 dark:border-l-2 dark:border-taupe-800 dark:bg-taupe-950 dark:shadow-none"
          >
            <div className="mx-2 mt-2 flex flex-col items-center text-lg sm:mx-4">
              <ul role="list" className="mb-4 w-full">
                {links.map(renderMobileLink)}
                <li className="mt-3 border-t border-zinc-400 pt-1 dark:border-zinc-600">
                  <Link
                    href="/about"
                    onClick={() => setIsMenuToggled(false)}
                    aria-current={onAbout ? "page" : undefined}
                    className={mobileLinkClass}
                  >
                    <UserCircleIcon
                      aria-hidden="true"
                      className="mr-4 size-6 flex-none"
                    />
                    <span className={mobileLabelClass(onAbout)}>About</span>
                  </Link>
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
