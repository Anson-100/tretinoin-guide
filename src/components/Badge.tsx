import type { ReactNode } from "react";

// Full class strings (not built from the color name) so Tailwind can see them.
const colors = {
  sky: "text-sky-700 ring-sky-500/60 bg-sky-500/20 dark:text-sky-400",
  amber: "text-amber-700 ring-amber-500/60 bg-amber-500/20 dark:text-amber-400",
  emerald: "text-emerald-700 ring-emerald-500/60 bg-emerald-500/20 dark:text-emerald-400",
  red: "text-red-700 ring-red-500/60 bg-red-500/20 dark:text-red-400",
  orange: "text-orange-700 ring-orange-500/60 bg-orange-500/20 dark:text-orange-400",
};

export type BadgeColor = keyof typeof colors;

/** Pill-shaped eyebrow label that sits above a heading. */
export default function Badge({
  id,
  color = "sky",
  className = "",
  children,
}: {
  /** Set when the mobile menu links to this badge. */
  id?: string;
  color?: BadgeColor;
  className?: string;
  children: ReactNode;
}) {
  return (
    // data-badge lets the heading right after a badge drop its own top margin.
    <p
      id={id}
      data-badge
      className={`w-fit rounded-full px-2 ring-1 ${colors[color]} ${className}`}
    >
      {children}
    </p>
  );
}
