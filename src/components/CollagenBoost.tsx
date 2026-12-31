"use client";

import { useEffect, useRef, useState } from "react";
import useIsPhone from "./useIsPhone";

// ---- Layouts (SVG units) ----
// The SVG is only the skin; the "Surface" label and collagen meter are HTML so
// they use the site's type and stay readable at every width.
type Layout = {
  id: string;
  w: number;
  h: number;
  surfaceY: number;
  epiBottom: number;
  dermisTop: number;
  dermisBottom: number;
  labelY: number; // center of the "Surface" label
};

const WIDE: Layout = {
  id: "wide",
  w: 640,
  h: 300,
  surfaceY: 62,
  epiBottom: 100,
  dermisTop: 108,
  dermisBottom: 296,
  labelY: 84,
};

// Phones: taller than wide, drawn near actual size so cells and fibers read clearly.
const PHONE: Layout = {
  id: "phone",
  w: 360,
  h: 412,
  surfaceY: 26,
  epiBottom: 82,
  dermisTop: 90,
  dermisBottom: 426,
  labelY: 60,
};

const MODES = {
  aging: { label: "Aging skin" },
  tretinoin: { label: "With tretinoin" },
} as const;
type Mode = keyof typeof MODES;

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const frac = (n: number) => n - Math.floor(n);
const hash = (n: number) => frac(Math.sin(n * 12.9898) * 43758.5453);

// ---- Fibroblasts: spindle-shaped cells spread through the deeper layer ----
const CELL_COUNT = 12;
const makeCells = ({ w, dermisTop, dermisBottom }: Layout) =>
  Array.from({ length: CELL_COUNT }, (_, i) => ({
    // R2 sequence: evenly spread, no clumps or gaps
    x: 30 + frac(0.5 + i * 0.7548776662) * (w - 60),
    y:
      dermisTop +
      26 +
      frac(0.5 + i * 0.569840291) * (dermisBottom - dermisTop - 52),
    angle: (hash(i + 400) - 0.5) * 0.5, // radians, roughly parallel to the surface
  }));
type FibroCell = ReturnType<typeof makeCells>[number];
const SPINDLE =
  "M-26 0 C-16 -2 -9 -7 0 -7 C9 -7 16 -2 26 0 C16 2 9 7 0 7 C-9 7 -16 2 -26 0 Z";
const TIP = 24;

// ---- Collagen fibers grow out of both ends of each fibroblast ----
const FIBERS_PER_CELL = 6;
const AGING_PER_CELL = 2;
type Fiber = {
  cell: number;
  rank: number;
  angle: number;
  len: number;
  amp: number;
  wave: number;
  phase: number;
};
const makeFibers = (cells: FibroCell[]): Fiber[] =>
  cells.flatMap((c, ci) =>
    Array.from({ length: FIBERS_PER_CELL }, (_, r) => {
      const h = (k: number) => hash(ci * 31.7 + r * 7.1 + k);
      const side = r % 2 === 0 ? 0 : Math.PI; // alternate right / left tip
      return {
        cell: ci,
        rank: r,
        angle: c.angle + side + (h(1) - 0.5) * 0.8,
        len: 100 + h(2) * 90,
        amp: 2.5 + h(3) * 3,
        wave: 34 + h(4) * 24,
        phase: h(5) * Math.PI * 2,
      };
    }),
  );

// Everything that stays fixed for a layout, worked out once.
const makeScene = (layout: Layout) => {
  const cells = makeCells(layout);
  return { ...layout, cells, fibers: makeFibers(cells) };
};
type Scene = ReturnType<typeof makeScene>;
const WIDE_SCENE = makeScene(WIDE);
const PHONE_SCENE = makeScene(PHONE);

