"use client";

import { useEffect, useRef, useState } from "react";
import skinTagColors from "./skinTagColors";
import SkinPlaceholder from "./SkinPlaceholder";
import useIsPhone from "./useIsPhone";

// Two animations that share one skin drawing, so they always match:
// chemical (acid dissolves the glue) and mechanical (grit scrapes and cuts).
type Kind = "chemical" | "mechanical";

// ---- Layouts (SVG units) ----
// The SVG is only the picture; labels are HTML so they stay readable at every width.
type Layout = {
  id: string;
  w: number;
  h: number;
  surfaceY: number; // top of the living skin; dead cells sit on it
  baseY: number; // bottom of the living cells
  rows: number; // rows of living cells
  grains: number; // pieces of grit
  cuts: { x: number; depth: number; w: number }[]; // x is a fraction of the width
};

const WIDE: Layout = {
  id: "wide",
  w: 640,
  h: 340,
  surfaceY: 128,
  baseY: 306,
  rows: 10,
  grains: 7,
  cuts: [
    { x: 0.14, depth: 44, w: 15 },
    { x: 0.33, depth: 64, w: 19 },
    { x: 0.5, depth: 38, w: 13 },
    { x: 0.69, depth: 72, w: 21 },
    { x: 0.87, depth: 50, w: 16 },
  ],
};

// Phones: taller than wide, drawn near actual size so cells read clearly.
const PHONE: Layout = {
  id: "phone",
  w: 360,
  h: 450,
  surfaceY: 150,
  baseY: 408,
  rows: 14,
  grains: 5,
  cuts: [
    { x: 0.13, depth: 56, w: 16 },
    { x: 0.37, depth: 78, w: 20 },
    { x: 0.62, depth: 48, w: 14 },
    { x: 0.86, depth: 70, w: 19 },
  ],
};

// ---- Timing (seconds) ----
const LOOP = 10;
const FADE = 0.5; // fade between the end of one loop and the start of the next
const STILL = 8.6; // the frame shown with reduced motion
const GRIT_START = 1;
const GRIT_PASS = 2; // one sweep across; three sweeps in total

// ---- Colors (same skin as CellTurnover) ----
type RGB = [number, number, number];
const LIVING_TOP: RGB = [242, 204, 178];
const LIVING_BOTTOM: RGB = [240, 182, 176];
const DEAD_A: RGB = [158, 140, 122];
const DEAD_B: RGB = [190, 174, 156];

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);
const ease = (n: number) => {
  const v = clamp01(n);
  return v * v * (3 - 2 * v);
};
const frac = (n: number) => n - Math.floor(n);
const hash = (n: number) => frac(Math.sin(n * 12.9898) * 43758.5453);
const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
/** 0 -> 1 -> 0: fades in at `from` and out at `to`. */
const during = (t: number, from: number, to = Infinity) =>
  ease((t - from) / 0.4) * (1 - ease((t - to) / 0.4));

// ---- Grit path: right, left, right ----
const GRIT_MARGIN = 90; // how far past the edges the grit travels
const gritX = (t: number, w: number) => {
  const p = clamp01((t - GRIT_START) / (GRIT_PASS * 3)) * 3;
  const pass = Math.min(2, Math.floor(p));
  const f = ease(p - pass);
  return -GRIT_MARGIN + (w + GRIT_MARGIN * 2) * (pass % 2 ? 1 - f : f);
};
/** When the grit crosses `x` on a given pass (0, 1 or 2). */
const hitTime = (x: number, pass: number, w: number) => {
  const g = (x + GRIT_MARGIN) / (w + GRIT_MARGIN * 2);
  const target = pass % 2 ? 1 - g : g;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2;
    if (ease(m) < target) lo = m;
    else hi = m;
  }
  return GRIT_START + (pass + lo) * GRIT_PASS;
};

// ---- Everything that stays fixed for a layout, worked out once ----
const DEAD_ROWS = 3;
const DEAD_GAP = 12; // height of one row of dead cells
const CELL_W = 34;

