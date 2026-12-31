"use client";

import { useEffect, useRef, useState } from "react";
import useIsPhone from "./useIsPhone";

// ---- Layouts (SVG units) ----
// The SVG is only the skin; layer labels are HTML (real site type, readable at
// every width) positioned by the same y values.
type Layout = {
  id: string;
  w: number;
  h: number;
  surfaceY: number; // skin surface: dead cells shed here
  corneumY: number; // bottom of the outer (dead) layer
  baseY: number; // basal layer: new cells form here
  cols: number;
  perCol: number;
  // Problems that tretinoin fixes
  poreX: number; // clogged pore -> pimple
  poreDepth: number; // bottom of the pore channel
  poreW: number; // half-width of the pore at the surface
  lineX: number; // fine line (a crease in the surface)
  labelY: [number, number, number, number, number]; // surface ... dermis
};

const WIDE: Layout = {
  id: "wide",
  w: 470,
  h: 360,
  surfaceY: 56,
  corneumY: 100,
  baseY: 300,
  cols: 16,
  perCol: 20,
  poreX: 125,
  poreDepth: 190,
  poreW: 13,
  lineX: 350,
  labelY: [34, 80, 196, 300, 340],
};

// Phones: taller than wide, with fewer columns so cells stay a readable size.
const PHONE: Layout = {
  id: "phone",
  w: 360,
  h: 450,
  surfaceY: 60,
  corneumY: 108,
  baseY: 380,
  cols: 12,
  perCol: 25,
  poreX: 112,
  poreDepth: 164, // shorter and wider than WIDE so it reads as a funnel
  poreW: 21,
  lineX: 202,
  labelY: [30, 86, 262, 380, 424],
};

// ---- Cells ----
const SHED_START = 0.88; // fraction of a cell's life spent rising before it sheds

const MODES = {
  normal: { label: "Normal skin", seconds: 30 },
  tretinoin: { label: "On tretinoin", seconds: 15 },
} as const;
type Mode = keyof typeof MODES;

// cling: 1 = dead cells pile up. clear: 0 = pimple + deep line, 1 = both gone.
type Anim = { phase: number; cling: number; clear: number };

type RGB = [number, number, number];
const COLOR_STOPS: [number, RGB][] = [
  [0, [240, 182, 176]], // living, plump
  [0.5, [242, 204, 178]], // maturing
  [0.85, [226, 210, 190]], // flattening, filling with keratin
  [1, [212, 202, 188]], // dead, flat
];
const STUCK_COLOR: RGB = [158, 140, 122]; // dull, built-up dead cells

