"use client";

import { useEffect, useRef, useState } from "react";
import skinTagColors from "./skinTagColors";
import SkinPlaceholder from "./SkinPlaceholder";
import useIsPhone from "./useIsPhone";
import PairButtons from "@/components/PairButtons";

// ---- Layouts (SVG units) ----
// Like the other skin animations: the SVG is only the drawing, and the tags,
// buttons and meter are HTML so they stay readable at every width.
type Layout = {
  id: string;
  w: number;
  h: number;
  corneumY: number; // bottom of the outer (dead) layer; it gets thinner from the top
  cols: number;
  rays: number; // new rays per second
};

const WIDE: Layout = {
  id: "wide",
  w: 640,
  h: 340,
  corneumY: 176,
  cols: 20,
  rays: 15,
};

const PHONE: Layout = {
  id: "phone",
  w: 360,
  h: 390,
  corneumY: 196,
  cols: 11,
  rays: 9,
};

const DEAD_ROW = 9; // height of one row of dead cells
const LIVING_ROW = 21;
const ROWS_NORMAL = 5;
const ROWS_TRETINOIN = 2;
const FILM = 11; // sunscreen thickness

// Share of the rays each layer stops. Picked to show the idea, not measured
// values, so the page never shows them as numbers. Nothing stops every ray.
const STOPPED_NORMAL = 0.55;
const STOPPED_TRETINOIN = 0.15;
const STOPPED_SUNSCREEN = 0.87;

// ---- Rays ----
const SPEED = 190; // units per second
const SLANT = 0.35; // sideways movement per unit down
const RAY_LENGTH = 30;
const FADE_SECONDS = 0.55;

type Fate = "falling" | "bounced" | "absorbed" | "hit";
type Ray = {
  id: number;
  x: number;
  y: number;
  fate: Fate;
  stopY: number | null; // set once the ray reaches the skin (or sunscreen)
  age: number; // seconds since it stopped
};

// thin: 0 = normal outer layer, 1 = on Tretinoin. film: 0 = bare, 1 = sunscreen.
// burn: how red the living cells are.
type Anim = {
  thin: number;
  film: number;
  burn: number;
  rays: Ray[];
  spawned: number;
  due: number;
};

const START: Anim = {
  thin: 0,
  film: 0,
  burn: 0.25,
  rays: [],
  spawned: 0,
  due: 0,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);
const frac = (n: number) => n - Math.floor(n);
const hash = (n: number) => frac(Math.sin(n * 12.9898) * 43758.5453);
const approach = (from: number, to: number, step: number) =>
  from + Math.sign(to - from) * Math.min(Math.abs(to - from), step);

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;
const LIVING: RGB = [240, 182, 176];
const BURNT: RGB = [222, 84, 72];

/** Share of the UV that reaches the living cells. */
const getsThrough = (thin: number, film: number) =>
  (1 - lerp(STOPPED_NORMAL, STOPPED_TRETINOIN, thin)) *
  (1 - STOPPED_SUNSCREEN * film);

const surfaceOf = (layout: Layout, thin: number) =>
  layout.corneumY - DEAD_ROW * lerp(ROWS_NORMAL, ROWS_TRETINOIN, thin);