const makeScene = (layout: Layout) => {
  const { w, surfaceY, baseY, rows } = layout;
  const cols = Math.ceil(w / CELL_W) + 1;

  const living = Array.from({ length: rows }, (_, r) => {
    const p = r / (rows - 1); // 0 = just under the surface, 1 = deepest
    return Array.from({ length: cols }, (_, i) => ({
      key: `${r}-${i}`,
      x: i * CELL_W + (r % 2 ? CELL_W / 2 : 0),
      y: surfaceY + 8 + (baseY - surfaceY - 16) * (0.7 * p + 0.3 * p * p),
      ry: 4.5 + p * 5,
      nucleus: clamp01((p - 0.25) / 0.5),
      fill: mix(LIVING_TOP, LIVING_BOTTOM, p),
    }));
  }).flat();

  const dead = Array.from({ length: DEAD_ROWS }, (_, r) =>
    Array.from({ length: cols }, (_, i) => {
      const n = r * 100 + i + 1;
      const seed = hash(n);
      const x = i * CELL_W + (r % 2 ? CELL_W / 2 : 0);
      const at = Math.min(Math.max(x, 0), w);
      const pass = r === DEAD_ROWS - 1 ? 0 : seed < 0.55 ? 1 : 2;
      return {
        key: n,
        row: r,
        x,
        y: surfaceY - 6 - r * DEAD_GAP,
        seed,
        seed2: hash(n + 500),
        fill: mix(DEAD_A, DEAD_B, seed),
        stays: r === 0 && seed < 0.3, // grit misses some, so the result is patchy
        dir: pass % 2 ? -1 : 1,
        hit: hitTime(at, pass, w),
        glueX: x + CELL_W / 2,
        glueHit: hitTime(at, DEAD_ROWS - 1 - r, w),
      };
    }),
  ).flat();

  const drops = Array.from({ length: Math.ceil(w / 34) }, (_, i) => ({
    x: 17 + i * 34 + (hash(i + 900) - 0.5) * 14,
    start: 0.4 + hash(i + 920) * 1.3,
  }));

  const cuts = layout.cuts.map((cut) => ({
    ...cut,
    x: cut.x * w,
    hits: [0, 1, 2].map((pass) => hitTime(cut.x * w, pass, w)),
  }));

  const grains = Array.from({ length: layout.grains }, (_, i) => {
    const r = 12 + hash(i + 70) * 5;
    return {
      dx: (i - (layout.grains - 1) / 2) * 22,
      dy: -17 - (i % 2) * 17,
      fill: mix([120, 84, 52], [164, 120, 78], hash(i + 4)),
      points: Array.from({ length: 9 }, (_, v) => {
        const a = (v / 9) * Math.PI * 2;
        const len = r * (v % 2 ? 0.68 : 1.15);
        return `${(Math.cos(a) * len).toFixed(1)},${(Math.sin(a) * len).toFixed(1)}`;
      }).join(" "),
    };
  });

  return { ...layout, living, dead, drops, cuts, grains };
};
type Scene = ReturnType<typeof makeScene>;
const WIDE_SCENE = makeScene(WIDE);
const PHONE_SCENE = makeScene(PHONE);