// ---- Problems that tretinoin fixes ----
const LINE_W = 16; // half-width of the crease at the surface
const LINE_DEPTH = 46; // crease depth before treatment
const CLEAR_SECONDS = 6; // how long the acne/line take to fade after switching

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);
const frac = (n: number) => n - Math.floor(n);
const hash = (n: number) => frac(Math.sin(n * 12.9898) * 43758.5453);
const rgb = ([r, g, b]: RGB) =>
  `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function colorAt(t: number): RGB {
  for (let i = 1; i < COLOR_STOPS.length; i++) {
    const [t1, c1] = COLOR_STOPS[i];
    const [t0, c0] = COLOR_STOPS[i - 1];
    if (t <= t1) return mixRGB(c0, c1, (t - t0) / (t1 - t0));
  }
  return COLOR_STOPS[COLOR_STOPS.length - 1][1];
}

function Cell({
  layout,
  col,
  idx,
  phase,
  cling,
}: {
  layout: Layout;
  col: number;
  idx: number;
  phase: number;
  cling: number;
}) {
  const { surfaceY, baseY, perCol } = layout;
  const colW = layout.w / layout.cols;
  const seed = hash(col * 7.3 + idx * 1.7 + 1);
  // alternate columns are offset half a cell so they pack like bricks
  const p = frac(phase + idx / perCol + (col % 2) * (0.5 / perCol));
  const g = Math.min(p / SHED_START, 1); // 0 = newborn, 1 = fully dead

  // some patches of the surface hold on to dead cells (normal skin only)
  const sticky =
    hash(Math.floor(col / 2) + 11) < 0.85 && seed < 0.95 ? cling : 0;

  let x = colW * (col + 0.5) + (seed - 0.5) * 2;
  // mostly steady rise, slowing near the top so dead cells pack into a dense layer
  let y =
    baseY + 10 - (baseY - surfaceY + 10) * (0.6 * g + 0.4 * (1 - (1 - g) ** 2));
  let opacity = 1;
  let rotate = 0;
  let color = colorAt(g);

  if (p >= SHED_START) {
    const s = (p - SHED_START) / (1 - SHED_START);

    // clean shed: lifts off and fades quickly
    const freeY = surfaceY - s * 40;
    const freeX = x + s * 30 * (seed - 0.4);
    const freeOpacity = clamp01(1 - s * 1.4);
    const freeRot = s * 40 * (seed - 0.5);

    // clinging: piles up in a rough crust, only lets go at the very end
    const late = clamp01((s - 0.92) / 0.08);
    const stuckY = surfaceY - 2 - s * 28 - late * 20;
    const stuckX = x + (seed - 0.5) * 14 + late * 18 * (seed - 0.4);
    const stuckOpacity = 1 - late;
    const stuckRot = (seed - 0.5) * 36 + late * 30;

    y = lerp(freeY, stuckY, sticky);
    x = lerp(freeX, stuckX, sticky);
    opacity = lerp(freeOpacity, stuckOpacity, sticky);
    rotate = lerp(freeRot, stuckRot, sticky);
    color = mixRGB(color, STUCK_COLOR, sticky * clamp01(s * 3));
  }

  const rx = lerp(14, 16.5, g);
  const shedding = p >= SHED_START;
  // Clinging cells are thicker with a darker outline so the crust reads clearly.
  const ry = lerp(9, 2.6, g ** 1.2) + sticky * (shedding ? 1.8 : 0);
  const outline = 0.28 + sticky * (shedding ? 0.4 : 0);
  const nucleus = clamp01(1 - g / 0.6);

  return (
    <g
      transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotate.toFixed(1)})`}
      opacity={opacity}
    >
      <ellipse
        rx={rx}
        ry={ry}
        fill={rgb(color)}
        stroke={`rgba(130,95,80,${outline.toFixed(2)})`}
        strokeWidth={0.8}
      />
      {nucleus > 0 && (
        <ellipse
          rx={4.5 * nucleus}
          ry={2.8 * nucleus}
          fill="rgb(214,150,148)"
          opacity={0.55}
        />
      )}
    </g>
  );
}