/** Moves everything forward by `dt` seconds. */
function step(
  prev: Anim,
  layout: Layout,
  onTretinoin: boolean,
  sunscreen: boolean,
  dt: number,
): Anim {
  const thin = approach(prev.thin, onTretinoin ? 1 : 0, dt / 1.5);
  const film = approach(prev.film, sunscreen ? 1 : 0, dt / 0.8);
  const burn = approach(prev.burn, getsThrough(thin, film), dt / 4);
  const surfaceY = surfaceOf(layout, thin);
  const filmY = surfaceY - FILM * film;

  const rays: Ray[] = [];
  for (const old of prev.rays) {
    const ray = { ...old };
    if (ray.fate !== "falling") {
      ray.age += dt;
      if (ray.fate === "bounced") {
        ray.x += SPEED * SLANT * dt;
        ray.y -= SPEED * 0.6 * dt;
      }
      if (ray.age < FADE_SECONDS) rays.push(ray);
      continue;
    }

    ray.y += SPEED * dt;
    ray.x += SPEED * SLANT * dt;
    const r = (k: number) => hash(ray.id * 3.17 + k);
    if (ray.stopY === null && ray.y >= filmY) {
      const inOuterLayer = lerp(STOPPED_NORMAL, STOPPED_TRETINOIN, thin);
      if (r(1) < STOPPED_SUNSCREEN * film) {
        ray.stopY = filmY + 2;
        ray.fate = r(4) < 0.5 ? "bounced" : "absorbed";
      } else if (r(2) < inOuterLayer) {
        ray.stopY = lerp(surfaceY, layout.corneumY, 0.2 + 0.7 * r(3));
        // the dead layer scatters a little and absorbs the rest
        if (r(4) < 0.25) ray.fate = "bounced";
      } else {
        ray.stopY = lerp(layout.corneumY + 18, layout.h - 24, r(3));
      }
    }
    if (ray.stopY !== null && ray.fate === "falling" && ray.y >= ray.stopY) {
      ray.y = ray.stopY;
      ray.fate = ray.stopY > layout.corneumY ? "hit" : "absorbed";
    }
    rays.push(ray);
  }

  let { spawned } = prev;
  let due = prev.due + dt * layout.rays;
  while (due >= 1) {
    due -= 1;
    spawned += 1;
    // R1 sequence: spread evenly across the skin, no clumps or gaps
    const spread = layout.w + layout.h * SLANT;
    rays.push({
      id: spawned,
      x: frac(spawned * 0.61803399) * spread - layout.h * SLANT,
      y: -RAY_LENGTH * hash(spawned),
      fate: "falling",
      stopY: null,
      age: 0,
    });
  }
  return { thin, film, burn, rays, spawned, due };
}

/** A short wavy streak whose tip is at 0,0. */
const RAY_PATH = (() => {
  const pts: string[] = [];
  for (let d = 0; d <= RAY_LENGTH; d += 1) {
    const off = 2.6 * Math.sin((d / 10) * Math.PI) * Math.min(d / 6, 1);
    pts.push(`${d ? "L" : "M"}${off.toFixed(1)} ${-d}`);
  }
  return pts.join("");
})();
const RAY_TILT = -(Math.atan(SLANT) * 180) / Math.PI;

