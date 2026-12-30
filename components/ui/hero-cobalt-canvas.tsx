"use client";

import * as React from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
}

/**
 * Interactive pixelated cobalt background inspired by Chatwoot's hero canvas.
 * Transitions smoothly from pure white / pale slate across the left reading
 * area into electric blue (#2781F6), cobalt (#1875EE), and deep navy (#0F2459)
 * on the right, with a live radial pixel ripple reacting to mouse movement.
 */
export function HeroCobaltCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pointerRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });
  const ripplesRef = React.useRef<Ripple[]>([]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const cellSize = 11;
    const gap = 1;
    const stride = cellSize + gap;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let seeds: Float32Array = new Float32Array(0);
    let rafId = 0;

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      cols = Math.ceil(width / stride);
      rows = Math.ceil(height / stride);
      seeds = new Float32Array(cols * rows);
      for (let i = 0; i < seeds.length; i += 1) {
        // Deterministic pseudo-random dither per cell
        const n = Math.sin(i * 12.9898 + (i % cols) * 78.233) * 43758.5453;
        seeds[i] = n - Math.floor(n);
      }
    }

    function lerp(a: number, b: number, t: number) {
      return a + (b - a) * t;
    }

    function pickColor(intensity: number, lightRipple: number) {
      if (intensity < 0.08) {
        if (lightRipple > 0.15) {
          const alpha = Math.min(0.85, lightRipple * 0.7);
          return `rgba(219, 234, 254, ${alpha.toFixed(2)})`;
        }
        return null;
      }
      if (intensity < 0.28) {
        const mix = lightRipple * 0.5;
        return `rgb(${Math.round(lerp(232, 191, mix))}, ${Math.round(lerp(239, 219, mix))}, ${Math.round(lerp(252, 254, mix))})`;
      }
      if (intensity < 0.5) {
        const mix = lightRipple;
        return `rgb(${Math.round(lerp(96, 186, mix))}, ${Math.round(lerp(165, 224, mix))}, 250)`;
      }
      if (intensity < 0.74) {
        const mix = lightRipple;
        return `rgb(${Math.round(lerp(24, 147, mix))}, ${Math.round(lerp(117, 197, mix))}, ${Math.round(lerp(238, 253, mix))})`;
      }
      if (intensity < 0.9) {
        const mix = lightRipple;
        return `rgb(${Math.round(lerp(18, 96, mix))}, ${Math.round(lerp(72, 165, mix))}, ${Math.round(lerp(178, 250, mix))})`;
      }
      const mix = lightRipple;
      return `rgb(${Math.round(lerp(15, 59, mix))}, ${Math.round(lerp(36, 130, mix))}, ${Math.round(lerp(89, 246, mix))})`;
    }

    function draw() {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const active = pointerRef.current.active;
      const ripples = ripplesRef.current;

      for (let r = 0; r < rows; r += 1) {
        const cy = r * stride + cellSize * 0.5;
        const ny = cy / height;
        for (let c = 0; c < cols; c += 1) {
          const cx = c * stride + cellSize * 0.5;
          const nx = cx / width;
          const seed = seeds[r * cols + c] ?? 0;

          // Diagonal cobalt gradient heaviest toward right and top-right
          const base = Math.max(0, (nx - 0.34) * 1.48 + (0.28 - ny) * 0.35);
          const dither = (seed - 0.5) * 0.34;
          const intensity = Math.max(0, Math.min(1, base + dither));

          let hoverBoost = 0;
          if (active) {
            const dist = Math.hypot(cx - px, cy - py);
            const radius = 128;
            if (dist < radius) {
              const ring = 1 - dist / radius;
              const wave = Math.sin(dist * 0.085) * 0.5 + 0.5;
              hoverBoost = Math.max(hoverBoost, ring * (0.45 + 0.55 * wave));
            }
          }

          for (let k = 0; k < ripples.length; k += 1) {
            const rp = ripples[k];
            if (!rp) continue;
            const dist = Math.hypot(cx - rp.x, cy - rp.y);
            const ringRadius = rp.age * 3.4;
            const ringWidth = 28;
            const delta = Math.abs(dist - ringRadius);
            if (delta < ringWidth) {
              const strength = (1 - delta / ringWidth) * Math.max(0, 1 - rp.age / 75);
              hoverBoost = Math.max(hoverBoost, strength);
            }
          }

          const color = pickColor(intensity, hoverBoost);
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
        }
      }

      if (!prefersReducedMotion) {
        for (let k = ripples.length - 1; k >= 0; k -= 1) {
          const rp = ripples[k];
          if (!rp) continue;
          rp.age += 1;
          if (rp.age > 75) ripples.splice(k, 1);
        }
        rafId = window.requestAnimationFrame(draw);
      }
    }

    function handleMove(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointerRef.current = { x, y, active: inside };
      if (inside && !prefersReducedMotion && Math.random() < 0.14) {
        ripplesRef.current.push({ x, y, age: 0 });
        if (ripplesRef.current.length > 6) ripplesRef.current.shift();
      }
    }

    function handleLeave() {
      pointerRef.current.active = false;
    }

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) draw();
    });
    ro.observe(canvas);
    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mouseleave", handleLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 block h-full w-full"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