/** The skin drawing itself, composed for one layout. */
function Skin({
  layout,
  anim,
  className,
}: {
  layout: Layout;
  anim: Anim;
  className: string;
}) {
  const { id, w, h, surfaceY, corneumY, baseY, cols, perCol } = layout;
  const { poreX, poreDepth, poreW, lineX } = layout;

  const cells = [];
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < perCol; k++) {
      cells.push(
        <Cell
          layout={layout}
          key={`${c}-${k}`}
          col={c}
          idx={k}
          phase={anim.phase}
          cling={anim.cling}
        />,
      );
    }
  }

  // ---- Acne + fine line geometry, driven by `clear` (0 = untreated, 1 = treated) ----
  const { clear } = anim;
  const untreated = 1 - clear;

  // Fine line: a V-shaped crease cut out of the skin that fills in with treatment.
  const lineDepth = LINE_DEPTH * (1 - 0.85 * clear);
  const lineW = LINE_W * (1 - 0.6 * clear);
  const creasePoints = `${lineX - lineW},${surfaceY - 6} ${lineX + lineW},${surfaceY - 6} ${lineX},${surfaceY + lineDepth}`;

  // Pimple: raised, red bump over a pore packed with dead cells and oil.
  const bumpH = 13 * untreated;
  const plugShift = -clear * 70; // the plug works its way up and out
  const plugOpacity = clamp01(1 - clear * 1.6);
  const plug = Array.from({ length: Math.round((poreDepth - surfaceY) / 20) }, (_, i) => {
    const y = poreDepth - 12 - i * 20;
    const t = (y - surfaceY) / (poreDepth - surfaceY); // 0 at surface, 1 at bottom
    return { y, rx: 4 + (poreW - 5) * (1 - t), color: mixRGB(STUCK_COLOR, [232, 214, 160], 0.45) };
  });

  // Collagen fibers in the dermis: fuller with treatment (what plumps fine lines).
  const collagen = Array.from({ length: Math.floor((h - baseY - 14) / 9) }, (_, i) => {
    const y = baseY + 14 + i * 9;
    let d = `M0 ${y}`;
    for (let x = 0; x < w; x += 30) {
      d += ` q 15 ${i % 2 ? 5 : -5} 30 0`;
    }
    return d;
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={`w-full dark:brightness-85 ${className}`}
      role="img"
      aria-label="Animation of skin cell turnover: new cells form at the bottom of the epidermis, rise, flatten, and shed from the surface. Untreated, dead cells cling to the surface and clog a pore into a pimple, and a fine line creases the surface. On tretinoin, cells shed cleanly, the pore clears, and the line fills in."
    >
      <defs>
        <clipPath id={`ct-skin-${id}`}>
          <rect x={0} y={0} width={w} height={baseY} />
        </clipPath>
        {/* Cuts the fine-line crease out of the skin. */}
        <mask id={`ct-crease-${id}`}>
          <rect x={0} y={0} width={w} height={h} fill="white" />
          <polygon points={creasePoints} fill="black" />
        </mask>
        <radialGradient id={`ct-inflame-${id}`}>
          <stop offset="0%" stopColor="rgb(225,85,80)" stopOpacity={0.5} />
          <stop offset="100%" stopColor="rgb(225,85,80)" stopOpacity={0} />
        </radialGradient>
      </defs>

      <g mask={`url(#ct-crease-${id})`}>
        {/* Layers */}
        <rect
          x={0}
          y={surfaceY}
          width={w}
          height={baseY - surfaceY}
          fill="#fbeee8"
        />
        <rect
          x={0}
          y={surfaceY}
          width={w}
          height={corneumY - surfaceY}
          fill="#f3e9de"
        />

        {/* Cells are clipped at the base so new ones emerge from the base layer */}
        <g clipPath={`url(#ct-skin-${id})`}>{cells}</g>

        <rect
          x={0}
          y={baseY}
          width={w}
          height={h - baseY}
          fill="#f3d3cd"
        />
        <line
          x1={0}
          x2={w}
          y1={baseY}
          y2={baseY}
          stroke="#e3aaa2"
          strokeDasharray="4 4"
        />

        {/* Collagen */}
        <g
          fill="none"
          stroke="#d48a80"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.15 + 0.6 * clear}
        >
          {collagen.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>

      {/* Fine line edges */}
      <polyline
        points={`${lineX - lineW},${surfaceY} ${lineX},${surfaceY + lineDepth} ${lineX + lineW},${surfaceY}`}
        fill="none"
        stroke="#c49a88"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />

      {/* Acne: inflammation around the clogged pore */}
      <circle
        cx={poreX}
        cy={poreDepth - 40}
        r={75}
        fill={`url(#ct-inflame-${id})`}
        opacity={untreated}
      />

      {/* The pore itself stays; it just stops being clogged */}
      <path
        d={`M${poreX - poreW} ${surfaceY} Q${poreX - 7} ${(surfaceY + poreDepth) / 2} ${poreX - 5} ${poreDepth} Q${poreX} ${poreDepth + 8} ${poreX + 5} ${poreDepth} Q${poreX + 7} ${(surfaceY + poreDepth) / 2} ${poreX + poreW} ${surfaceY} Z`}
        fill="#f6dcd3"
        stroke="#d7a99c"
        strokeWidth={1}
      />

      {/* Plug of dead cells + oil */}
      <g transform={`translate(0 ${plugShift.toFixed(2)})`} opacity={plugOpacity}>
        {plug.map((cell) => (
          <ellipse
            key={cell.y}
            cx={poreX}
            cy={cell.y}
            rx={cell.rx}
            ry={7}
            fill={rgb(cell.color)}
            stroke="rgba(130,95,80,0.5)"
            strokeWidth={0.8}
          />
        ))}
      </g>

      {/* Raised pimple with a whitehead */}
      {bumpH > 0.5 && (
        <g opacity={untreated}>
          <path
            d={`M${poreX - 34} ${surfaceY} Q${poreX} ${surfaceY - 2 * bumpH} ${poreX + 34} ${surfaceY} Z`}
            fill="#eea79c"
            stroke="#d9867a"
            strokeWidth={1}
          />
          <circle
            cx={poreX}
            cy={surfaceY - bumpH + 2}
            r={5}
            fill="#f3e6b8"
            stroke="#d9c58a"
            strokeWidth={0.8}
          />
        </g>
      )}
    </svg>
  );
}