/** Dead cells and the glue that holds them on. */
function DeadCells({ scene, kind, t }: { scene: Scene; kind: Kind; t: number }) {
  const chemical = kind === "chemical";
  return (
    <>
      {scene.dead.map((cell) => {
        const gone = chemical
          ? ease((t - 2.6 - cell.seed2 * 1.3) / 0.9)
          : ease((t - cell.glueHit) / 0.15);
        if (gone >= 1) return null;
        return (
          <circle
            key={cell.key}
            cx={cell.glueX.toFixed(1)}
            cy={cell.y + 5}
            r={3.5}
            fill="#fbbf24"
            stroke="#b45309"
            strokeOpacity={0.7}
            strokeWidth={0.8}
            opacity={(1 - gone).toFixed(2)}
          />
        );
      })}
      {scene.dead.map((cell) => {
        const { seed, row } = cell;
        let dx = 0;
        let dy = 0;
        let rot = (seed - 0.5) * 7; // degrees
        let opacity = 1;
        if (chemical) {
          // top row lets go first; each cell drifts up and fades
          const start = 4 + (DEAD_ROWS - 1 - row) * 0.55 + seed * 0.9;
          const p = clamp01((t - start) / 2.4);
          dx = Math.sin(p * 4 + seed * 6) * 14 * p;
          dy = -p * p * 110 - p * 8;
          rot += p * (seed - 0.5) * 90;
          opacity = 1 - ease((p - 0.45) / 0.55);
        } else if (cell.stays) {
          rot += ease((t - cell.hit) / 0.4) * (cell.seed2 - 0.5) * 60;
        } else {
          // ripped off in the direction the grit is moving
          const p = clamp01((t - cell.hit) / 1.1);
          dx = cell.dir * p * (90 + seed * 70);
          dy = -p * 70 * (1 - p * 0.4) - p * 20;
          rot += p * cell.dir * (230 + seed * 230);
          opacity = 1 - ease((p - 0.5) / 0.5);
        }
        if (opacity <= 0) return null;
        return (
          <ellipse
            key={cell.key}
            rx={17.5}
            ry={5}
            transform={`translate(${(cell.x + dx).toFixed(1)} ${(cell.y + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`}
            fill={cell.fill}
            stroke="rgb(130,95,80)"
            strokeOpacity={0.68}
            strokeWidth={0.8}
            opacity={opacity.toFixed(2)}
          />
        );
      })}
    </>
  );
}

function Acid({ scene, t }: { scene: Scene; t: number }) {
  const { id, w, surfaceY } = scene;
  const soak = ease((t - 1.6) / 1.2) * (1 - ease((t - 6) / 1.5));
  return (
    <>
      <rect
        x={0}
        y={surfaceY - 56}
        width={w}
        height={58}
        fill={`url(#ex-acid-${id})`}
        opacity={soak.toFixed(2)}
      />
      {scene.drops.map((drop) => {
        const p = (t - drop.start) / 1.1;
        if (p <= 0 || p >= 1) return null;
        const y = -14 + p * p * (surfaceY - 24);
        return (
          <path
            key={drop.x}
            transform={`translate(${drop.x.toFixed(1)} ${y.toFixed(1)})`}
            d="M0 -11 C2 -4 7 0 6 4 A6 6 0 0 1 -6 4 C-7 0 -2 -4 0 -11 Z"
            fill="#38bdf8"
            stroke="#0284c7"
            strokeWidth={0.8}
          />
        );
      })}
    </>
  );
}

function Cuts({ scene, t }: { scene: Scene; t: number }) {
  const { id, surfaceY } = scene;
  return scene.cuts.map(({ x, depth, w, hits }, i) => {
    // each pass of the grit opens the cut further
    const g =
      0.4 * ease((t - hits[0]) / 0.25) +
      0.3 * ease((t - hits[1]) / 0.25) +
      0.3 * ease((t - hits[2]) / 0.25);
    if (g <= 0) return null;
    const d = depth * g;
    const half = (w * (0.4 + 0.6 * g)) / 2;
    const j = i % 2 ? 3 : -3; // jagged one way or the other
    const pts = [
      [-half, 0],
      [-half * 0.45 + j, d * 0.35],
      [-half * 0.5, d * 0.55],
      [j, d],
      [half * 0.5, d * 0.6],
      [half * 0.35 + j, d * 0.32],
      [half, 0],
    ];
    return (
      <g key={x}>
        <circle
          cx={x}
          cy={surfaceY + d * 0.5}
          r={30 + 36 * g}
          fill={`url(#ex-inflame-${id})`}
          opacity={(g * (0.85 + 0.15 * Math.sin(t * 5 + i))).toFixed(2)}
        />
        <polygon
          points={pts
            .map(([px, py]) => `${(x + px).toFixed(1)},${(surfaceY + py).toFixed(1)}`)
            .join(" ")}
          fill="#7f1d1d"
          stroke="#dc2626"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </g>
    );
  });
}

