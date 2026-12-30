"use client";

import * as React from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
}

/**
 * Full-width pixel mosaic matching Chatwoot's hero canvas:
 * - Organic radial/wave feathering (no hard rectangular box cutoffs)
 * - Soft ice-blue dither along the left outer gutter fading into #FFFFFF
 * - Pure #FFFFFF behind the entire hero headline, subtitle, and CTAs
 * - Rich curved cobalt -> royal -> deep navy wall running top-to-bottom on the right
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

    function smoothstep(edge0: number, edge1: number, x: number) {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    }

    function pickColor(intensity: number, glow: number, rightSide: boolean) {
      const g = Math.max(0, Math.min(1, glow));
      const v = Math.max(0, Math.min(1, intensity));
      if (v < 0.04 && g < 0.06) return null;

      if (!rightSide) {
        // Airy pale ice-blue/slate mosaic on the left outer wing
        const r = Math.round(lerp(244, 152, v * 0.85) + g * 24);
        const gr = Math.round(lerp(247, 198, v * 0.85) + g * 22);
        const b = Math.round(lerp(253, 250, v * 0.85) + g * 5);
        const alpha = Math.min(0.92, v * 0.85 + g * 0.35);
        return `rgba(${Math.min(255, r)}, ${Math.min(255, gr)}, ${Math.min(255, b)}, ${alpha.toFixed(3)})`;
      }

      if (v < 0.22) {
        return `rgb(${Math.round(lerp(222, 165, g))}, ${Math.round(lerp(235, 206, g))}, 254)`;
      }
      if (v < 0.45) {
        return `rgb(${Math.round(lerp(110, 192, g))}, ${Math.round(lerp(172, 224, g))}, 252)`;
      }
      if (v < 0.7) {
        return `rgb(${Math.round(lerp(24, 134, g))}, ${Math.round(lerp(117, 196, g))}, ${Math.round(lerp(238, 255, g))})`;
      }
      if (v < 0.88) {
        return `rgb(${Math.round(lerp(12, 68, g))}, ${Math.round(lerp(66, 150, g))}, ${Math.round(lerp(176, 244, g))})`;
      }
      return `rgb(${Math.round(lerp(6, 52, g))}, ${Math.round(lerp(43, 118, g))}, ${Math.round(lerp(117, 228, g))})`;
    }

    function draw() {
      if (!ctx) return;
      time += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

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

      const frameLeft = Math.max(0, (width - 1200) * 0.5);
      const frameRight = Math.min(width, frameLeft + 1200);

      for (let r = 0; r < rows; r += 1) {
        const cy = r * stride + cellSize * 0.5;
        const ny = cy / height;
        // Organic wave contour along both outer edges (no sharp boxes)
        const rightContour =
          Math.sin(ny * 7.2 + 0.3) * 44 + Math.cos(ny * 15.0 + 1.1) * 20;
        const leftContour =
          Math.sin(ny * 6.4 + 1.6) * 28 + Math.cos(ny * 13.5) * 14;

        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const cx = c * stride + cellSize * 0.5;
          const nx = cx / width;
          const seed = seeds[idx] ?? 0;

          const ambient = prefersReducedMotion
            ? 0
            : Math.sin(time * 0.75 + nx * 4.8 + ny * 3.2 + seed * 6.28) * 0.03;

          // Smooth cursor glow + ripple
          let desiredGlow = 0;
          if (pStrength > 0.01) {
            const dist = Math.hypot(cx - px, cy - py);
            const radius = 148;
            if (dist < radius) {
              const t = 1 - dist / radius;
              const eased = t * t * (3 - 2 * t);
              const wave = Math.sin(dist * 0.08 - time * 3.0) * 0.22 + 0.78;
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
              desiredGlow = Math.max(desiredGlow, smoothRing * fade * 0.85);
            }
          }

          const prev = cellGlow[idx] ?? 0;
          const next =
            desiredGlow > prev
              ? lerp(prev, desiredGlow, 0.28)
              : lerp(prev, desiredGlow, 0.085);
          cellGlow[idx] = next;

          // Smooth feathered left gutter (fades cleanly to 0 before hero text)
          const leftMask =
            1 - smoothstep(frameLeft - 10 + leftContour, frameLeft + 150 + leftContour, cx);

          // Smooth feathered right cobalt wall running full height of hero
          const rightStart = Math.max(frameRight - 220, width * 0.68) + rightContour;
          const rightMask = smoothstep(rightStart, width * 0.94 + rightContour * 0.2, cx);

          // Subtle top horizon whisper so top edge feels connected like Chatwoot
          const topWhisper = (1 - smoothstep(0, 120, cy)) * 0.16;

          // Keep central hero reading zone crystal white
          const readingMask =
            smoothstep(frameLeft + 24, frameLeft + 80, cx) *
            (1 - smoothstep(frameRight - 260, frameRight - 110, cx)) *
            (1 - smoothstep(380, 520, cy));

          const dither = (seed - 0.5) * 0.34;
          const rightIntensity = rightMask * 1.15 + (rightMask > 0.08 ? dither + ambient : 0);
          const leftIntensity =
            Math.max(leftMask * 0.95, topWhisper) +
            (leftMask > 0.05 || topWhisper > 0.05 ? dither * 0.9 + ambient : 0);

          if (rightMask > 0.04 && readingMask < 0.7) {
            const color = pickColor(
              rightIntensity * (1 - readingMask * 0.85),
              next,
              true,
            );
            if (color) {
              ctx.fillStyle = color;
              ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
            }
          } else if (leftMask > 0.03 || topWhisper > 0.06) {
            const color = pickColor(
              leftIntensity * (1 - readingMask * 0.9),
              next,
              false,
            );
            if (color) {
              ctx.fillStyle = color;
              ctx.fillRect(c * stride, r * stride, cellSize, cellSize);
            }
          } else if (next > 0.14) {
            ctx.fillStyle = `rgba(226, 236, 253, ${(next * 0.36).toFixed(3)})`;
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
        if (now - lastRippleAtRef.current > 170) {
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
