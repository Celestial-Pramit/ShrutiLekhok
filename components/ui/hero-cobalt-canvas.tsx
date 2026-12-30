"use client";

import * as React from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
}

/**
 * Full-bleed interactive cobalt pixel canvas matching Chatwoot's hero background.
 * Uses damped pointer inertia, per-cell temporal easing, subtle ambient wave
 * motion, and radial pixel ripples on hover for fluid 60fps transitions.
 */
export function HeroCobaltCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const targetRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });
  const smoothRef = React.useRef<{ x: number; y: number; strength: number }>({
    x: -1000,
    y: -1000,
    strength: 0,
  });
  const ripplesRef = React.useRef<Ripple[]>([]);
  const lastRippleAtRef = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const cellSize = 12;
    const gap = 1;
    const stride = cellSize + gap;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let seeds: Float32Array = new Float32Array(0);
    let cellGlow: Float32Array = new Float32Array(0);
    let rafId = 0;
    let time = 0;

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
      const total = cols * rows;
      seeds = new Float32Array(total);
      cellGlow = new Float32Array(total);
      for (let i = 0; i < total; i += 1) {
        const n = Math.sin(i * 12.9898 + (i % cols) * 78.233) * 43758.5453;
        seeds[i] = n - Math.floor(n);
      }
    }

    function lerp(a: number, b: number, t: number) {
      return a + (b - a) * t;
    }

    function pickColor(intensity: number, glow: number) {
      const clamped = Math.max(0, Math.min(1, glow));
      if (intensity < 0.06) {
        if (clamped > 0.04) {
          const alpha = Math.min(0.72, clamped * 0.75);
          return `rgba(191, 219, 254, ${alpha.toFixed(3)})`;
        }
        return null;
      }
      if (intensity < 0.24) {
        const m = clamped * 0.7;
        return `rgb(${Math.round(lerp(228, 147, m))}, ${Math.round(lerp(237, 197, m))}, 253)`;
      }
      if (intensity < 0.48) {
        const m = clamped * 0.85;
        return `rgb(${Math.round(lerp(96, 191, m))}, ${Math.round(lerp(165, 224, m))}, 251)`;
      }
      if (intensity < 0.72) {
        const m = clamped;
        return `rgb(${Math.round(lerp(24, 147, m))}, ${Math.round(lerp(117, 205, m))}, ${Math.round(lerp(238, 255, m))})`;
      }
      if (intensity < 0.88) {
        const m = clamped;
        return `rgb(${Math.round(lerp(18, 96, m))}, ${Math.round(lerp(72, 165, m))}, ${Math.round(lerp(178, 250, m))})`;
      }
      const m = clamped;
      return `rgb(${Math.round(lerp(15, 64, m))}, ${Math.round(lerp(36, 130, m))}, ${Math.round(lerp(89, 246, m))})`;
    }

    function draw() {
      if (!ctx) return;
      time += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Smooth damped pointer interpolation
      const target = targetRef.current;
      const smooth = smoothRef.current;
      const followRate = 0.14;
      if (target.active) {
        if (smooth.strength < 0.02) {
          smooth.x = target.x;
          smooth.y = target.y;
        } else {
          smooth.x = lerp(smooth.x, target.x, followRate);
          smooth.y = lerp(smooth.y, target.y, followRate);
        }
        smooth.strength = lerp(smooth.strength, 1, 0.12);
      } else {
        smooth.strength = lerp(smooth.strength, 0, 0.07);
      }

      const ripples = ripplesRef.current;
      const px = smooth.x;
      const py = smooth.y;
      const pStrength = smooth.strength;

      for (let r = 0; r < rows; r += 1) {
        const cy = r * stride + cellSize * 0.5;
        const ny = cy / height;
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const cx = c * stride + cellSize * 0.5;
          const nx = cx / width;
          const seed = seeds[idx] ?? 0;

          // Full-bleed diagonal gradient sweeping across the viewport, strongest on right & top-right
          const ambient = Math.sin(time * 0.9 + nx * 4.5 + ny * 3.0 + seed * 6.28) * 0.045;
          const base = Math.max(0, (nx - 0.18) * 1.25 + (0.36 - ny) * 0.36);
          const dither = (seed - 0.5) * 0.32;
          const intensity = Math.max(0, Math.min(1, base + dither + (prefersReducedMotion ? 0 : ambient)));

          let desiredGlow = 0;
          if (pStrength > 0.01) {
            const dist = Math.hypot(cx - px, cy - py);
            const radius = 155;
            if (dist < radius) {
              const t = 1 - dist / radius;
              const eased = t * t * (3 - 2 * t); // smoothstep
              const wave = Math.sin(dist * 0.07 - time * 3.2) * 0.25 + 0.75;
              desiredGlow = Math.max(desiredGlow, eased * wave * pStrength);
            }
          }

          for (let k = 0; k < ripples.length; k += 1) {
            const rp = ripples[k];
            if (!rp) continue;
            const dist = Math.hypot(cx - rp.x, cy - rp.y);
            const ringRadius = rp.age * 3.6;
            const ringWidth = 36;
            const delta = Math.abs(dist - ringRadius);
            if (delta < ringWidth) {
              const f = 1 - delta / ringWidth;
              const smoothRing = f * f * (3 - 2 * f);
              const fade = Math.max(0, 1 - rp.age / 85);
              desiredGlow = Math.max(desiredGlow, smoothRing * fade * 0.9);
            }
          }

          // Per-cell smooth decay/rise for silky transitions
          const prev = cellGlow[idx] ?? 0;
          const next = desiredGlow > prev
            ? lerp(prev, desiredGlow, 0.26)
            : lerp(prev, desiredGlow, 0.085);
          cellGlow[idx] = next;

          const color = pickColor(intensity, next);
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
          if (rp.age > 85) ripples.splice(k, 1);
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
      targetRef.current = { x, y, active: inside };

      if (inside && !prefersReducedMotion) {
        const now = performance.now();
        if (now - lastRippleAtRef.current > 180) {
          lastRippleAtRef.current = now;
          ripplesRef.current.push({ x, y, age: 0 });
          if (ripplesRef.current.length > 6) ripplesRef.current.shift();
        }
      }
    }

    function handleLeave() {
      targetRef.current.active = false;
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