function Grit({ scene, t }: { scene: Scene; t: number }) {
  if (t < GRIT_START || t > GRIT_START + GRIT_PASS * 3) return null;
  const gx = gritX(t, scene.w);
  return scene.grains.map((grain, i) => {
    const y = scene.surfaceY + grain.dy + Math.sin(t * 22 + i) * 3;
    return (
      <polygon
        key={i}
        points={grain.points}
        transform={`translate(${(gx + grain.dx).toFixed(1)} ${y.toFixed(1)}) rotate(${(gx * 1.15 + i * 57).toFixed(1)})`}
        fill={grain.fill}
        stroke="#3b2615"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    );
  });
}

const ARIA: Record<Kind, string> = {
  chemical:
    "Animation of chemical exfoliation: acid soaks into the layer of dead cells on the skin, dissolves the bonds between them, and they let go, leaving the skin underneath intact.",
  mechanical:
    "Animation of mechanical exfoliation: rough grit scrapes back and forth across the skin, rips dead cells off unevenly, and leaves microscopic lacerations.",
};

/** The drawing itself, composed for one layout. */
function Skin({ scene, kind, t }: { scene: Scene; kind: Kind; t: number }) {
  const { id: layoutId, w, h, surfaceY, baseY } = scene;
  const id = `${kind}-${layoutId}`;
  const ids = { ...scene, id };
  // Only what changes fades between loops; the living skin stays put.
  const fade = Math.min(ease(t / FADE), ease((LOOP - t) / FADE)).toFixed(2);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="block w-full dark:brightness-85"
      role="img"
      aria-label={ARIA[kind]}
    >
      <defs>
        <clipPath id={`ex-skin-${id}`}>
          <rect x={0} y={surfaceY} width={w} height={h - surfaceY} />
        </clipPath>
        <linearGradient id={`ex-acid-${id}`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0%" stopColor="#38bdf8" stopOpacity={0} />
          <stop offset="45%" stopColor="#38bdf8" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.55} />
        </linearGradient>
        <radialGradient id={`ex-inflame-${id}`}>
          <stop offset="0%" stopColor="rgb(220,38,38)" stopOpacity={0.6} />
          <stop offset="100%" stopColor="rgb(220,38,38)" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Living skin */}
      <rect x={0} y={surfaceY} width={w} height={h - surfaceY} fill="#fbeee8" />
      {scene.living.map((cell) => (
        <g
          key={cell.key}
          transform={`translate(${cell.x} ${cell.y.toFixed(1)})`}
        >
          <ellipse
            rx={16}
            ry={cell.ry.toFixed(1)}
            fill={cell.fill}
            stroke="rgb(130,95,80)"
            strokeOpacity={0.28}
            strokeWidth={0.8}
          />
          {cell.nucleus > 0 && (
            <ellipse
              rx={(4.5 * cell.nucleus).toFixed(1)}
              ry={(2.8 * cell.nucleus).toFixed(1)}
              fill="rgb(214,150,148)"
              opacity={0.55}
            />
          )}
        </g>
      ))}
      <rect x={0} y={baseY} width={w} height={h - baseY} fill="#f3d3cd" />
      <line
        x1={0}
        x2={w}
        y1={baseY}
        y2={baseY}
        stroke="#e3aaa2"
        strokeDasharray="4 4"
      />
      <line
        x1={0}
        x2={w}
        y1={surfaceY}
        y2={surfaceY}
        stroke="#e0aa9c"
        strokeWidth={2}
      />

      <g opacity={fade}>
        {kind === "mechanical" && (
          <g clipPath={`url(#ex-skin-${id})`}>
            <Cuts scene={ids} t={t} />
          </g>
        )}
        <DeadCells scene={scene} kind={kind} t={t} />
        {kind === "chemical" ? (
          <>
            <Acid scene={ids} t={t} />
            {/* The surface shines once it's clear */}
            <line
              x1={0}
              x2={w}
              y1={surfaceY}
              y2={surfaceY}
              stroke="#38bdf8"
              strokeWidth={4}
              opacity={ease((t - 6.8) / 1.2).toFixed(2)}
            />
          </>
        ) : (
          <Grit scene={scene} t={t} />
        )}
      </g>
    </svg>
  );
}

