"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowTopRightOnSquareIcon, CheckIcon } from "@heroicons/react/20/solid";
import { cleanserOptions, differin, productGroups } from "@/data/products";

/**
 * "Your routine" picker in the TLDR: the 3 hero step tiles, staggered the same
 * way. Tapping a product badge under a tile checks it and flips the tile to
 * show that product. Step 3 can hold two products (two tiles), within rules.
 */

export type Option = {
  name: string;
  /** Shorter name for the badge. */
  short: string;
  /** Without a photo, the tile shows the short name instead. */
  image?: string;
  /** Background behind the photo (matches the photo's backdrop). */
  bg: string;
  /** Fill the tile (crop) instead of showing the whole photo. */
  cover?: boolean;
  /** Amazon page the whole tile links to. Tretinoin is prescription, so it has none. */
  href?: string;
};

// Step 3 product kinds, used for the "which two" rules.
type Kind = "day" | "moisturizer" | "sunscreen" | "night";

export const toOption = (p: { name: string; image: string; href: string }): Option => ({
  name: p.name,
  short: p.name.replace(/^CeraVe /, ""),
  image: p.image,
  bg: "bg-white",
  href: p.href,
});

const cleanse: Option[] = cleanserOptions.map(toOption);

export const tretinoin: Option = {
  name: "Tretinoin",
  short: "Tretinoin",
  // Same photo as the hero's step 2 tile.
  image: "/images/tretinoin-cream.jpg",
  bg: "bg-[#d0d4d8]",
};

const treat: Option[] = [
  tretinoin,
  {
    name: "Differin Gel",
    short: "Differin",
    image: "/images/differin-gel.jpg",
    bg: "bg-white",
    href: differin.href,
  },
];

// Same groups as the Protect section: daytime all-in-one, separate, nighttime.
const protectGroups = productGroups.map((group, g) => ({
  title: group.title,
  options: group.products.map((p, i) => ({
    ...toOption(p),
    kind: (g === 0
      ? "day"
      : g === 1
        ? i === 0
          ? "moisturizer"
          : "sunscreen"
        : "night") as Kind,
  })),
}));
const protect = protectGroups.flatMap((g) => g.options);
const kindOf = (name: string) => protect.find((o) => o.name === name)?.kind;

// Two step 3 products can go together only as an all-in-one (day) plus a night
// moisturizer, or as the separate moisturizer plus sunscreen. Picking one that
// doesn't fit replaces the one(s) it conflicts with.
const fitsWith = (a: Kind, b: Kind) =>
  (a === "day" && b === "night") ||
  (a === "night" && b === "day") ||
  (a === "moisturizer" && b === "sunscreen") ||
  (a === "sunscreen" && b === "moisturizer");

const kindOrder: Kind[] = ["day", "moisturizer", "sunscreen", "night"];

function toggleProtect(selected: string[], name: string): string[] {
  if (selected.includes(name)) return selected.filter((n) => n !== name);
  const kind = kindOf(name)!;
  const kept = selected.filter((n) => fitsWith(kindOf(n)!, kind));
  // Morning first, night last.
  return [...kept, name].sort(
    (a, b) => kindOrder.indexOf(kindOf(a)!) - kindOrder.indexOf(kindOf(b)!),
  );
}

// Full class strings per step color so Tailwind can see them.
const accents = {
  amber: {
    number: "text-amber-600 dark:text-amber-400",
    // On a white tile, in both modes.
    name: "text-amber-700",
    // Empty "?" tile, same soft tint as the hero, laid over the page color so
    // the section's stripes don't show through.
    empty: "from-amber-100/50 to-amber-100/50 dark:from-amber-950/40 dark:to-amber-950/40",
    emptyRing: "ring-amber-600/20 dark:ring-amber-400/20",
    link: "focus-visible:outline-amber-700",
    icon: "text-amber-800 ring-amber-700/20",
    badge:
      "text-amber-800 ring-amber-600/30 hover:bg-amber-500/10 focus-visible:outline-amber-600 dark:text-amber-300 dark:ring-amber-400/30",
    selected: "bg-amber-500/20 ring-amber-500/70 dark:ring-amber-400/70",
  },
  sky: {
    number: "text-sky-600 dark:text-sky-400",
    // On a white tile, in both modes.
    name: "text-sky-700",
    // Empty "?" tile, same soft tint as the hero, laid over the page color so
    // the section's stripes don't show through.
    empty: "from-sky-100/50 to-sky-100/50 dark:from-sky-950/40 dark:to-sky-950/40",
    emptyRing: "ring-sky-600/20 dark:ring-sky-400/20",
    link: "focus-visible:outline-sky-700",
    icon: "text-sky-800 ring-sky-700/20",
    badge:
      "text-sky-800 ring-sky-600/30 hover:bg-sky-500/10 focus-visible:outline-sky-600 dark:text-sky-300 dark:ring-sky-400/30",
    selected: "bg-sky-500/20 ring-sky-500/70 dark:ring-sky-400/70",
  },
  emerald: {
    number: "text-emerald-600 dark:text-emerald-400",
    // On a white tile, in both modes.
    name: "text-emerald-700",
    // Empty "?" tile, same soft tint as the hero, laid over the page color so
    // the section's stripes don't show through.
    empty: "from-emerald-100/50 to-emerald-100/50 dark:from-emerald-950/40 dark:to-emerald-950/40",
    emptyRing: "ring-emerald-600/20 dark:ring-emerald-400/20",
    link: "focus-visible:outline-emerald-700",
    icon: "text-emerald-800 ring-emerald-700/20",
    badge:
      "text-emerald-800 ring-emerald-600/30 hover:bg-emerald-500/10 focus-visible:outline-emerald-600 dark:text-emerald-300 dark:ring-emerald-400/30",
    selected: "bg-emerald-500/20 ring-emerald-500/70 dark:ring-emerald-400/70",
  },
};
type Accent = keyof typeof accents;

