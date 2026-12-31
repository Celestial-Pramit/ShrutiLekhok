"use client";

import * as React from "react";

const CELL_SIZE = 8;
const NOISE_SEED = 7;

const PALETTE = [
  "#FFFFFF",
  "#EEF3FC",
  "#E4ECFB",
  "#C4D6F8",
  "#9CC2F8",
  "#1875EE",
  "#1C3F99",
] as const;

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
] as const;

interface Wave {
  x: number;
  y: number;
  t: number;
}

interface GridState {
  cv: HTMLCanvasElement;
  W: number;
  H: number;
  cols: number;
  rows: number;
  XB: number[];
  YB: number[];
  idx: Uint8Array;
  heat: Float32Array;
  cut: Float32Array;
  waves: Wave[];
  active: Set<number>;
  full: boolean;
}

function hash2d(gx: number, gy: number): number {
  let h = (gx * 374761393 + gy * 668265263 + NOISE_SEED * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const v00 = hash2d(ix, iy);
  const v10 = hash2d(ix + 1, iy);
  const v01 = hash2d(ix, iy + 1);
  const v11 = hash2d(ix + 1, iy + 1);
  return v00 + (v10 - v00) * fx + (v01 - v00) * fy + (v00 - v10 - v01 + v11) * fx * fy;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function findBin(bounds: number[], count: number, pos: number): number {
  const first = bounds[0] ?? 0;
  let i = Math.max(0, Math.min(count - 1, Math.floor((pos - first) / CELL_SIZE)));
  while (i > 0 && (bounds[i] ?? 0) > pos) i -= 1;
  while (i < count - 1 && (bounds[i + 1] ?? Infinity) <= pos) i += 1;
  return i;
}

function paletteAt(index: number): string {
  return PALETTE[index] ?? "#FFFFFF";
}

const BRUSH = (() => {
  const G = 15;
  const bits: number[] = [];
  for (let row = 0; row < G; row += 1) {
    for (let col = 0; col < G; col += 1) {
      const px = ((col + 0.5) / G) * 512;
      const py = ((row + 0.5) / G) * 512;
      const outer = (px - 256) ** 2 + (py - 256) ** 2 <= 256 * 256;
      const inner =
        (px - 244) ** 2 + (py - 250) ** 2 <= 119 * 119 ||
        (px >= 244 && px <= 363 && py >= 250 && py <= 369);
      bits.push(inner ? 2 : outer ? 1 : 0);
    }
  }
  return { G, bits };
})();

/**
 * Pixel-faithful reproduction of Chatwoot's hero cobalt mosaic:
 * - 8px cell grid anchored to [data-hero-col] vertical frame rails
 * - 7-stop white -> ice-blue -> electric blue -> cobalt palette with subtle
 *   #F2F3F5 / #FBFBFC checkerboard across the entire background
 * - Two-octave bilinear value noise (seed 7) + 4x4 ordered Bayer dithering
 * - Signed-distance clearance around [data-hero-content] text & CTAs
 * - Interactive hover brush (heat/cut shade shift) and click shockwave ripples
 */
export function HeroCobaltCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isCoarsePointer = window.matchMedia(
      "(hover: none), (pointer: coarse)",
    ).matches;

    let state: GridState | null = null;
    let rafId = 0;
    let lastInteractAt = 0;
    let rebuildTimer = 0;
    let ro: ResizeObserver | null = null;
    let pointer: { x: number; y: number } = { x: -9999, y: -9999 };
    let disposed = false;

    const renderFrame = (now: number) => {
      const s = state;
      if (!s) return;
      const {
        cv,
        W,
        H,
        cols,
        rows,
        XB,
        YB,
        idx,
        heat,
        cut,
        waves,
        active,
      } = s;
      const ctx = cv.getContext("2d");
      if (!ctx) return;

      const paletteLen = PALETTE.length;

      const paintCell = (cellIdx: number, col: number, row: number) => {
        const h = heat[cellIdx] ?? 0;
        const k = cut[cellIdx] ?? 0;
        const q = idx[cellIdx] ?? 0;
        const odd = (col + row) & 1;
        const isCut = k > 0.3 && k >= h;
        const isHot = h > 0.3;

        let fill: string;
        if (isCut) {
          fill = q > 1 ? paletteAt(q - 1) : "#FFFFFF";
        } else if (isHot) {
          fill = q
            ? paletteAt(Math.min(paletteLen - 1, q + 1))
            : odd
              ? "#E6E8EB"
              : "#EEEFF2";
        } else {
          fill = q ? paletteAt(q) : odd ? "#F2F3F5" : "#FBFBFC";
        }

        const x0 = XB[col] ?? 0;
        const x1 = XB[col + 1] ?? x0 + CELL_SIZE;
        const y0 = YB[row] ?? 0;
        const y1 = YB[row + 1] ?? y0 + CELL_SIZE;
        ctx.fillStyle = fill;
        ctx.fillRect(x0 + 1, y0 + 1, x1 - x0 - 1, y1 - y0 - 1);
      };

      if (s.full) {
        s.full = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            paintCell(r * cols + c, c, r);
          }
        }
        ctx.fillStyle = "#EDEDF0";
        ctx.fillRect(0, H - 1, W, 1);
      }

      if (prefersReducedMotion || document.hidden) return;

      const rect = cv.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      // Interactive hover brush
      if (
        !isCoarsePointer &&
        pointer.x > -1000 &&
        pointer.y >= 0 &&
        pointer.y < H
      ) {
        const { G, bits } = BRUSH;
        const startCol = findBin(XB, cols, pointer.x) - (G >> 1);
        const startRow = findBin(YB, rows, pointer.y) - (G >> 1);
        for (let by = 0; by < G; by += 1) {
          for (let bx = 0; bx < G; bx += 1) {
            const bit = bits[by * G + bx];
            if (!bit) continue;
            const c = startCol + bx;
            const r = startRow + by;
            if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
            const cellIdx = r * cols + c;
            if (bit === 1) {
              heat[cellIdx] = 1;
              cut[cellIdx] = 0;
            } else {
              cut[cellIdx] = 1;
              heat[cellIdx] = 0;
            }
            active.add(cellIdx);
          }
        }
      }

      // Expanding click wave rings
      for (let wi = waves.length - 1; wi >= 0; wi -= 1) {
        const wave = waves[wi];
        if (!wave) continue;
        const radius = (now - wave.t) * 0.55;
        const strength = 1 - radius / 520;
        if (strength <= 0) {
          waves.splice(wi, 1);
          continue;
        }
        const outerR = radius + 7;
        const innerR = radius - 7;
        const minRow = findBin(YB, rows, wave.y - outerR);
        const maxRow = findBin(YB, rows, wave.y + outerR);

        for (let r = minRow; r <= maxRow; r += 1) {
          const y0 = YB[r] ?? 0;
          const y1 = YB[r + 1] ?? y0 + CELL_SIZE;
          const dy = (y0 + y1) / 2 - wave.y;
          const absDy = Math.abs(dy);
          if (absDy > outerR) continue;
          const outerDx = Math.sqrt(outerR * outerR - dy * dy);
          const innerDx =
            absDy < innerR ? Math.sqrt(innerR * innerR - dy * dy) : 0;

          const spans: [number, number][] = [
            [wave.x - outerDx, wave.x - innerDx],
            [wave.x + innerDx, wave.x + outerDx],
          ];
          const xb0 = XB[0] ?? 0;
          const xbLast = XB[cols] ?? W;
          for (const [x0, x1] of spans) {
            if (x1 < xb0 || x0 > xbLast) continue;
            const minCol = findBin(XB, cols, x0);
            const maxCol = findBin(XB, cols, x1);
            for (let c = minCol; c <= maxCol; c += 1) {
              const cx0 = XB[c] ?? 0;
              const cx1 = XB[c + 1] ?? cx0 + CELL_SIZE;
              const dx = (cx0 + cx1) / 2 - wave.x;
              const delta = Math.abs(Math.hypot(dx, dy) - radius);
              if (delta < 7) {
                const cellIdx = r * cols + c;
                const val = strength * (1 - delta / 7);
                if (val > (heat[cellIdx] ?? 0)) {
                  heat[cellIdx] = val;
                  active.add(cellIdx);
                }
              }
            }
          }
        }
      }

      if (active.size > 0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (const cellIdx of active) {
          const c = cellIdx % cols;
          const r = (cellIdx / cols) | 0;
          paintCell(cellIdx, c, r);
          const nextH = (heat[cellIdx] ?? 0) > 0.02 ? (heat[cellIdx] ?? 0) * 0.8 : 0;
          const nextK = (cut[cellIdx] ?? 0) > 0.02 ? (cut[cellIdx] ?? 0) * 0.8 : 0;
          heat[cellIdx] = nextH;
          cut[cellIdx] = nextK;
          if (!nextH && !nextK) {
            paintCell(cellIdx, c, r);
            active.delete(cellIdx);
          }
        }
      }
    };

    const kickLoop = () => {
      lastInteractAt = performance.now();
      if (prefersReducedMotion || rafId || !state) return;
      const tick = (now: number) => {
        renderFrame(now);
        if (
          state &&
          (state.active.size > 0 || state.waves.length > 0 || now - lastInteractAt < 1200)
        ) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const buildGrid = () => {
      if (disposed) return;
      const cv = canvasRef.current;
      if (!cv) return;
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !H) return;

      const paletteLen = PALETTE.length;
      const step = CELL_SIZE;
      const parent = cv.parentElement;
      const colEl = parent?.querySelector("[data-hero-col]") ?? null;
      const canvasRect = cv.getBoundingClientRect();
      const colRect = colEl ? colEl.getBoundingClientRect() : null;
      const isRtl = parent ? getComputedStyle(parent).direction === "rtl" : false;

      const frameLeft = colRect ? Math.round(colRect.left - canvasRect.left) : 0;
      const frameRight = colRect ? Math.round(colRect.right - canvasRect.left) : W;
      const frameWidth = frameRight - frameLeft;
      const frameMid = frameLeft + frameWidth / 2;

      const xRaw: number[] = [];
      for (let x = frameLeft; x > -step; x -= step) xRaw.push(x);
      for (let x = frameLeft + step; x <= frameMid; x += step) xRaw.push(x);
      for (let x = frameRight - 1; x > frameMid; x -= step) xRaw.push(x);
      for (let x = frameRight - 1 + step; x < W + step; x += step) xRaw.push(x);
      xRaw.sort((a, b) => a - b);
      const XB = xRaw.filter((x, i) => i === 0 || x - (xRaw[i - 1] ?? -Infinity) >= 5);

      const YB: number[] = [];
      for (let y = 0; y < H + step; y += step) YB.push(y);

      const cols = XB.length - 1;
      const rows = YB.length - 1;
      if (cols <= 0 || rows <= 0) return;

      const idx = new Uint8Array(cols * rows);

      // Measure hero content bounding boxes so blue field parts cleanly around text
      const contentEl = parent?.querySelector("[data-hero-content]") ?? null;
      const rects: DOMRect[] = [];
      if (contentEl) {
        const range = document.createRange();
        contentEl.querySelectorAll("h1 > span, p > span").forEach((node) => {
          range.selectNodeContents(node);
          rects.push(range.getBoundingClientRect());
        });
        contentEl.querySelectorAll("a").forEach((node) => {
          rects.push(node.getBoundingClientRect());
        });
      }

      const boxes = rects
        .filter((r) => r.width > 0)
        .map((r) => [
          r.left - canvasRect.left,
          r.top - canvasRect.top,
          r.right - canvasRect.left,
          r.bottom - canvasRect.top,
        ] as const);

      const distToContent = (px: number, py: number) => {
        let minDist = 1e9;
        for (const [x0, y0, x1, y1] of boxes) {
          const dx = Math.max(x0 - px, 0, px - x1);
          const dy = Math.max(y0 - py, 0, py - y1);
          const d = Math.hypot(dx, dy);
          if (d < minDist) minDist = d;
        }
        return minDist;
      };

      for (let r = 0; r < rows; r += 1) {
        const y0 = YB[r] ?? 0;
        const y1 = YB[r + 1] ?? y0 + CELL_SIZE;
        const cy = (y0 + y1) / 2;
        const ry = rows - 1 - r;

        for (let c = 0; c < cols; c += 1) {
          const x0 = XB[c] ?? 0;
          const x1 = XB[c + 1] ?? x0 + CELL_SIZE;
          const cx = (x0 + x1) / 2;
          const rx = cols - 1 - c;

          let tx = (cx - frameLeft) / frameWidth;
          if (isRtl) tx = 1 - tx;

          const rightField = smoothstep(0.42, 0.95, tx);
          const leftField = 0.62 * smoothstep(0.16, -0.06, tx);
          const base = Math.max(rightField, leftField);

          let field = base * (1 - (0.4 * cy) / H) * 0.95;
          field +=
            ((valueNoise(rx / 9, ry / 9) - 0.5) * 0.34 +
              (valueNoise(rx / 3.5 + 40, ry / 3.5) - 0.5) * 0.14) *
            Math.min(1, base * 2.2);

          if (boxes.length > 0) {
            field *= 0.18 + 0.82 * smoothstep(0, 190, distToContent(cx, cy));
          }

          const bayerVal = BAYER_4X4[(ry % 4) * 4 + (rx % 4)] ?? 0;
          const dither = bayerVal / 16 - 0.5;
          const quantized = Math.round(
            Math.max(0, Math.min(0.999, field)) * (paletteLen - 1) + dither,
          );
          idx[r * cols + c] = Math.max(0, Math.min(paletteLen - 1, quantized));
        }
      }

      state = {
        cv,
        W,
        H,
        cols,
        rows,
        XB,
        YB,
        idx,
        heat: new Float32Array(cols * rows),
        cut: new Float32Array(cols * rows),
        waves: [],
        active: new Set(),
        full: true,
      };

      cv.width = W;
      cv.height = H;
      renderFrame(performance.now());
    };

    const scheduleBuild = () => {
      if (rebuildTimer) return;
      rebuildTimer = window.setTimeout(() => {
        rebuildTimer = 0;
        buildGrid();
      }, 0);
    };

    const handleMove = (e: MouseEvent) => {
      if (!state) return;
      const rect = state.cv.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const near =
        x > -40 && y > -40 && x < rect.width + 40 && y < rect.height + 40;
      pointer = near ? { x, y } : { x: -9999, y: -9999 };
      if (near) kickLoop();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!state || prefersReducedMotion) return;
      const rect = state.cv.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("a,button")) return;

      state.waves.push({ x, y, t: performance.now() });
      if (state.waves.length > 4) state.waves.shift();
      kickLoop();
    };

    scheduleBuild();
    if (document.fonts) {
      void document.fonts.ready.then(scheduleBuild);
    }

    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleBuild);
      ro.observe(canvas);
    }

    if (!prefersReducedMotion) {
      window.addEventListener("mousemove", handleMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (rebuildTimer) window.clearTimeout(rebuildTimer);
      ro?.disconnect();
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      state = null;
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
