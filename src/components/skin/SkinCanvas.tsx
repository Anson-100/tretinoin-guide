"use client";

import { useEffect, useRef } from "react";
import { VERTEX } from "./shaders";

type Target = { to: number; seconds: number };

const BASE_UNIFORMS = ["uRes", "uTime", "uPhase", "uDark"];

/**
 * Draws one of the skin scenes with WebGL. Every entry in `targets` is a shader
 * uniform that glides to its `to` value over `seconds`. `uSpeed` is how fast
 * cells rise. The loop only runs while the canvas is on screen.
 */
export default function SkinCanvas({
  fragment,
  targets,
  watch,
  onHalf,
  label,
  fallback,
  className = "",
}: {
  fragment: string;
  targets: Record<string, Target>;
  /** Uniform to watch: `onHalf` is told when it crosses 0.5. */
  watch?: string;
  onHalf?: (past: boolean) => void;
  label: string;
  /** Still image shown when WebGL isn't available. */
  fallback: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetsRef = useRef(targets);
  const onHalfRef = useRef(onHalf);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    targetsRef.current = targets;
    onHalfRef.current = onHalf;
    redrawRef.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) {
      canvas.style.background = `center / cover no-repeat url(${fallback})`;
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const names = Object.keys(targetsRef.current);
    const values: Record<string, number> = {};
    for (const n of names) values[n] = targetsRef.current[n].to;

    let where: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;
    let visible = false;
    let raf = 0;
    let last = 0;
    let time = 4;
    let phase = 3;
    let past = watch ? values[watch] > 0.5 : false;
    let scale = Math.min(window.devicePixelRatio || 1, 2);
    let slowFrames = 0;

    const build = () => {
      const program = gl.createProgram();
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        if (
          process.env.NODE_ENV !== "production" &&
          !gl.getShaderParameter(shader, gl.COMPILE_STATUS)
        ) {
          console.error(gl.getShaderInfoLog(shader));
        }
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        canvas.style.background = `center / cover no-repeat url(${fallback})`;
        return;
      }
      gl.useProgram(program);
      where = {};
      for (const n of [...BASE_UNIFORMS, ...names]) {
        where[n] = gl.getUniformLocation(program, n);
      }
      ready = true;
    };

    const draw = () => {
      if (!ready) return;
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(where.uRes, w, h);
      gl.uniform1f(where.uTime, time);
      gl.uniform1f(where.uPhase, phase);
      gl.uniform1f(where.uDark, root.classList.contains("dark") ? 1 : 0);
      for (const n of names) gl.uniform1f(where[n], values[n]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const advance = (dt: number) => {
      for (const n of names) {
        const { to, seconds } = targetsRef.current[n];
        const gap = to - values[n];
        values[n] +=
          Math.sign(gap) * Math.min(Math.abs(gap), dt / Math.max(seconds, 1e-6));
      }
      if (watch && values[watch] > 0.5 !== past) {
        past = !past;
        onHalfRef.current?.(past);
      }
    };

    const tick = (now: number) => {
      const elapsed = (now - last) / 1000;
      const dt = Math.min(elapsed, 0.1);
      last = now;
      time += dt;
      phase += dt * (values.uSpeed ?? 0);
      advance(dt);
      // Drop the resolution once on devices that can't keep up.
      slowFrames = elapsed > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40 && scale > 1) {
        scale = Math.max(1, scale * 0.7);
        slowFrames = 0;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const stop = () => cancelAnimationFrame(raf);
    const start = () => {
      stop();
      if (!visible || !ready) return;
      if (reduced.matches) {
        // Reduced motion: a still picture that jumps to the end state.
        advance(1e6);
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    redrawRef.current = () => {
      if (reduced.matches) start();
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      ready = false;
      stop();
    };
    const onRestored = () => {
      build();
      start();
    };

    build();
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        start();
      },
      { rootMargin: "100px" },
    );
    seen.observe(canvas);
    const sized = new ResizeObserver(draw);
    sized.observe(canvas);
    const themed = new MutationObserver(draw);
    themed.observe(root, { attributes: true, attributeFilter: ["class"] });
    reduced.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      stop();
      redrawRef.current = () => {};
      seen.disconnect();
      sized.disconnect();
      themed.disconnect();
      reduced.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, [fragment, watch, fallback]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block ${className}`}
    />
  );
}