export default function CellTurnover({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("normal");
  const [anim, setAnim] = useState<Anim>({ phase: 0.3, cling: 1, clear: 0 });
  const modeRef = useRef<Mode>(mode);
  const isPhone = useIsPhone();

  // Moves `from` toward `to` by at most `step`.
  const approach = (from: number, to: number, step: number) =>
    from + Math.sign(to - from) * Math.min(Math.abs(to - from), step);

  const selectMode = (m: Mode) => {
    setMode(m);
    // Reduced motion: no animation loop, so jump straight to the end state.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnim((a) => ({
        ...a,
        cling: m === "normal" ? 1 : 0,
        clear: m === "normal" ? 0 : 1,
      }));
    }
  };

  // Keep the animation loop reading the current mode without restarting it.
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setAnim(({ phase, cling, clear }) => {
        const normal = modeRef.current === "normal";
        return {
          phase: frac(phase + dt / MODES[modeRef.current].seconds),
          // ease the build-up in/out over ~1.5s when switching modes
          cling: approach(cling, normal ? 1 : 0, dt / 1.5),
          // acne and the fine line fade more slowly, like real results
          clear: approach(clear, normal ? 0 : 1, dt / CLEAR_SECONDS),
        };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { clear } = anim;

  const layers = [
    {
      name: "Surface",
      note:
        anim.cling > 0.5
          ? "Dead cells cling and build up"
          : "Dead cells shed cleanly",
    },
    { name: "Outer layer", note: "Flat, dead cells" },
    { name: "Living cells", note: "Rise and flatten" },
    { name: "Base layer", note: "New cells form here" },
    { name: "Dermis", note: null },
  ];

  // Small HTML tags that point out each problem (placed by SVG coordinates).
  const problemTags = (layout: Layout) => [
    {
      text: clear < 0.5 ? "Clogged pore (acne)" : "Pore clears",
      x: layout.poreX,
      y: layout.poreDepth + 26,
    },
    {
      text: clear < 0.5 ? "Fine line" : "Line softens",
      x: layout.lineX,
      y: layout.surfaceY + LINE_DEPTH + 30,
    },
  ];
  const tagClass =
    "absolute -translate-y-1/2 rounded-full bg-white/90 px-2 py-0.5 text-base font-semibold whitespace-nowrap text-zinc-800 shadow-sm ring-1 ring-zinc-900/10 dark:bg-taupe-900/90 dark:text-zinc-200 dark:ring-white/10";

  // The drawing plus its problem tags. Before the screen size is known (server
  // render) both layouts are output and the sm: classes show the right one.
  const picture = (layout: Layout) => (
    <>
      <Skin layout={layout} anim={anim} className="block" />
      {problemTags(layout).map((tag) => (
        <span
          key={tag.x}
          aria-hidden="true"
          className={`-translate-x-1/2 ${tagClass}`}
          style={{
            left: `${(tag.x / layout.w) * 100}%`,
            top: `${(tag.y / layout.h) * 100}%`,
          }}
        >
          {tag.text}
        </span>
      ))}
    </>
  );

  return (
    <figure className={`mx-auto w-full max-w-md sm:max-w-none ${className}`}>
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative flex overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        <div className="relative min-w-0 flex-1">
          {/* Underline tabs (like the navbar active link): their own row on phones, inside the animation (top left) on wider screens. */}
          <div
            role="group"
            aria-label="Skin type"
            className="flex gap-x-4 px-4 pt-3 pb-2 sm:absolute sm:top-3 sm:left-4 sm:z-10 sm:p-0"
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
          {isPhone !== false && (
            <div className="relative sm:hidden">
              {picture(PHONE)}
              {/* Layer labels: tags down the right edge, clear of the pore and line. */}
              {layers.map((layer, i) => (
                <span
                  key={layer.name}
                  aria-hidden="true"
                  className={`right-2 ${tagClass}`}
                  style={{ top: `${(PHONE.labelY[i] / PHONE.h) * 100}%` }}
                >
                  {layer.name}
                </span>
              ))}
            </div>
          )}
          {isPhone !== true && (
            <div className="relative hidden sm:block">{picture(WIDE)}</div>
          )}
        </div>

        {/* Labels column (wider screens): same height as the SVG, labels placed by y. */}
        <div
          aria-hidden="true"
          className="relative hidden w-52 flex-none border-l border-zinc-900/10 sm:block dark:border-white/10"
        >
          {layers.map((layer, i) => (
            <div
              key={layer.name}
              className="absolute inset-x-0 -translate-y-1/2 px-4"
              style={{ top: `${(WIDE.labelY[i] / WIDE.h) * 100}%` }}
            >
              <p className="text-base/5 font-semibold text-zinc-800 dark:text-zinc-200">
                {layer.name}
              </p>
              {layer.note && (
                <p className="text-base/5 text-zinc-600 dark:text-zinc-400">
                  {layer.note}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
      </div>
    </figure>
  );
}
