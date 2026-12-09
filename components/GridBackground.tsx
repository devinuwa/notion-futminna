"use client";

import { useEffect, useRef } from "react";

/**
 * Site-wide background: the faint grid from the approved community flyer
 * template (locked 2026-12-08), given a slow water-like ripple. Drawn on a
 * fixed canvas behind all content. Under prefers-reduced-motion it draws
 * one static frame instead of animating.
 */
export default function GridBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const SPACING = 64; // matches the flyer template grid
    const STEP = 14; // segment length when tracing each line
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    // Two slow travelling sine waves per axis: together they read as a
    // gentle water ripple rather than a mechanical slide.
    const waveX = (y: number, t: number, seed: number) =>
      3.2 * Math.sin(y / 190 + t * 0.00042 + seed) +
      1.8 * Math.sin(y / 83 - t * 0.00027 + seed * 1.7);
    const waveY = (x: number, t: number, seed: number) =>
      3.2 * Math.sin(x / 210 + t * 0.00036 + seed) +
      1.8 * Math.sin(x / 91 - t * 0.00031 + seed * 1.3);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#e7e5df"; // the flyer template grid colour
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 0; gx <= w + SPACING; gx += SPACING) {
        const seed = gx * 0.013;
        for (let y = -STEP; y <= h + STEP; y += STEP) {
          const x = gx + waveX(y, t, seed);
          if (y === -STEP) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      for (let gy = 0; gy <= h + SPACING; gy += SPACING) {
        const seed = gy * 0.017;
        for (let x = -STEP; x <= w + STEP; x += STEP) {
          const y = gy + waveY(x, t, seed);
          if (x === -STEP) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    resize();
    if (reduced) {
      draw(0);
    } else {
      const loop = (t: number) => {
        draw(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduced) draw(0);
      }, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
      }}
    />
  );
}