type Tag = {
  text: string;
  y: number;
  show: number; // opacity
  side?: "left" | "right"; // centered when left out
  color: keyof typeof skinTagColors;
};

function tagsFor(kind: Kind, { surfaceY, baseY, cuts }: Scene, t: number): Tag[] {
  const end = LOOP - FADE;
  const above = surfaceY - 62;
  const living: Tag = { text: "Living cells", color: "layer", y: baseY - 18, show: 1, side: "right" };
  if (kind === "chemical") {
    const y = surfaceY + 38;
    return [
      living,
      { text: "Dead cells", color: "layer", y: above, show: during(t, 0, 3.4), side: "right" },
      { text: "Acid", color: "feature", y: 28, show: during(t, 0.4, 2.6), side: "left" },
      { text: "Bond dissolves", color: "feature", y, show: during(t, 2.7, 4.7) },
      { text: "Dead cells let go", color: "feature", y, show: during(t, 5.2, 7) },
      { text: "Skin stays intact", color: "feature", y, show: during(t, 7.5, end) },
    ];
  }
  const deepest = Math.max(...cuts.map((c) => c.depth));
  return [
    living,
    { text: "Dead cells", color: "layer", y: above, show: during(t, 0, 1), side: "right" },
    { text: "Rough grit", color: "feature", y: 28, show: during(t, 1, 6.6) },
    {
      text: "Microscopic lacerations",
      y: surfaceY + deepest + 26,
      show: during(t, 3, end),
      color: "danger",
    },
    { text: "Uneven, patchy surface", color: "feature", y: surfaceY - 46, show: during(t, 7.5, end) },
  ];
}

const SIDE = { left: "left-3", right: "right-3" };

export default function Exfoliation({
  kind,
  className = "",
}: {
  kind: Kind;
  className?: string;
}) {
  const [t, setT] = useState(0);
  const figureRef = useRef<HTMLElement>(null);
  const isPhone = useIsPhone();

  // Plays only while on screen, so the story starts when the reader gets to it.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setT(STILL));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setT((prev) => (prev + dt) % LOOP);
      raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        cancelAnimationFrame(raf);
        if (entries[entries.length - 1].isIntersecting) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 },
    );
    if (figureRef.current) observer.observe(figureRef.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const picture = (scene: Scene) => (
    <>
      {isPhone === null ? (
        <SkinPlaceholder w={scene.w} h={scene.h} />
      ) : (
        <Skin scene={scene} kind={kind} t={t} />
      )}
      {tagsFor(kind, scene, t).map((tag) => (
        <span
          key={tag.text}
          aria-hidden="true"
          className={`absolute -translate-y-1/2 rounded-full px-2.5 py-0.5 text-base/6 font-semibold whitespace-nowrap shadow-sm ring-1 ${
            tag.side ? SIDE[tag.side] : "left-1/2 -translate-x-1/2"
          } ${skinTagColors[tag.color]}`}
          style={{
            top: `${(tag.y / scene.h) * 100}%`,
            opacity: tag.show.toFixed(2),
          }}
        >
          {tag.text}
        </span>
      ))}
    </>
  );

  return (
    <figure
      ref={figureRef}
      className={`mx-auto w-full max-w-md sm:max-w-none ${className}`}
    >
      {/* Same frame as the other animations. Before the screen size is known
          (server render) both layouts are output and sm: shows the right one. */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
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