const STORAGE_KEY = "routine";

type Routine = { cleanse: string | null; treat: string | null; protect: string[] };
const emptyRoutine: Routine = { cleanse: null, treat: null, protect: [] };

const findOption = (name: string | null) =>
  [...cleanse, ...treat, ...protect].find((o) => o.name === name) ?? null;

// Same hover/keyboard focus zoom as the product tiles (ProductCards), inside
// the tile so nothing around it moves. Only on tiles that are links. Off for
// reduced motion.
const zoom =
  "transition-transform duration-300 ease-out motion-safe:group-has-[:focus-visible]/tile:scale-105 motion-safe:group-hover/tile:scale-105";

/** One face of a tile: the product photo, or a "?" when nothing is picked. */
function Face({
  option,
  accent,
  showing,
  back,
}: {
  option: Option | null;
  accent: Accent;
  /** Is this the side facing the visitor? */
  showing: boolean;
  back?: boolean;
}) {
  return (
    <div
      // Keeps the link on the turned-away side out of keyboard reach.
      inert={!showing}
      // White product photos: dim the whole face in dark mode so the white
      // around the photo matches the dimmed photo.
      className={`group/tile absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl shadow-lg backface-hidden ${option ? option.bg : `bg-taupe-200 bg-linear-to-b dark:bg-taupe-950 ${accents[accent].empty}`} ${option?.bg === "bg-white" ? "dark:brightness-85" : ""} ${back ? "rotate-y-180" : ""}`}
    >
      {option && !option.image ? (
        <span
          className={`px-4 text-center text-xl font-semibold text-balance sm:text-2xl ${option.href ? zoom : ""} ${accents[accent].name}`}
        >
          {option.short}
        </span>
      ) : option?.image ? (
        <Image
          src={option.image}
          alt={option.name}
          fill
          sizes="176px"
          className={`${option.href ? zoom : ""} ${option.cover ? "object-cover" : "object-contain"}`}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`text-5xl font-medium opacity-70 select-none sm:text-7xl ${accents[accent].number}`}
        >
          ?
        </span>
      )}
      {/* Same ring as the hero step tiles. */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ${option ? "ring-gray-900/10 dark:ring-white/10" : accents[accent].emptyRing}`}
      />
      {option?.href && (
        <a
          href={option.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${option.name} on Amazon (opens in a new tab)`}
          // Covers the whole tile; the icon is just the visual cue.
          className={`absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-2 ${accents[accent].link}`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-2 right-2 flex h-10 items-center rounded-full px-2.5 bg-white/90 shadow-sm ring-1 transition-colors group-hover/tile:bg-white ${accents[accent].icon}`}
          >
            {/* Zero wide until hover/keyboard focus, so the circle grows to the
                left into an "Amazon" pill. Phones keep just the icon. */}
            <span className="w-0 overflow-hidden text-base font-semibold whitespace-nowrap opacity-0 transition-[width,opacity] duration-300 ease-out motion-reduce:transition-none mouse:group-hover/tile:w-18 mouse:group-hover/tile:opacity-100 mouse:group-has-[:focus-visible]/tile:w-18 mouse:group-has-[:focus-visible]/tile:opacity-100">
              <span className="pl-1">Amazon</span>
            </span>
            <ArrowTopRightOnSquareIcon className="size-5 flex-none" />
          </span>
        </a>
      )}
    </div>
  );
}

/** A tile that flips over to reveal each new pick (or the "?" again). */
function FlipTile({
  option,
  accent,
}: {
  option: Option | null;
  accent: Accent;
}) {
  const reduceMotion = useReducedMotion();
  // Two faces; every change flips the tile and draws the new pick on the face
  // that ends up showing.
  const [tile, setTile] = useState({
    flips: 0,
    faces: [option, null] as (Option | null)[],
    shown: option?.name ?? null,
  });
  const name = option?.name ?? null;
  if (name !== tile.shown) {
    const flips = tile.flips + 1;
    const faces = [...tile.faces];
    faces[flips % 2] = option;
    setTile({ flips, faces, shown: name });
  }

  return (
    <div className="min-w-0 max-w-44 flex-1 perspective-[1000px]">
      <motion.div
        className="relative aspect-2/3 w-full transform-3d"
        animate={{ rotateY: tile.flips * 180 }}
        transition={
          reduceMotion ? { duration: 0 } : { duration: 0.6, ease: "easeInOut" }
        }
      >
        <Face
          option={tile.faces[0]}
          accent={accent}
          showing={tile.flips % 2 === 0}
        />
        <Face
          option={tile.faces[1]}
          accent={accent}
          showing={tile.flips % 2 === 1}
          back
        />
      </motion.div>
    </div>
  );
}

function OptionBadge({
  option,
  selected,
  accent,
  onClick,
}: {
  option: Option;
  selected: boolean;
  accent: Accent;
  onClick: () => void;
}) {
  const a = accents[accent];
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex cursor-pointer items-center rounded-full px-3 py-1 text-left text-base font-medium ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${a.badge} ${selected ? a.selected : ""}`}
    >
      {/* Always there but zero wide until picked, so the checkmark can grow and
          the badge widens with it. Same timing as the tile's flip. */}
      <span
        aria-hidden="true"
        className={`flex-none transition-[width,scale] duration-600 ease-in-out motion-reduce:transition-none ${selected ? "w-6 scale-100" : "w-0 scale-0"}`}
      >
        <CheckIcon className="size-5" />
      </span>
      {/* Always leaves room for the padding and checkmark, so a long name on a
          narrow phone doesn't jump to a second line when picked. */}
      <span className="max-w-[calc(100cqw-3rem)]">{option.short}</span>
    </button>
  );
}

