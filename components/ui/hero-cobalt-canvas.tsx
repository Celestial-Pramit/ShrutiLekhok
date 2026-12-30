"use client";

import * as React from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
}

/**
 * Full-bleed pixel mosaic matching Chatwoot's exact hero geometry:
 * - Fine crisp 7px square pixels with 1px white gaps
 * - Pure white (#FFFFFF) reading zone behind centered headline, copy & CTAs
 * - Delicate pale ice-blue/slate mosaic on the far left outer edge
 * - Rich cobalt -> royal blue -> deep navy mosaic framing the far right edge
 * - Smooth 60fps damped pointer glow and radial ripple on hover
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

    const cellSize = 7;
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

    function pickLeftColor(intensity: number, glow: number) {
      if (intensity < 0.08 && glow < 0.06) return null;
      const g = Math.max(0, Math.min(1, glow));
      const t = Math.max(0, Math.min(1, intensity));
      // Soft ice-blue & cool slate mosaic on the left outer wing
      const r = Math.round(lerp(241, 147, t * 0.75) + g * 28);
      const gr = Math.round(lerp(245, 197, t * 0.75) + g * 26);
      const b = Math.round(lerp(253, 250, t * 0.75) + g * 5);
      const alpha = Math.min(0.95, 0.25 + t * 0.65 + g * 0.3);
      return `rgba(${Math.min(255, r)}, ${Math.min(255, gr)}, ${Math.min(255, b)}, ${alpha.toFixed(2)})`;
    }

    function pickRightColor(intensity: number, glow: number) {
      if (intensity < 0.05 && glow < 0.06) return null;
      const g = Math.max(0, Math.min(1, glow));
      if (intensity < 0.22) {
        return `rgb(${Math.round(lerp(226, 165, g))}, ${Math.round(lerp(238, 206, g))}, 254)`;
      }
      if (intensity < 0.44) {
        return `rgb(${Math.round(lerp(96, 185, g))}, ${Math.round(lerp(165, 224, g))}, 252)`;
      }
      if (intensity < 0.68) {
        return `rgb(${Math.round(lerp(24, 130, g))}, ${Math.round(lerp(117, 196, g))}, ${Math.round(lerp(238, 255, g))})`;
      }
      if (intensity < 0.86) {
        return `rgb(${Math.round(lerp(14, 72, g))}, ${Math.round(lerp(74, 152, g))}, ${Math.round(lerp(184, 245, g))})`;
      }
      return `rgb(${Math.round(lerp(12, 54, g))}, ${Math.round(lerp(36, 118, g))}, ${Math.round(lerp(92, 226, g))})`;
    }

    function draw() {
      if (!ctx) return;
      time += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      // Damped pointer tracking
      const target = targetRef.current;
      const smooth = smoothRef.current;
      if (target.active) {
        if (smooth.strength < 0.02) {
          smooth.x = target.x;
          smooth.y = target.y;
        } else {
          smooth.x = lerp(smooth.x, target.x, 0.16);
          smooth.y = lerp(smooth.y, target.y, 0.16);
        }
        smooth.strength = lerp(smooth.strength, 1, 0.14);
      } else {
        smooth.strength = lerp(smooth.strength, 0, 0.08);
      }

      const px = smooth.x;
      const py = smooth.y;
      const pStrength = smooth.strength;
      const ripples = ripplesRef.current;

      // Compute centered white reading zone dynamically around the 1200px frame
      const frameLeft = Math.max(0, (width - 1200) * 0.5);
      const frameRight = Math.min(width, frameLeft + 1200);
      const textClearLeft = frameLeft + Math.min(80, width * 0.04);
      const textClearRight = frameRight - Math.min(260, width * 0.14);

      for (let r = 0; r < rows; r += 1) {
        const cy = r * stride + cellSize * 0.5;
        const ny = cy / height;
        // Organic scalloped edge along the right cobalt wall
        const rightEdgeWave =
          Math.sin(ny * 10.5 + 0.4) * 32 + Math.cos(ny * 21.0) * 16;

        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const cx = c * stride + cellSize * 0.5;
          const nx = cx / width;
          const seed = seeds[idx] ?? 0;

          // Subtle ambient drift
          const ambient = prefersReducedMotion
            ? 0
            : Math.sin(time * 0.8 + nx * 5.2 + ny * 3.8 + seed * 6.28) * 0.035;

          // Determine hover glow
          let desiredGlow = 0;
          if (pStrength > 0.01) {
            const dist = Math.hypot(cx - px, cy - py);
            const radius = 140;
            if (dist < radius) {
              const t = 1 - dist / radius;
              const eased = t * t * (3 - 2 * t);
              const wave = Math.sin(dist * 0.085 - time * 3.0) * 0.25 + 0.75;
              desiredGlow = Math.max(desiredGlow, eased * wave * pStrength);
            }
          }
          for (let k = 0; k < ripples.length; k += 1) {
            const rp = ripples[k];
            if (!rp) continue;
            const dist = Math.hypot(cx - rp.x, cy - rp.y);
            const ringRadius = rp.age * 3.8;
            const ringWidth = 30;
            const delta = Math.abs(dist - ringRadius);
            if (delta < ringWidth) {
              const f = 1 - delta / ringWidth;
              const smoothRing = f * f * (3 - 2 * f);
              const fade = Math.max(0, 1 - rp.age / 80);
              desiredGlow = Math.max(desiredGlow, smoothRing * fade * 0.88);
            }
          }

          const prev = cellGlow[idx] ?? 0;
          const next =
            desiredGlow > prev
              ? lerp(prev, desiredGlow, 0.28)
              : lerp(prev, desiredGlow, 0.09);
          cellGlow[idx] = next;

          // 1. Keep center text reading zone crisp white (faint hover shimmer only)
          const inTextZone =
            cy < Math.min(height * 0.68, 430) &&
            cx > textClearLeft &&
            cx < textClearRight;
          if (inTextZone) {
            if (next > 0.14) {
              ctx.fillStyle = `rgba(226, 236, 253, ${(next * 0.42).toFixed(3)})`;
              ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
            }
            continue;
          }

          // 2. Right cobalt wall (rich saturated mosaic like Chatwoot)
          const rightDist = (cx - (width * 0.69 + rightEdgeWave)) / (width * 0.31);
          if (rightDist > -0.18) {
            const rawIntensity =
              Math.max(0, rightDist * 1.18 + (0.28 - ny) * 0.18) +
              (seed - 0.5) * 0.36 +
              ambient;
            const clamped = Math.max(0, Math.min(1, rawIntensity));
            const color = pickRightColor(clamped, next);
            if (color) {
              ctx.fillStyle = color;
              ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
            }
            continue;
          }

          // 3. Left delicate ice-blue wing (soft airy mosaic like Chatwoot)
          const leftReach = Math.max(0.18, (frameLeft + 180) / width);
          const leftFactor = Math.max(0, 1 - nx / leftReach);
          const topWhisper = ny < 0.09 ? (1 - ny / 0.09) * 0.4 : 0;
          const leftIntensity =
            Math.max(leftFactor * 0.92, topWhisper) +
            (seed - 0.5) * 0.42 +
            ambient;

          const color = pickLeftColor(leftIntensity, next);
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
          }
        }
      }

      if (!prefersReducedMotion) {
        for (let k = ripples.length - 1; k >= 0; k -= 1) {
          const rp = ripples[k];
          if (!rp) continue;
          rp.age += 1;
          if (rp.age > 80) ripples.splice(k, 1);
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
        if (now - lastRippleAtRef.current > 160) {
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
