"use client";

import { useEffect, useRef, type RefObject } from "react";

// A photo redrawn as flickering binary ("0" and "1") on black, with scan lines,
// a slight colour split, bloom, grain, the odd glitch and a vignette. Canvas 2D.
//
// It fills its nearest positioned parent. The photo is fitted into `fitRef` (the
// hero), standing a little below its bottom edge (DROP), so a parent taller than
// the hero shows the bottom of the photo fading into black below it. The photo should have a transparent background: only
// the subject is drawn.
//
// How it works: the photo is shrunk to one pixel per 3px cell, and every cell's
// colour is adjusted once (contrast, near-grey, a dark overlay, edges brightened).
// Each frame then only stamps a tiny 0 or 1 into the lit cells with a random
// flicker, and lets the GPU add the post effects. It stops while the tab is
// hidden or it is scrolled out of view, and holds a single still frame for people
// who prefer reduced motion.

// The look. Values follow the recipe this was built from (percentages / 100).
export const CELL = 3; // px per character cell
export const CONTRAST = 1.15;
export const GRAYSCALE = 0.92;
const TINT_OPACITY = 0.45; // black, overlay blend: deepens the darks
export const EDGE = 0.4; // edges of the subject drawn brighter
export const BG = 10; // #0a0a0a, same as the page behind it
export const FLICKER = 0.6;
export const FPS = 24;
export const SCANLINES = 0.28;
export const CHROMATIC_PX = 1; // red one pixel right, blue one pixel left (not on phones,
// where each canvas pixel is blown up and the split shows as green and purple)
export const BLOOM = 0.6;
export const GRAIN = 0.4;
export const GLITCH = 0.2;
export const VIGNETTE = 0.38;
const DROP = 0.16; // the models sit this share of the hero's height below its bottom edge
const DROP_PHONE = 0.08; // the same on phones (under 640px wide), a little higher
export const MAX_PIXELS = 2_400_000; // beyond this the canvas is drawn smaller and scaled up

// 3x3 glyphs: a ring for 0, a bar for 1
export const GLYPHS = [
  [1, 1, 1, 1, 0, 1, 1, 1, 1],
  [0, 1, 0, 0, 1, 0, 0, 1, 0],
];

