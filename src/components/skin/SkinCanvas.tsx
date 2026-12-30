"use client";

import { useEffect, useRef } from "react";

type Target = { to: number; seconds: number };
export type Scene = (
  ctx: CanvasRenderingContext2D,
  size: { w: number; h: number },
  values: Record<string, number> & { time: number; phase: number },
  dark: boolean,
) => void;

/**
 * Runs a drawn scene. Every entry in `targets` glides to its `to` value over
 * `seconds`; `speed` is how fast `phase` moves on. Only runs while on screen.
 * `draw` must be a stable function (defined outside the component).
 */
export default function SkinCanvas({
  draw,
  targets,
  label,
  className = "",
}: {
  draw: Scene;
  targets: Record<string, Target>;
  label: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetsRef = useRef(targets);
  const changedRef = useRef<() => void>(() => {});

  useEffect(() => {
    targetsRef.current = targets;
    changedRef.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const values: Parameters<Scene>[2] = { time: 0, phase: 40 };
    for (const [n, t] of Object.entries(targetsRef.current)) values[n] = t.to;
    let raf = 0;
    let last = 0;
    let visible = false;

    const paint = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const pw = Math.round(w * scale);
      const ph = Math.round(h * scale);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      draw(ctx, { w, h }, values, root.classList.contains("dark"));
    };
    const advance = (dt: number) => {
      for (const [n, { to, seconds }] of Object.entries(targetsRef.current)) {
        const gap = to - values[n];
        values[n] += Math.sign(gap) * Math.min(Math.abs(gap), dt / seconds);
      }
    };
    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
      last = now;
      values.time += dt;
      values.phase += dt * (values.speed ?? 0);
      advance(dt);
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!visible) return;
      if (reduced.matches) {
        // Reduced motion: a still picture that jumps to the end state.
        advance(1e6);
        paint();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    changedRef.current = () => {
      if (reduced.matches) start();
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    seen.observe(canvas);
    const sized = new ResizeObserver(paint);
    sized.observe(canvas);
    const themed = new MutationObserver(paint);
    themed.observe(root, { attributes: true, attributeFilter: ["class"] });
    reduced.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      changedRef.current = () => {};
      seen.disconnect();
      sized.disconnect();
      themed.disconnect();
      reduced.removeEventListener("change", start);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block ${className}`}
    />
  );
}