function fiberPath(c: FibroCell, f: Fiber, drawn: number, time: number) {
  const tipSide = Math.cos(f.angle - c.angle) >= 0 ? 1 : -1;
  const sx = c.x + Math.cos(c.angle) * TIP * tipSide;
  const sy = c.y + Math.sin(c.angle) * TIP * tipSide;
  const cos = Math.cos(f.angle);
  const sin = Math.sin(f.angle);
  const pts: string[] = [];
  const total = f.len * drawn;
  for (let d = 0; d <= total; d += 4) {
    // waviness starts at zero at the cell so fibers leave the tip cleanly
    const w =
      Math.min(d / 20, 1) *
      f.amp *
      Math.sin((2 * Math.PI * d) / f.wave + f.phase + time * 0.6);
    pts.push(
      `${d ? "L" : "M"}${(sx + d * cos - w * sin).toFixed(1)} ${(sy + d * sin + w * cos).toFixed(1)}`,
    );
  }
  return pts.join("");
}

function surfacePath({ w, surfaceY }: Layout, amp: number) {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 4) {
    const y =
      surfaceY +
      amp * (Math.sin(x / 26) * 0.7 + Math.sin(x / 11 + 1) * 0.3);
    pts.push(`${x ? "L" : "M"}${x} ${y.toFixed(1)}`);
  }
  return pts.join("");
}

type Anim = { time: number; boost: number; intro: number };