/** Time of day labels ("Morning", "At night"). */
export const timeClass =
  "mb-2 text-base font-semibold text-zinc-700 dark:text-zinc-300";

export function StepColumn({
  number,
  label,
  accent,
  className,
  tiles,
  children,
}: {
  number: number;
  label: string;
  accent: Accent;
  className: string;
  tiles: (Option | null)[];
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="flex gap-4">
        {tiles.map((option, i) => (
          <FlipTile key={i} option={option} accent={accent} />
        ))}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span
          className={`text-5xl font-semibold tracking-tight ${accents[accent].number}`}
        >
          {number}
        </span>
        <span className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          {label}
        </span>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export default function RoutineBuilder() {
  const [routine, setRoutine] = useState<Routine>(emptyRoutine);

  // Restore saved picks (after mount, so server and client render the same).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved) {
          setRoutine({
            cleanse: findOption(saved.cleanse) ? saved.cleanse : null,
            treat: findOption(saved.treat) ? saved.treat : null,
            protect: Array.isArray(saved.protect)
              ? saved.protect.filter((n: string) => kindOf(n))
              : [],
          });
        }
      } catch {
        // Ignore bad saved data.
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const update = (next: Routine) => {
    setRoutine(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (e.g. private mode): picks just won't persist.
    }
  };

  const pickOne = (key: "cleanse" | "treat", name: string) =>
    update({ ...routine, [key]: routine[key] === name ? null : name });

  const protectTiles = routine.protect.length
    ? routine.protect.map(findOption)
    : [null];

  return (
    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-16 lg:max-w-7xl lg:grid-cols-3 lg:gap-8">
      {/* Staggered like the hero tiles: steps rise left to right. */}
      <StepColumn
        number={1}
        label="Cleanse"
        accent="amber"
        className="lg:pt-36"
        tiles={[findOption(routine.cleanse)]}
      >
        <div className="@container flex flex-wrap gap-2">
          {cleanse.map((o) => (
            <OptionBadge
              key={o.name}
              option={o}
              accent="amber"
              selected={routine.cleanse === o.name}
              onClick={() => pickOne("cleanse", o.name)}
            />
          ))}
        </div>
      </StepColumn>

      <StepColumn
        number={2}
        label="Treat"
        accent="sky"
        className="lg:pt-18"
        tiles={[findOption(routine.treat)]}
      >
        <p className={timeClass}>At night</p>
        <div className="@container flex flex-wrap gap-2">
          {treat.map((o) => (
            <OptionBadge
              key={o.name}
              option={o}
              accent="sky"
              selected={routine.treat === o.name}
              onClick={() => pickOne("treat", o.name)}
            />
          ))}
        </div>
      </StepColumn>

      <StepColumn
        number={3}
        label="Protect"
        accent="emerald"
        className=""
        tiles={protectTiles}
      >
        <div className="space-y-4">
          {protectGroups.map((group) => (
            <div key={group.title}>
              <p className={timeClass}>
                {group.title}
              </p>
              <div className="@container flex flex-wrap gap-2">
                {group.options.map((o) => (
                  <OptionBadge
                    key={o.name}
                    option={o}
                    accent="emerald"
                    selected={routine.protect.includes(o.name)}
                    onClick={() =>
                      update({
                        ...routine,
                        protect: toggleProtect(routine.protect, o.name),
                      })
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </StepColumn>
    </div>
  );
}