export default function AsciiBackground({
  src,
  fitRef,
}: {
  src: string;
  fitRef: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Shared random numbers, read at a different offset each frame
    const noise = new Float32Array(65536);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random();

    const photo = new Image();
    photo.decoding = "async";
    photo.src = src;
    let photoReady = false;

    // Sized on resize
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let background: Uint8ClampedArray | null = null;
    // Per cell: brightness (0 = not drawn), colour, and its usual glyph
    let lum = new Float32Array(0);
    let red = new Float32Array(0);
    let green = new Float32Array(0);
    let blue = new Float32Array(0);
    let glyph = new Uint8Array(0);
    let lit = new Uint32Array(0); // indexes of the cells worth drawing
    let litCount = 0;
    let vignette: CanvasGradient | null = null;
    let chroma = CHROMATIC_PX;

    const bloom = document.createElement("canvas");
    const bloomCtx = bloom.getContext("2d");
    const grainTiles = makeGrainTiles();
    const scanPattern = makeScanPattern(ctx);

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (rect.width * rect.height)));
      chroma = rect.width < 640 ? 0 : CHROMATIC_PX;
      w = Math.max(1, Math.round(rect.width * scale));
      h = Math.max(1, Math.round(rect.height * scale));
      canvas!.width = w;
      canvas!.height = h;
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);

      image = ctx!.createImageData(w, h);
      background = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < background.length; i += 4) {
        background[i] = background[i + 1] = background[i + 2] = BG;
        background[i + 3] = 255;
      }

      bloom.width = Math.max(1, Math.round(w / 6));
      bloom.height = Math.max(1, Math.round(h / 6));

      const r = Math.hypot(w, h) / 2;
      vignette = ctx!.createRadialGradient(w / 2, h / 2, r * 0.35, w / 2, h / 2, r);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, `rgba(0,0,0,${VIGNETTE * 1.6})`);

      sampleCells(rect, scale);
      if (!running) draw(); // a still frame when not animating
    }

    // Shrinks the photo to one pixel per cell and works out each cell's colour once
    function sampleCells(rect: DOMRect, scale: number) {
      const n = cols * rows;
      lum = new Float32Array(n);
      red = new Float32Array(n);
      green = new Float32Array(n);
      blue = new Float32Array(n);
      glyph = new Uint8Array(n);
      lit = new Uint32Array(n);
      litCount = 0;
      for (let i = 0; i < n; i++) glyph[i] = Math.random() < 0.5 ? 0 : 1;
      if (!photoReady || !photo.naturalWidth) return;

      // Where the photo goes: as tall as the hero allows, centred, standing on its bottom
      const fit = fitRef.current?.getBoundingClientRect() ?? rect;
      const fx = (fit.left - rect.left) * scale;
      const fy = (fit.top - rect.top) * scale;
      const fw = fit.width * scale;
      const fh = fit.height * scale;
      const aspect = photo.naturalWidth / photo.naturalHeight;
      let ph = fh * 0.98;
      let pw = ph * aspect;
      // Wide screens may crop the sides a little rather than shrink the models;
      // phones show nearly the whole width of the photo
      const maxWidth = fw < 640 ? 1.08 : 1.75;
      if (pw > fw * maxWidth) {
        pw = fw * maxWidth;
        ph = pw / aspect;
      }
      const px = fx + (fw - pw) / 2;
      const py = fy + fh - ph + fh * (fw < 640 ? DROP_PHONE : DROP);

      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(photo, px / CELL, py / CELL, pw / CELL, ph / CELL);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      // Colour adjustments, then brightness per cell
      const base = new Float32Array(n);
      const alpha = new Float32Array(n);
      // The photo is cropped at the bottom: fade its lowest quarter out, so the
      // crop never shows as a straight edge
      const photoBottom = (py + ph) / CELL;
      const fadeRows = (ph * 0.25) / CELL;
      for (let i = 0; i < n; i++) {
        const row = (i / cols) | 0;
        const fade = Math.min(1, Math.max(0, (photoBottom - row) / fadeRows));
        const a = (data[i * 4 + 3] / 255) * fade;
        alpha[i] = a;
        let r = data[i * 4] / 255;
        let g = data[i * 4 + 1] / 255;
        let b = data[i * 4 + 2] / 255;
        r = (r - 0.5) * CONTRAST + 0.5;
        g = (g - 0.5) * CONTRAST + 0.5;
        b = (b - 0.5) * CONTRAST + 0.5;
        const grey = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r += (grey - r) * GRAYSCALE;
        g += (grey - g) * GRAYSCALE;
        b += (grey - b) * GRAYSCALE;
        r = overlayBlack(clamp01(r));
        g = overlayBlack(clamp01(g));
        b = overlayBlack(clamp01(b));
        red[i] = r;
        green[i] = g;
        blue[i] = b;
        base[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a;
      }

      // Edges (Sobel on brightness x coverage, so the outline of the subject
      // counts too), added on top; a faint floor so dark clothing still shows
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const a = alpha[i];
          if (a < 0.08) continue;
          const at = (dx: number, dy: number) => {
            const xx = Math.min(cols - 1, Math.max(0, x + dx));
            const yy = Math.min(rows - 1, Math.max(0, y + dy));
            return base[yy * cols + xx] + alpha[yy * cols + xx] * 0.25;
          };
          const gx =
            at(1, -1) + 2 * at(1, 0) + at(1, 1) - at(-1, -1) - 2 * at(-1, 0) - at(-1, 1);
          const gy =
            at(-1, 1) + 2 * at(0, 1) + at(1, 1) - at(-1, -1) - 2 * at(0, -1) - at(1, -1);
          const edge = Math.min(1, Math.hypot(gx, gy) * 0.5);
          const l = clamp01(Math.max(base[i] + edge * EDGE, 0.14 * a));
          if (l < 0.05) continue;
          // Plain grey at that brightness. (Scaling the photo's own colour up to it
          // turned faint reds in dark cells into bright red specks.)
          red[i] = green[i] = blue[i] = l * 255;
          lum[i] = l;
          lit[litCount++] = i;
        }
      }
    }

    function draw() {
      if (!image || !background) return;
      const out = image.data;
      out.set(background);

      const still = reduceMotion;
      const offset = (Math.random() * 65536) | 0;
      const frameDim = still ? 1 : 1 - FLICKER * 0.08 * Math.random();

      for (let j = 0; j < litCount; j++) {
        const i = lit[j];
        let f = frameDim;
        let gl = glyph[i];
        if (!still) {
          const n1 = noise[(i * 7 + offset) & 65535];
          const n2 = noise[(i * 13 + offset * 3) & 65535];
          if (n2 < FLICKER * 0.04) continue; // drops out for a frame
          if (n2 > 1 - FLICKER * 0.1) gl = 1 - gl; // 0 becomes 1 and back
          f *= 1 - FLICKER * 0.5 * n1;
        }
        const r = red[i] * f;
        const g = green[i] * f;
        const b = blue[i] * f;
        const bitmap = GLYPHS[gl];
        const cx = (i % cols) * CELL;
        const cy = ((i / cols) | 0) * CELL;
        for (let gy = 0; gy < CELL; gy++) {
          const y = cy + gy;
          if (y >= h) break;
          const row = y * w;
          for (let gx = 0; gx < CELL; gx++) {
            if (!bitmap[gy * CELL + gx]) continue;
            const x = cx + gx;
            if (x >= w) break;
            const p = (row + x) * 4;
            // Colour split: red lands a pixel right, blue a pixel left
            const pr = x + chroma < w ? p + chroma * 4 : p;
            const pb = x - chroma >= 0 ? p - chroma * 4 : p;
            if (r > out[pr]) out[pr] = r;
            if (g > out[p + 1]) out[p + 1] = g;
            if (b > out[pb + 2]) out[pb + 2] = b;
          }
        }
      }
      ctx!.putImageData(image, 0, 0);

      // Glitch: now and then a few bands slip sideways
      if (!still && Math.random() < GLITCH * 0.35) {
        const bands = 1 + ((Math.random() * 3) | 0);
        for (let k = 0; k < bands; k++) {
          const y = Math.random() * h;
          const bh = 2 + Math.random() * 18;
          const dx = (Math.random() - 0.5) * 60 * GLITCH * 2;
          ctx!.drawImage(canvas!, 0, y, w, bh, dx, y, w, bh);
        }
      }

      // Bloom: a small blurry copy added back on top
      if (bloomCtx) {
        bloomCtx.imageSmoothingEnabled = true;
        bloomCtx.drawImage(canvas!, 0, 0, bloom.width, bloom.height);
        ctx!.save();
        ctx!.globalCompositeOperation = "lighter";
        ctx!.globalAlpha = BLOOM * 0.45;
        ctx!.imageSmoothingEnabled = true;
        ctx!.drawImage(bloom, 0, 0, w, h);
        ctx!.restore();
      }

      ctx!.save();
      if (scanPattern) {
        ctx!.globalAlpha = SCANLINES * 0.6;
        ctx!.fillStyle = scanPattern;
        ctx!.fillRect(0, 0, w, h);
      }
      const tile = grainTiles[(Math.random() * grainTiles.length) | 0];
      const grain = tile && ctx!.createPattern(tile, "repeat");
      if (grain) {
        ctx!.globalCompositeOperation = "overlay";
        ctx!.globalAlpha = GRAIN * 0.7;
        ctx!.fillStyle = grain;
        ctx!.fillRect(0, 0, w, h);
      }
      if (vignette) {
        ctx!.globalCompositeOperation = "source-over";
        ctx!.globalAlpha = 1;
        ctx!.fillStyle = vignette;
        ctx!.fillRect(0, 0, w, h);
      }
      ctx!.restore();
    }

    // Animation, paused off screen and in background tabs
    let raf = 0;
    let running = false;
    let onScreen = true;
    let last = 0;
    function frame(t: number) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (t - last < 1000 / FPS) return;
      last = t;
      draw();
    }
    function update() {
      const shouldRun = !reduceMotion && !document.hidden && onScreen;
      if (shouldRun === running) return;
      running = shouldRun;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            update();
          })
        : null;
    io?.observe(canvas);
    document.addEventListener("visibilitychange", update);

    photo.onload = () => {
      photoReady = true;
      resize();
    };
    if (photo.complete && photo.naturalWidth) {
      photoReady = true;
    }
    resize();
    update();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", update);
      photo.onload = null;
    };
  }, [src, fitRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        imageRendering: "pixelated",
        background: `rgb(${BG},${BG},${BG})`,
      }}
    />
  );
}

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// A black layer in overlay mode, at TINT_OPACITY: darks go darker, lights stay
export function overlayBlack(c: number) {
  const o = c < 0.5 ? 0 : 2 * c - 1;
  return c + (o - c) * TINT_OPACITY;
}

// A few tiles of grey noise, one picked at random each frame
export function makeGrainTiles() {
  const tiles: HTMLCanvasElement[] = [];
  for (let t = 0; t < 4; t++) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const cx = c.getContext("2d");
    if (!cx) continue;
    const img = cx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    tiles.push(c);
  }
  return tiles;
}

// Every other pixel row dark
export function makeScanPattern(ctx: CanvasRenderingContext2D) {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 2;
  const cx = c.getContext("2d");
  if (!cx) return null;
  cx.fillStyle = "#000";
  cx.fillRect(0, 1, 1, 1);
  return ctx.createPattern(c, "repeat");
}