/** The skin drawing itself, composed for one layout. */
function Skin({ layout, anim }: { layout: Layout; anim: Anim }) {
  const { id, w, h, corneumY, cols } = layout;
  const { thin, film, burn, rays } = anim;
  const surfaceY = surfaceOf(layout, thin);
  const colW = w / cols;
  // Irritated skin is a little pink even before the sun gets to it.
  const red = clamp01(burn + 0.15 * thin);

  const living = [];
  const livingRows = Math.ceil((h - corneumY) / LIVING_ROW) + 1;
  for (let row = 0; row < livingRows; row++) {
    for (let c = 0; c <= cols; c++) {
      const seed = hash(row * 17.3 + c * 3.1);
      living.push(
        <g
          key={`${row}-${c}`}
          transform={`translate(${((c + (row % 2) * 0.5) * colW).toFixed(1)} ${(corneumY + 11 + row * LIVING_ROW + (seed - 0.5) * 2).toFixed(1)})`}
        >
          <ellipse
            rx={colW / 2 - 0.6}
            ry={LIVING_ROW / 2 - 0.4}
            fill={mix(LIVING, BURNT, clamp01(red * 0.75 + (seed - 0.5) * 0.12))}
            stroke="rgba(130,95,80,0.28)"
            strokeWidth={0.8}
          />
          <ellipse rx={4.5} ry={2.8} fill="rgb(190,110,110)" opacity={0.5} />
        </g>,
      );
    }
  }

  // Flat dead cells, stacked up from the living ones. The top rows shed on Tretinoin.
  const rowsLeft = lerp(ROWS_NORMAL, ROWS_TRETINOIN, thin);
  const dead = [];
  for (let row = 0; row < ROWS_NORMAL; row++) {
    const left = clamp01(rowsLeft - row);
    if (left <= 0) continue;
    for (let c = 0; c <= cols; c++) {
      const seed = hash(row * 5.9 + c * 7.7 + 2);
      dead.push(
        <ellipse
          key={`${row}-${c}`}
          cx={(c + (row % 2) * 0.5) * colW + (seed - 0.5) * 3}
          cy={corneumY - DEAD_ROW * (row + 0.5) - (1 - left) * 14}
          rx={colW / 2 + 1.5}
          ry={DEAD_ROW / 2 + 0.3}
          fill={mix([226, 210, 190], [205, 192, 174], seed)}
          stroke="rgba(130,95,80,0.4)"
          strokeWidth={0.8}
          opacity={left}
        />,
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="block w-full dark:brightness-85"
      role="img"
      aria-label="Animation of UV rays hitting skin. The outer layer of dead cells stops some of the rays. On Tretinoin that layer is thinner and the skin can be irritated, so more rays reach the living cells and they turn redder. With sunscreen on, most of the rays are stopped before they reach the skin."
    >
      <defs>
        <radialGradient id={`sp-hit-${id}`}>
          <stop offset="0%" stopColor="rgb(200,30,25)" stopOpacity={0.85} />
          <stop offset="100%" stopColor="rgb(200,30,25)" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Sun, tucked into the corner the rays come from */}
      <circle r={62} fill="#fcd34d" opacity={0.3} />
      <circle r={44} fill="#fbbf24" />

      {/* Skin */}
      <rect
        y={corneumY - 4}
        width={w}
        height={h - corneumY + 4}
        fill={mix([251, 228, 222], BURNT, red * 0.45)}
      />
      <rect
        y={surfaceY + 3}
        width={w}
        height={corneumY - surfaceY - 3}
        fill="#e3d5c2"
      />
      {living}
      {dead}

      {/* Sunscreen */}
      {film > 0 && (
        <rect
          x={-4}
          y={surfaceY - FILM * film}
          width={w + 8}
          height={FILM * film + 2}
          fill="#e0f2fe"
          stroke="#7dd3fc"
          strokeWidth={1.5}
          opacity={0.95}
        />
      )}

      {rays.map((ray) => {
        const left = 1 - ray.age / FADE_SECONDS;
        const at = `translate(${ray.x.toFixed(1)} ${ray.y.toFixed(1)})`;
        if (ray.fate === "hit") {
          return (
            <circle
              key={ray.id}
              transform={at}
              r={lerp(20, 8, left)}
              fill={`url(#sp-hit-${id})`}
              opacity={left}
            />
          );
        }
        if (ray.fate === "absorbed") {
          return (
            <circle
              key={ray.id}
              transform={at}
              r={lerp(9, 3, left)}
              fill="#fbbf24"
              opacity={left * 0.8}
            />
          );
        }
        const bounced = ray.fate === "bounced";
        return (
          <path
            key={ray.id}
            d={RAY_PATH}
            transform={`${at} rotate(${bounced ? 180 + 30 : RAY_TILT})`}
            fill="none"
            stroke="#d97706"
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={bounced ? left * 0.6 : 1}
          />
        );
      })}
    </svg>
  );
}

export default function SunProtection({
  className = "",
}: {
  className?: string;
}) {
  const [onTretinoin, setOnTretinoin] = useState(false);
  const [sunscreen, setSunscreen] = useState(false);
  const [anim, setAnim] = useState<Anim>(START);
  const figureRef = useRef<HTMLElement>(null);
  const isPhone = useIsPhone();

  useEffect(() => {
    if (isPhone === null) return;
    const layout = isPhone ? PHONE : WIDE;
    const advance = (a: Anim, dt: number) =>
      step(a, layout, onTretinoin, sunscreen, dt);

    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Reduced motion: no loop, just a still picture of the settled state.
      raf = requestAnimationFrame(() =>
        setAnim((a) => {
          for (let i = 0; i < 300; i++) a = advance(a, 1 / 30);
          return a;
        }),
      );
      return () => cancelAnimationFrame(raf);
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setAnim((a) => advance(a, dt));
      raf = requestAnimationFrame(tick);
    };
    // Only runs while it's on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    if (figureRef.current) observer.observe(figureRef.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [isPhone, onTretinoin, sunscreen]);

  const tagClass =
    "absolute -translate-y-1/2 rounded-full px-2 py-0.5 text-base font-semibold whitespace-nowrap shadow-sm ring-1";

  // Before the screen size is known (server render) both layouts are output and
  // the sm: classes show the right one.
  const picture = (layout: Layout) => {
    const top = (y: number) => ({ top: `${(y / layout.h) * 100}%` });
    const livingMiddle = (layout.corneumY + layout.h) / 2;
    return (
      <>
        {isPhone === null ? (
          <SkinPlaceholder w={layout.w} h={layout.h} />
        ) : (
          <Skin layout={layout} anim={anim} />
        )}
        <div aria-hidden="true">
          {sunscreen && (
            <span
              className={`left-3 ${tagClass} ${skinTagColors.feature}`}
              style={top(surfaceOf(layout, anim.thin) - FILM / 2)}
            >
              Sunscreen
            </span>
          )}
          <span
            className={`right-3 ${tagClass} ${skinTagColors.layer}`}
            style={top(layout.corneumY - (DEAD_ROW * ROWS_TRETINOIN) / 2)}
          >
            {onTretinoin ? "Thinner outer layer" : "Outer layer"}
          </span>
          <span
            className={`left-1/2 -translate-x-1/2 ${tagClass} ${skinTagColors.feature}`}
            style={top(livingMiddle)}
          >
            {sunscreen
              ? "Most UV is stopped"
              : onTretinoin
                ? "More UV gets through"
                : "Some UV gets through"}
          </span>
          <span
            className={`right-3 ${tagClass} ${skinTagColors.layer}`}
            style={top(layout.h - 26)}
          >
            {onTretinoin ? "Living cells (irritated)" : "Living cells"}
          </span>
        </div>
      </>
    );
  };

  return (
    <figure
      ref={figureRef}
      className={`mx-auto w-full max-w-md sm:max-w-none ${className}`}
    >
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        <div className="flex flex-wrap gap-x-4 gap-y-2 px-4 pt-3 sm:px-3">
          <PairButtons
            label="Skin type"
            left="Normal/aging skin"
            right="On Tretinoin"
            isRight={onTretinoin}
            size="sm"
            onChange={setOnTretinoin}
          />
          <PairButtons
            label="Sunscreen"
            left="No sunscreen"
            right="Sunscreen"
            isRight={sunscreen}
            size="sm"
            onChange={setSunscreen}
          />
        </div>

        {/* UV meter, like the collagen one */}
        <div
          aria-hidden="true"
          className="flex items-center gap-x-3 px-4 pt-2 pb-3 sm:px-3"
        >
          <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
            UV getting through
          </p>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-100 ring-1 ring-amber-500/40 dark:bg-amber-950">
            <div
              className="h-full rounded-full bg-amber-500"
              style={{ width: `${getsThrough(anim.thin, anim.film) * 100}%` }}
            />
          </div>
        </div>

        {isPhone !== false && (
          <div className="relative sm:hidden">{picture(PHONE)}</div>
        )}
        {isPhone !== true && (
          <div className="relative hidden sm:block">{picture(WIDE)}</div>
        )}

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
      </div>
    </figure>
  );
}
