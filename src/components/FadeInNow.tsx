import type { ReactNode } from "react";

/**
 * Same fade and slide as FadeIn, for things at the top of a page. It runs in
 * CSS, so it starts right away instead of waiting for the page's JavaScript
 * (Google measures how soon the top of the page shows).
 */
export default function FadeInNow({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={`fade-in-now ${className}`}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
