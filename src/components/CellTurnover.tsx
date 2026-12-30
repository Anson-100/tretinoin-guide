"use client";

import { useState } from "react";
import SkinCanvas from "./skin/SkinCanvas";
import SkinTabs from "./skin/SkinTabs";
import { TURNOVER, VIEW_H } from "./skin/shaders";

const MODES = {
  normal: { label: "Normal skin", speed: 0.6 },
  tretinoin: { label: "On tretinoin", speed: 1.3 },
} as const;
type Mode = keyof typeof MODES;

const tagClass =
  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-zinc-800 shadow-sm ring-1 ring-zinc-900/10 sm:text-sm dark:bg-taupe-900/90 dark:text-zinc-200 dark:ring-white/10";

// Heights in the picture (world units, 0 = bottom) to CSS.
const top = (y: number) => `${(1 - y / VIEW_H) * 100}%`;

export default function CellTurnover({
  className = "",
}: {
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("normal");
  // True once the pore and the line are more than halfway better.
  const [cleared, setCleared] = useState(false);
  const treated = mode === "tretinoin";

  const layers = [
    {
      name: "Surface",
      note: treated ? "Dead cells shed cleanly" : "Dead cells cling and build up",
      y: 2.86,
    },
    { name: "Outer layer", note: "Flat, dead cells", y: 2.3 },
    { name: "Living cells", note: "Rise and flatten", y: 1.55 },
    { name: "Base layer", note: "New cells form here", y: 0.85 },
    { name: "Dermis", note: null, y: 0.32 },
  ];

  return (
    <figure className={`w-full ${className}`}>
      {/* Same frame as the hero tiles and product photos. */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-lg dark:bg-taupe-900">
        <div className="px-3 pt-3 sm:px-4">
          <SkinTabs modes={MODES} mode={mode} onSelect={setMode} />
        </div>
        <div className="flex">
          <div className="relative h-96 min-w-0 flex-1 sm:h-[28rem]">
            <SkinCanvas
              className="size-full"
              fragment={TURNOVER}
              fallback="/skin/turnover.webp"
              watch="uClear"
              onHalf={setCleared}
              targets={{
                uSpeed: { to: MODES[mode].speed, seconds: 1.5 },
                uCling: { to: treated ? 0 : 1, seconds: 2 },
                // The pimple and fine line fade more slowly, like real results.
                uClear: { to: treated ? 1 : 0, seconds: 6 },
              }}
              label="Animation of skin cell turnover: new cells form at the bottom of the epidermis, rise, flatten, and shed from the surface. Untreated, dead cells cling to the surface and clog a pore into a pimple, and a fine line creases the surface. On tretinoin, cells shed cleanly, the pore clears, and the line fills in."
            />
            <span
              aria-hidden="true"
              className={tagClass}
              style={{ left: "max(26.5%, 4.75rem)", top: top(0.42) }}
            >
              {cleared ? "Pore clears" : "Clogged pore (acne)"}
            </span>
            <span
              aria-hidden="true"
              className={tagClass}
              style={{ left: "75%", top: top(1.72) }}
            >
              {cleared ? "Line softens" : "Fine line"}
            </span>
          </div>

          {/* Labels column: same height as the picture, labels placed by y. */}
          <div
            aria-hidden="true"
            className="relative w-26 flex-none sm:w-60"
          >
            {layers.map((layer) => (
              <div
                key={layer.name}
                className="absolute inset-x-0 -translate-y-1/2 px-3 sm:px-4"
                style={{ top: top(layer.y) }}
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
        </div>

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-gray-900/10 ring-inset dark:ring-white/10" />
      </div>
    </figure>
  );
}