"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  BG,
  BLOOM,
  CELL,
  CHROMATIC_PX,
  CONTRAST,
  EDGE,
  FLICKER,
  FPS,
  GLITCH,
  GLYPHS,
  GRAIN,
  GRAYSCALE,
  MAX_PIXELS,
  SCANLINES,
  VIGNETTE,
  clamp01,
  makeGrainTiles,
  makeScanPattern,
  overlayBlack,
} from "@/components/AsciiBackground";

// The coming soon screen, drawn in the same flickering binary as the launch hero
// (AsciiBackground): "COMING SOON" typed out in 0s and 1s with a blinking cursor,
// and a narrow band that drifts slowly up and down the screen. Only inside the band
// do the models show, so visitors get a glimpse of them and nothing more.
//
// It fills its nearest positioned parent. The lettering and the models are fitted
// into `fitRef`. It stops while the tab is hidden or it is scrolled out of view,
// waits for the preloader before typing, and holds one still frame (lettering in
// full, band across the heads) for people who prefer reduced motion.

const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const TYPE_MS = 85; // per letter
const TYPE_DELAY = 350; // before the first letter
const BLINK_MS = 530;
const SWEEP_MS = 11000; // the band goes down and back up in this time
const BAND = 0.11; // half the band's height, as a share of the fitted area's height
const GLIMPSE_GAIN = 1.35; // the models brighter inside the band than in the hero, so they read
const DUST = 0.2; // share of cells in the band that show faint noise where there is no model

