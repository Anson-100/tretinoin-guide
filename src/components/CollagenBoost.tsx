"use client";

import { useEffect, useRef, useState } from "react";

// ---- Layout (SVG units) ----
// The SVG is only the skin; the "Surface" label and collagen meter are HTML on
// top of it so they use the site's type and stay readable at every width.
const VIEW_W = 640;
const VIEW_H = 300;
const SURFACE_Y = 62;
const EPI_BOTTOM = 100;
const DERMIS_TOP = 108;
const DERMIS_BOTTOM = 296;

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
const CELLS = Array.from({ length: CELL_COUNT }, (_, i) => ({
  // R2 sequence: evenly spread, no clumps or gaps
  x: 30 + frac(0.5 + i * 0.7548776662) * (VIEW_W - 60),
  y:
    DERMIS_TOP +
    26 +
    frac(0.5 + i * 0.569840291) * (DERMIS_BOTTOM - DERMIS_TOP - 52),
  angle: (hash(i + 400) - 0.5) * 0.5, // radians, roughly parallel to the surface
}));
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
const FIBERS: Fiber[] = CELLS.flatMap((c, ci) =>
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

function fiberPath(f: Fiber, drawn: number, time: number) {
  const c = CELLS[f.cell];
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

function surfacePath(amp: number) {
  const pts: string[] = [];
  for (let x = 0; x <= VIEW_W; x += 4) {
    const y =
      SURFACE_Y +
      amp * (Math.sin(x / 26) * 0.7 + Math.sin(x / 11 + 1) * 0.3);
    pts.push(`${x ? "L" : "M"}${x} ${y.toFixed(1)}`);
  }
  return pts.join("");
}

export default function CollagenBoost({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("aging");
  const [anim, setAnim] = useState({ time: 0, boost: 0, intro: 0 });
  const modeRef = useRef<Mode>(mode);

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

  const { time, boost, intro } = anim;
  const active = lerp(AGING_PER_CELL, FIBERS_PER_CELL, boost);
  const surfaceAmp = lerp(14, 1.5, boost);
  const amount = (active / FIBERS_PER_CELL) * intro;

  const fibers = FIBERS.map((f, i) => {
    const presence = clamp01(active - f.rank) * intro; // new fibers spin out of the cells as collagen builds
    if (presence <= 0) return null;
    const d = fiberPath(f, presence, time);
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

  // Small HTML labels over the SVG share one style (same as the turnover tags).
  const tagClass =
    "rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-zinc-800 shadow-sm ring-1 ring-zinc-900/10 sm:text-sm dark:bg-taupe-900/90 dark:text-zinc-200 dark:ring-white/10";

  return (
    <figure className={`w-full ${className}`}>
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        {/* Underline tabs (like the navbar active link) inside the animation (top left; the meter is top right). */}
        <div
          role="group"
          aria-label="Skin type"
          className="absolute top-2 left-3 z-10 flex gap-x-4 sm:top-3 sm:left-4"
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
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block w-full dark:brightness-85"
          role="img"
          aria-label="Skin cross-section showing the collagen mesh under the surface, sparse in aging skin and dense with tretinoin."
        >
          <defs>
            <clipPath id="cb-dermis">
              <rect
                x={0}
                y={DERMIS_TOP - 6}
                width={VIEW_W}
                height={VIEW_H - DERMIS_TOP + 6}
              />
            </clipPath>
          </defs>

          {/* Dermis */}
          <rect
            x={0}
            y={EPI_BOTTOM}
            width={VIEW_W}
            height={VIEW_H - EPI_BOTTOM}
            fill="#fbe9e4"
          />

          <g clipPath="url(#cb-dermis)">
            {fibers}
            {/* Fibroblasts */}
            {CELLS.map((c, i) => {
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
            d={`${surfacePath(surfaceAmp)} L${VIEW_W} ${EPI_BOTTOM} L0 ${EPI_BOTTOM} Z`}
            fill="#f6d9cf"
          />
          <path
            d={surfacePath(surfaceAmp)}
            fill="none"
            stroke="#e0aa9c"
            strokeWidth={2}
          />
        </svg>

        {/* "Surface" label, over the top layer */}
        <span
          aria-hidden="true"
          className={`absolute left-3 -translate-y-1/2 ${tagClass}`}
          style={{ top: `${(84 / VIEW_H) * 100}%` }}
        >
          Surface
        </span>

        {/* Collagen meter */}
        <div
          aria-hidden="true"
          className="absolute top-2 right-3 w-28 sm:top-3 sm:w-44"
        >
          <p className="text-xs font-semibold text-zinc-800 sm:text-sm dark:text-zinc-200">
            Collagen
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-sky-100 ring-1 ring-sky-500/30 dark:bg-sky-950">
            <div
              className="h-full rounded-full bg-sky-500"
              style={{ width: `${amount * 100}%` }}
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
      </div>
    </figure>
  );
}
