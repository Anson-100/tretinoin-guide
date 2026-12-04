"use client";

import { useEffect, useRef, useState } from "react";

// ---- Layout (SVG units) ----
// The SVG is only the skin; layer labels are HTML beside it (real site type,
// readable at every width) positioned by the same y values.
const VIEW_H = 360;
const CELL_AREA_W = 470;
const BASE_Y = 300; // basal layer: new cells form here
const SURFACE_Y = 56; // skin surface: dead cells shed here
const CORNEUM_Y = 100; // bottom of the outer (dead) layer
const RISE = BASE_Y - SURFACE_Y;

// ---- Cells ----
const COLS = 16;
const PER_COL = 20;
const COL_W = CELL_AREA_W / COLS;
const SHED_START = 0.88; // fraction of a cell's life spent rising before it sheds

const MODES = {
  normal: { label: "Normal skin", seconds: 30 },
  tretinoin: { label: "On tretinoin", seconds: 15 },
} as const;
type Mode = keyof typeof MODES;

type RGB = [number, number, number];
const COLOR_STOPS: [number, RGB][] = [
  [0, [240, 182, 176]], // living, plump
  [0.5, [242, 204, 178]], // maturing
  [0.85, [226, 210, 190]], // flattening, filling with keratin
  [1, [212, 202, 188]], // dead, flat
];
const STUCK_COLOR: RGB = [158, 140, 122]; // dull, built-up dead cells