export default function AsciiTeaser({
  src,
  text,
  fitRef,
}: {
  src: string;
  text: string;
  fitRef: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const noise = new Float32Array(65536);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random();

    const photo = new Image();
    photo.decoding = "async";
    photo.src = src;

    // Sized on resize
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let chroma = CHROMATIC_PX;
    let image: ImageData | null = null;
    let background: Uint8ClampedArray | null = null;
    let vignette: CanvasGradient | null = null;
    let glyph = new Uint8Array(0);

    // The models: brightness per cell, and where each row's lit cells start in `photoCells`
    let photoLum = new Float32Array(0);
    let photoCells = new Uint32Array(0);
    let rowStart = new Uint32Array(0);
    let dust = new Float32Array(0);
    // The band's path, in rows
    let bandTop = 0;
    let bandBottom = 0;
    let bandHalf = 1;

    // The lettering: lit cells, each with the letter it belongs to, so it can be typed out
    let textCells = new Uint32Array(0);
    let textLum = new Float32Array(0);
    let textChar = new Uint16Array(0);
    let isText = new Uint8Array(0);
    // Where the cursor stands after each letter (and before the first), in cells
    let cursorAt: { x: number; base: number }[] = [];
    let cursorW = 1;
    let cursorH = 1;
    let letters = 0;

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

      const n = cols * rows;
      glyph = new Uint8Array(n);
      dust = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        glyph[i] = Math.random() < 0.5 ? 0 : 1;
        if (Math.random() < DUST) dust[i] = 0.05 + Math.random() * 0.07;
      }

      // The fitted area, in cells
      const fit = fitRef.current?.getBoundingClientRect() ?? rect;
      const area = {
        x: ((fit.left - rect.left) * scale) / CELL,
        y: ((fit.top - rect.top) * scale) / CELL,
        w: (fit.width * scale) / CELL,
        h: (fit.height * scale) / CELL,
      };
      layoutText(area, fit.width < 720);
      samplePhoto(area, fit.width < 640);

      if (!running) draw(performance.now());
    }

    // Draws the lettering at one pixel per cell and keeps the cells it covers
    function layoutText(area: { x: number; y: number; w: number; h: number }, narrow: boolean) {
      const n = cols * rows;
      isText = new Uint8Array(n);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;

      const lines = narrow ? text.split(" ") : [text];
      sctx.font = `700 100px ${FONT}`;
      const widest = Math.max(...lines.map((l) => sctx.measureText(l).width)) / 100;
      // Font size in cells: as wide as the area allows (room left for the cursor),
      // and no more than about a third of its height. Smaller on phones, where it
      // takes two lines.
      const across = narrow ? 0.6 : 0.86;
      const tall = narrow ? 0.24 : 0.34;
      const size = Math.min((area.w * across) / (widest + 0.6), (area.h * tall) / (lines.length * 0.95));
      const cap = size * 0.72;
      const gap = size * 0.98;
      const blockH = cap + (lines.length - 1) * gap;
      const top = area.y + (area.h - blockH) / 2 - area.h * 0.03;

      sctx.font = `700 ${size}px ${FONT}`;
      sctx.fillStyle = "#fff";
      sctx.textBaseline = "alphabetic";
      cursorW = size * 0.5;
      cursorH = Math.max(1.5, size * 0.1);
      const space = size * 0.1;

      // Every letter's right edge, and which line it is on
      const edges: { line: number; right: number }[] = [];
      const lineX: number[] = [];
      const baselines: number[] = [];
      cursorAt = [];
      lines.forEach((line, l) => {
        const lw = sctx.measureText(line).width;
        // Each line centred on its own; the cursor hangs off the end
        const x = area.x + (area.w - lw) / 2;
        const base = top + cap + l * gap;
        lineX.push(x);
        baselines.push(base);
        sctx.fillText(line, x, base);
        if (l === 0) cursorAt.push({ x: x + space, base });
        for (let j = 0; j < line.length; j++) {
          const right = x + sctx.measureText(line.slice(0, j + 1)).width;
          edges.push({ line: l, right });
          cursorAt.push({ x: right + space, base });
        }
      });
      letters = edges.length;

      const data = sctx.getImageData(0, 0, cols, rows).data;
      const cells: number[] = [];
      const lum: number[] = [];
      const chars: number[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const a = data[i * 4 + 3] / 255;
          if (a < 0.3) continue;
          // The nearest line, then the first letter whose right edge is past this cell
          let line = 0;
          for (let l = 1; l < baselines.length; l++) {
            if (Math.abs(y - (baselines[l] - cap / 2)) < Math.abs(y - (baselines[line] - cap / 2))) line = l;
          }
          let c = edges.findIndex((e) => e.line === line && x < e.right);
          if (c < 0) c = edges.length - 1;
          cells.push(i);
          lum.push(0.55 + 0.4 * a);
          chars.push(c);
          isText[i] = 1;
        }
      }
      textCells = Uint32Array.from(cells);
      textLum = Float32Array.from(lum);
      textChar = Uint16Array.from(chars);
    }

    // The models, worked out once per cell the way the launch hero does it: sized
    // to the area's height, centred, the bottom of the photo faded out
    function samplePhoto(area: { x: number; y: number; w: number; h: number }, phone: boolean) {
      const n = cols * rows;
      photoLum = new Float32Array(n);
      rowStart = new Uint32Array(rows + 1);
      photoCells = new Uint32Array(0);
      bandHalf = Math.max(8, area.h * BAND);
      bandTop = area.y + bandHalf * 0.6;
      bandBottom = area.y + area.h - bandHalf * 0.6;
      if (!photo.complete || !photo.naturalWidth) return;

      const aspect = photo.naturalWidth / photo.naturalHeight;
      let ph = area.h * 0.98;
      let pw = ph * aspect;
      const maxWidth = phone ? 1.12 : 1.6;
      if (pw > area.w * maxWidth) {
        pw = area.w * maxWidth;
        ph = pw / aspect;
      }
      const px = area.x + (area.w - pw) / 2;
      const py = phone ? area.y + (area.h - ph) / 2 : area.y + area.h - ph * 0.94;

      // The band only travels where there is something to see
      bandTop = Math.max(bandTop, py + ph * 0.04);
      bandBottom = Math.min(bandBottom, py + ph * 0.8);
      if (bandBottom < bandTop) bandBottom = bandTop;

      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(photo, px, py, pw, ph);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const base = new Float32Array(n);
      const alpha = new Float32Array(n);
      const photoBottom = py + ph;
      const fadeRows = ph * 0.25;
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
        r = overlayBlack(clamp01(r + (grey - r) * GRAYSCALE));
        g = overlayBlack(clamp01(g + (grey - g) * GRAYSCALE));
        b = overlayBlack(clamp01(b + (grey - b) * GRAYSCALE));
        base[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a;
      }

      const lit: number[] = [];
      for (let y = 0; y < rows; y++) {
        rowStart[y] = lit.length;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const a = alpha[i];
          if (a < 0.08) continue;
          const at = (dx: number, dy: number) => {
            const xx = Math.min(cols - 1, Math.max(0, x + dx));
            const yy = Math.min(rows - 1, Math.max(0, y + dy));
            return base[yy * cols + xx] + alpha[yy * cols + xx] * 0.25;
          };
          const gx = at(1, -1) + 2 * at(1, 0) + at(1, 1) - at(-1, -1) - 2 * at(-1, 0) - at(-1, 1);
          const gy = at(-1, 1) + 2 * at(0, 1) + at(1, 1) - at(-1, -1) - 2 * at(0, -1) - at(1, -1);
          const edge = Math.min(1, Math.hypot(gx, gy) * 0.5);
          const l = clamp01(Math.max(base[i] + edge * EDGE, 0.14 * a));
          if (l < 0.05) continue;
          photoLum[i] = l;
          lit.push(i);
        }
      }
      rowStart[rows] = lit.length;
      photoCells = Uint32Array.from(lit);
    }

    // Typing and the band's sweep run from when the preloader has gone
    let start = performance.now();

    function draw(now: number) {
      if (!image || !background) return;
      const out = image.data;
      out.set(background);

      const still = reduceMotion;
      const t = now - start;
      const offset = (Math.random() * 65536) | 0;
      const frameDim = still ? 1 : 1 - FLICKER * 0.08 * Math.random();

      // Stamps a 0 or 1 into cell i at brightness l (0 to 1)
      const stamp = (i: number, l: number) => {
        let f = frameDim * l * 255;
        let gl = glyph[i];
        if (!still) {
          const n1 = noise[(i * 7 + offset) & 65535];
          const n2 = noise[(i * 13 + offset * 3) & 65535];
          if (n2 < FLICKER * 0.04) return; // drops out for a frame
          if (n2 > 1 - FLICKER * 0.1) gl = 1 - gl; // 0 becomes 1 and back
          f *= 1 - FLICKER * 0.5 * n1;
        }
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
            const pr = x + chroma < w ? p + chroma * 4 : p;
            const pb = x - chroma >= 0 ? p - chroma * 4 : p;
            if (f > out[pr]) out[pr] = f;
            if (f > out[p + 1]) out[p + 1] = f;
            if (f > out[pb + 2]) out[pb + 2] = f;
          }
        }
      };

      // The band: down from the top and back up, easing at both ends
      const sweep = still ? 0.08 : 0.5 - 0.5 * Math.cos((2 * Math.PI * Math.max(0, t)) / SWEEP_MS);
      const centre = bandTop + (bandBottom - bandTop) * sweep;
      const firstRow = Math.max(0, Math.floor(centre - bandHalf));
      const lastRow = Math.min(rows - 1, Math.ceil(centre + bandHalf));
      for (let y = firstRow; y <= lastRow; y++) {
        const d = 1 - Math.abs(y - centre) / bandHalf;
        if (d <= 0) continue;
        const m = d * d * (3 - 2 * d); // soft edges
        // Faint noise across the whole width, so the band reads where there is no model
        for (let i = y * cols, end = i + cols; i < end; i++) {
          if (!isText[i] && dust[i] && !photoLum[i]) stamp(i, dust[i] * m);
        }
        for (let k = rowStart[y]; k < rowStart[y + 1]; k++) {
          const i = photoCells[k];
          if (!isText[i]) stamp(i, Math.min(1, photoLum[i] * GLIMPSE_GAIN) * m);
        }
      }

      // The lettering, typed out letter by letter
      const typed = still ? letters : Math.min(letters, Math.max(0, Math.floor((t - TYPE_DELAY) / TYPE_MS) + 1));
      for (let k = 0; k < textCells.length; k++) {
        if (textChar[k] < typed) stamp(textCells[k], textLum[k]);
      }

      // The cursor: steady while typing, blinking once done
      const typing = typed < letters;
      if (cursorAt.length && (still || typing || Math.floor(t / BLINK_MS) % 2 === 0)) {
        const at = cursorAt[typed];
        const x0 = Math.round(at.x);
        const y0 = Math.round(at.base - cursorH);
        for (let y = y0; y < y0 + cursorH; y++) {
          if (y < 0 || y >= rows) continue;
          for (let x = x0; x < x0 + cursorW; x++) {
            if (x >= 0 && x < cols) stamp(y * cols + x, 0.95);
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
    function frame(now: number) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      // Hold the start while the preloader still covers the page
      if (root.classList.contains("pl-on")) start = now;
      if (now - last < 1000 / FPS) return;
      last = now;
      draw(now);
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

    photo.onload = resize;
    // The lettering is measured in the page's font, so measure again once it has loaded
    let alive = true;
    document.fonts?.ready.then(() => alive && resize());
    resize();
    update();

    return () => {
      alive = false;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", update);
      photo.onload = null;
    };
  }, [src, text, fitRef]);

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
