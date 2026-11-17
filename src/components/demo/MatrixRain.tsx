"use client";

import { useEffect, useRef } from "react";

// Hex digits and git-graph strokes: the characters a commit history is made of.
const GLYPHS = "0123456789abcdef*|/\\<>+=";
const FONT_SIZE = 14;
const COL_GAP = 23; // px between column centres: wide, so it never crowds
const ACTIVE_SHARE = 0.48; // share of columns carrying a stream at any time
const TRAIL = 14; // characters in a stream's fading tail
const FPS = 30;

interface Stream {
  x: number;
  y: number; // head position, in rows
  speed: number; // rows per frame
  chars: string[];
  active: boolean;
  wait: number; // frames before an idle column starts again
}

const pick = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/** Subtle matrix rain for a backdrop. Sparse, slow, paused off-screen, still under reduced motion. */
export default function MatrixRain({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const readVar = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
    let accent = readVar("--color-accent", "green");
    const font = readVar("--font-code", "monospace");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let streams: Stream[] = [];
    let rows = 0;
    let raf = 0;
    let last = 0;
    let onScreen = true;

    const newStream = (x: number, startAnywhere: boolean): Stream => ({
      x,
      y: startAnywhere ? Math.random() * rows : -Math.random() * rows * 0.5,
      speed: 0.12 + Math.random() * 0.22,
      chars: Array.from({ length: Math.max(rows, 1) + TRAIL }, pick),
      active: Math.random() < ACTIVE_SHARE,
      wait: Math.floor(Math.random() * 120),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rows = Math.ceil(height / FONT_SIZE);
      const cols = Math.floor(width / COL_GAP);
      const offset = (width - (cols - 1) * COL_GAP) / 2;
      streams = Array.from({ length: cols }, (_, i) => newStream(offset + i * COL_GAP, true));
      draw();
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px ${font}`;
      ctx.textAlign = "center";
      ctx.fillStyle = accent;
      for (const s of streams) {
        if (!s.active) continue;
        const head = Math.floor(s.y);
        for (let k = 0; k < TRAIL; k++) {
          const row = head - k;
          if (row < 0 || row > rows) continue;
          // The head is brightest; the tail fades out behind it.
          ctx.globalAlpha = k === 0 ? 0.9 : 0.55 * (1 - k / TRAIL);
          ctx.fillText(s.chars[row % s.chars.length], s.x, row * FONT_SIZE + FONT_SIZE);
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        if (!s.active) {
          if (--s.wait <= 0) streams[i] = { ...newStream(s.x, false), active: Math.random() < ACTIVE_SHARE * 1.4 };
          continue;
        }
        s.y += s.speed;
        // Now and then a character in the stream flickers to another.
        if (Math.random() < 0.04) s.chars[Math.floor(Math.random() * s.chars.length)] = pick();
        if (s.y - TRAIL > rows) streams[i] = { ...newStream(s.x, false), active: false, wait: 20 + Math.floor(Math.random() * 160) };
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.hidden) return;
      if (now - last < 1000 / FPS) return;
      last = now;
      step();
      draw();
    };

    resize();
    // Follow the theme: re-read the green when light or dark mode switches.
    const mo = new MutationObserver(() => {
      accent = readVar("--color-accent", "green");
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
    });
    io.observe(canvas);
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={`matrix-rain ${className}`} aria-hidden="true" />;
}