// ---- Problems that tretinoin fixes (x positions in SVG units) ----
const PORE_X = 125; // clogged pore -> pimple
const PORE_DEPTH = 190; // bottom of the pore channel
const LINE_X = 350; // fine line (a crease in the surface)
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
  col,
  idx,
  phase,
  cling,
}: {
  col: number;
  idx: number;
  phase: number;
  cling: number;
}) {
  const seed = hash(col * 7.3 + idx * 1.7 + 1);
  // alternate columns are offset half a cell so they pack like bricks
  const p = frac(phase + idx / PER_COL + (col % 2) * (0.5 / PER_COL));
  const g = Math.min(p / SHED_START, 1); // 0 = newborn, 1 = fully dead

  // some patches of the surface hold on to dead cells (normal skin only)
  const sticky =
    hash(Math.floor(col / 2) + 11) < 0.85 && seed < 0.95 ? cling : 0;

  let x = COL_W * (col + 0.5) + (seed - 0.5) * 2;
  // mostly steady rise, slowing near the top so dead cells pack into a dense layer
  let y =
    BASE_Y + 10 - (RISE + 10) * (0.6 * g + 0.4 * (1 - (1 - g) ** 2));
  let opacity = 1;
  let rotate = 0;
  let color = colorAt(g);

  if (p >= SHED_START) {
    const s = (p - SHED_START) / (1 - SHED_START);

    // clean shed: lifts off and fades quickly
    const freeY = SURFACE_Y - s * 40;
    const freeX = x + s * 30 * (seed - 0.4);
    const freeOpacity = clamp01(1 - s * 1.4);
    const freeRot = s * 40 * (seed - 0.5);

    // clinging: piles up in a rough crust, only lets go at the very end
    const late = clamp01((s - 0.92) / 0.08);
    const stuckY = SURFACE_Y - 2 - s * 28 - late * 20;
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

export default function CellTurnover({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("normal");
  // cling: 1 = dead cells pile up. clear: 0 = pimple + deep line, 1 = both gone.
  const [anim, setAnim] = useState({ phase: 0.3, cling: 1, clear: 0 });
  const modeRef = useRef<Mode>(mode);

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

  const cells = [];
  for (let c = 0; c < COLS; c++) {
    for (let k = 0; k < PER_COL; k++) {
      cells.push(
        <Cell
          key={`${c}-${k}`}
          col={c}
          idx={k}
          phase={anim.phase}
          cling={anim.cling}
        />,
      );
    }
  }

  // Layer labels: y is the label's center in SVG units (0..VIEW_H).
  const layers = [
    {
      name: "Surface",
      note:
        anim.cling > 0.5
          ? "Dead cells cling and build up"
          : "Dead cells shed cleanly",
      y: 34,
    },
    { name: "Outer layer", note: "Flat, dead cells", y: 80 },
    { name: "Living cells", note: "Rise and flatten", y: 196 },
    { name: "Base layer", note: "New cells form here", y: 300 },
    { name: "Dermis", note: null, y: 340 },
  ];


  // ---- Acne + fine line geometry, driven by `clear` (0 = untreated, 1 = treated) ----
  const { clear } = anim;
  const untreated = 1 - clear;

  // Fine line: a V-shaped crease cut out of the skin that fills in with treatment.
  const lineDepth = LINE_DEPTH * (1 - 0.85 * clear);
  const lineW = LINE_W * (1 - 0.6 * clear);
  const creasePoints = `${LINE_X - lineW},${SURFACE_Y - 6} ${LINE_X + lineW},${SURFACE_Y - 6} ${LINE_X},${SURFACE_Y + lineDepth}`;

  // Pimple: raised, red bump over a pore packed with dead cells and oil.
  const bumpH = 13 * untreated;
  const plugShift = -clear * 70; // the plug works its way up and out
  const plugOpacity = clamp01(1 - clear * 1.6);
  const plug = Array.from({ length: 7 }, (_, i) => {
    const y = PORE_DEPTH - 12 - i * 20;
    const t = (y - SURFACE_Y) / (PORE_DEPTH - SURFACE_Y); // 0 at surface, 1 at bottom
    return { y, rx: 4 + 8 * (1 - t), color: mixRGB(STUCK_COLOR, [232, 214, 160], 0.45) };
  });

  // Collagen fibers in the dermis: fuller with treatment (what plumps fine lines).
  const collagen = Array.from({ length: 5 }, (_, i) => {
    const y = 314 + i * 9;
    let d = `M0 ${y}`;
    for (let x = 0; x < CELL_AREA_W; x += 30) {
      d += ` q 15 ${i % 2 ? 5 : -5} 30 0`;
    }
    return d;
  });

  // Small HTML tags that point out each problem (placed by SVG coordinates).
  const tags = [
    {
      text: clear < 0.5 ? "Clogged pore (acne)" : "Pore clears",
      x: PORE_X,
      y: PORE_DEPTH + 26,
    },
    {
      text: clear < 0.5 ? "Fine line" : "Line softens",
      x: LINE_X,
      y: SURFACE_Y + LINE_DEPTH + 30,
    },
  ];

  return (
    <figure className={`w-full ${className}`}>
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative flex overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        <div className="relative min-w-0 flex-1">
          {/* Underline tabs (like the navbar active link) inside the animation (top left, above the skin surface). */}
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
            viewBox={`0 0 ${CELL_AREA_W} ${VIEW_H}`}
            className="block w-full dark:brightness-85"
            role="img"
            aria-label="Animation of skin cell turnover: new cells form at the bottom of the epidermis, rise, flatten, and shed from the surface. Untreated, dead cells cling to the surface and clog a pore into a pimple, and a fine line creases the surface. On tretinoin, cells shed cleanly, the pore clears, and the line fills in."
          >
            <defs>
              <clipPath id="ct-skin">
                <rect x={0} y={0} width={CELL_AREA_W} height={BASE_Y} />
              </clipPath>
              {/* Cuts the fine-line crease out of the skin. */}
              <mask id="ct-crease">
                <rect x={0} y={0} width={CELL_AREA_W} height={VIEW_H} fill="white" />
                <polygon points={creasePoints} fill="black" />
              </mask>
              <radialGradient id="ct-inflame">
                <stop offset="0%" stopColor="rgb(225,85,80)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="rgb(225,85,80)" stopOpacity={0} />
              </radialGradient>
            </defs>

            <g mask="url(#ct-crease)">
              {/* Layers */}
              <rect
                x={0}
                y={SURFACE_Y}
                width={CELL_AREA_W}
                height={BASE_Y - SURFACE_Y}
                fill="#fbeee8"
              />
              <rect
                x={0}
                y={SURFACE_Y}
                width={CELL_AREA_W}
                height={CORNEUM_Y - SURFACE_Y}
                fill="#f3e9de"
              />

              {/* Cells are clipped at the base so new ones emerge from the base layer */}
              <g clipPath="url(#ct-skin)">{cells}</g>

              <rect
                x={0}
                y={BASE_Y}
                width={CELL_AREA_W}
                height={VIEW_H - BASE_Y}
                fill="#f3d3cd"
              />
              <line
                x1={0}
                x2={CELL_AREA_W}
                y1={BASE_Y}
                y2={BASE_Y}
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
              points={`${LINE_X - lineW},${SURFACE_Y} ${LINE_X},${SURFACE_Y + lineDepth} ${LINE_X + lineW},${SURFACE_Y}`}
              fill="none"
              stroke="#c49a88"
              strokeWidth={1.2}
              strokeLinejoin="round"
            />

            {/* Acne: inflammation around the clogged pore */}
            <circle
              cx={PORE_X}
              cy={PORE_DEPTH - 40}
              r={75}
              fill="url(#ct-inflame)"
              opacity={untreated}
            />

            {/* The pore itself stays; it just stops being clogged */}
            <path
              d={`M${PORE_X - 13} ${SURFACE_Y} Q${PORE_X - 7} ${(SURFACE_Y + PORE_DEPTH) / 2} ${PORE_X - 5} ${PORE_DEPTH} Q${PORE_X} ${PORE_DEPTH + 8} ${PORE_X + 5} ${PORE_DEPTH} Q${PORE_X + 7} ${(SURFACE_Y + PORE_DEPTH) / 2} ${PORE_X + 13} ${SURFACE_Y} Z`}
              fill="#f6dcd3"
              stroke="#d7a99c"
              strokeWidth={1}
            />

            {/* Plug of dead cells + oil */}
            <g transform={`translate(0 ${plugShift.toFixed(2)})`} opacity={plugOpacity}>
              {plug.map((cell) => (
                <ellipse
                  key={cell.y}
                  cx={PORE_X}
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
                  d={`M${PORE_X - 34} ${SURFACE_Y} Q${PORE_X} ${SURFACE_Y - 2 * bumpH} ${PORE_X + 34} ${SURFACE_Y} Z`}
                  fill="#eea79c"
                  stroke="#d9867a"
                  strokeWidth={1}
                />
                <circle
                  cx={PORE_X}
                  cy={SURFACE_Y - bumpH + 2}
                  r={5}
                  fill="#f3e6b8"
                  stroke="#d9c58a"
                  strokeWidth={0.8}
                />
              </g>
            )}
          </svg>

          {tags.map((tag) => (
            <span
              key={tag.x}
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-zinc-800 shadow-sm ring-1 ring-zinc-900/10 sm:text-sm dark:bg-taupe-900/90 dark:text-zinc-200 dark:ring-white/10"
              style={{
                left: `${(tag.x / CELL_AREA_W) * 100}%`,
                top: `${(tag.y / VIEW_H) * 100}%`,
              }}
            >
              {tag.text}
            </span>
          ))}
        </div>

        {/* Labels column: same height as the SVG, labels placed by y. */}
        <div
          aria-hidden="true"
          className="relative w-28 flex-none border-l border-zinc-900/10 sm:w-52 dark:border-white/10"
        >
          {layers.map((layer) => (
            <div
              key={layer.name}
              className="absolute inset-x-0 -translate-y-1/2 px-3 sm:px-4"
              style={{ top: `${(layer.y / VIEW_H) * 100}%` }}
            >
              <p className="text-sm/5 font-semibold text-zinc-800 sm:text-base/5 dark:text-zinc-200">
                {layer.name}
              </p>
              {layer.note && (
                <p className="hidden text-sm/5 text-zinc-600 sm:block dark:text-zinc-400">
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