/** The skin drawing itself, composed for one layout. */
function Skin({
  scene,
  anim,
  className,
}: {
  scene: Scene;
  anim: Anim;
  className: string;
}) {
  const { id, w, h, epiBottom, dermisTop, cells } = scene;
  const { time, boost, intro } = anim;
  const active = lerp(AGING_PER_CELL, FIBERS_PER_CELL, boost);
  const surfaceAmp = lerp(14, 1.5, boost);

  const fibers = scene.fibers.map((f, i) => {
    const presence = clamp01(active - f.rank) * intro; // new fibers spin out of the cells as collagen builds
    if (presence <= 0) return null;
    const d = fiberPath(cells[f.cell], f, presence, time);
    // aging collagen is broken into fragments; with tretinoin the bundles are continuous
    const dash = `${lerp(16, 600, boost)} ${lerp(10, 0, boost)}`;
    return (
      <g key={i}>
        <path
          d={d}
          fill="none"
          stroke="#7dd3fc"
          strokeWidth={lerp(3.5, 6, boost)}
          strokeLinecap="round"
          strokeDasharray={dash}
          opacity={lerp(0.7, 0.95, boost)}
        />
        <path
          d={d}
          fill="none"
          stroke="#0284c7"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeDasharray={dash}
          opacity={lerp(0.45, 0.8, boost)}
        />
      </g>
    );
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={`w-full dark:brightness-85 ${className}`}
      role="img"
      aria-label="Skin cross-section showing the collagen mesh under the surface, sparse in aging skin and dense with tretinoin."
    >
      <defs>
        <clipPath id={`cb-dermis-${id}`}>
          <rect
            x={0}
            y={dermisTop - 6}
            width={w}
            height={h - dermisTop + 6}
          />
        </clipPath>
      </defs>

      {/* Dermis */}
      <rect
        x={0}
        y={epiBottom}
        width={w}
        height={h - epiBottom}
        fill="#fbe9e4"
      />

      <g clipPath={`url(#cb-dermis-${id})`}>
        {fibers}
        {/* Fibroblasts */}
        {cells.map((c, i) => {
          const pulse = 1 + boost * 0.08 * Math.sin(time * 2.5 + i);
          return (
            <g
              key={i}
              transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${((c.angle * 180) / Math.PI).toFixed(1)}) scale(${pulse})`}
              opacity={lerp(0.6, 1, boost)}
            >
              <path
                d={SPINDLE}
                fill="#f0a9a9"
                stroke="#d58a8a"
                strokeWidth={1}
              />
            </g>
          );
        })}
      </g>

      {/* Epidermis + surface (wrinkles get shallower as collagen builds) */}
      <path
        d={`${surfacePath(scene, surfaceAmp)} L${w} ${epiBottom} L0 ${epiBottom} Z`}
        fill="#f6d9cf"
      />
      <path
        d={surfacePath(scene, surfaceAmp)}
        fill="none"
        stroke="#e0aa9c"
        strokeWidth={2}
      />
    </svg>
  );
}

export default function CollagenBoost({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("aging");
  const [anim, setAnim] = useState<Anim>({ time: 0, boost: 0, intro: 0 });
  const modeRef = useRef<Mode>(mode);
  const isPhone = useIsPhone();

  // Keep the animation loop reading the current mode without restarting it.
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const selectMode = (m: Mode) => {
    setMode(m);
    // Reduced motion: no animation loop, so jump straight to the end state.
    if (reducedMotion()) {
      setAnim((a) => ({ ...a, boost: m === "tretinoin" ? 1 : 0 }));
    }
  };

  useEffect(() => {
    if (reducedMotion()) {
      // Reduced motion: show the fibers fully grown, no animation.
      const id = requestAnimationFrame(() =>
        setAnim((a) => ({ ...a, intro: 1 })),
      );
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setAnim(({ time, boost, intro }) => {
        const target = modeRef.current === "tretinoin" ? 1 : 0;
        return {
          time: time + dt,
          intro: Math.min(intro + dt / 2.5, 1), // fibers grow out of the cells on load
          // ramp gradually so it reads as "builds up over time"
          boost:
            boost +
            Math.sign(target - boost) *
              Math.min(Math.abs(target - boost), dt / 3),
        };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { boost, intro } = anim;
  const amount =
    (lerp(AGING_PER_CELL, FIBERS_PER_CELL, boost) / FIBERS_PER_CELL) * intro;

  // The drawing plus its "Surface" label. Before the screen size is known
  // (server render) both layouts are output and the sm: classes show the right one.
  const picture = (scene: Scene) => (
    <>
      <Skin scene={scene} anim={anim} className="block" />
      <span
        aria-hidden="true"
        className="absolute left-3 -translate-y-1/2 rounded-full bg-white/90 px-2 py-0.5 text-base font-semibold whitespace-nowrap text-zinc-800 shadow-sm ring-1 ring-zinc-900/10 dark:bg-taupe-900/90 dark:text-zinc-200 dark:ring-white/10"
        style={{ top: `${(scene.labelY / scene.h) * 100}%` }}
      >
        Surface
      </span>
    </>
  );

  return (
    <figure className={`mx-auto w-full max-w-md sm:max-w-none ${className}`}>
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        {/* Underline tabs (like the navbar active link): their own row on phones, inside the animation (top left) on wider screens. */}
        <div
          role="group"
          aria-label="Skin type"
          className="flex gap-x-4 px-4 pt-3 sm:absolute sm:top-3 sm:left-4 sm:z-10 sm:p-0"
        >
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectMode(m)}
              aria-pressed={mode === m}
              className={`border-b-2 pb-0.5 text-base font-semibold transition-colors hover:cursor-pointer ${
                mode === m
                  ? "border-sky-600 text-zinc-900 dark:border-sky-500 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-200"
              }`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>

        {/* Collagen meter: its own row on phones, top right on wider screens. */}
        <div
          aria-hidden="true"
          className="flex items-center gap-x-3 px-4 pt-2 pb-3 sm:absolute sm:top-3 sm:right-3 sm:z-10 sm:block sm:w-44 sm:p-0"
        >
          <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
            Collagen
          </p>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-sky-100 ring-1 ring-sky-500/30 sm:mt-1 dark:bg-sky-950">
            <div
              className="h-full rounded-full bg-sky-500"
              style={{ width: `${amount * 100}%` }}
            />
          </div>
        </div>

        {isPhone !== false && (
          <div className="relative sm:hidden">{picture(PHONE_SCENE)}</div>
        )}
        {isPhone !== true && (
          <div className="relative hidden sm:block">{picture(WIDE_SCENE)}</div>
        )}

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
      </div>
    </figure>
  );
}
