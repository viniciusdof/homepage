import { Z_LAYERS } from "./stacking";

type FrameFn = () => void;
type Mode = "message" | "lissart";

const MUSIC_STOP_GRACE_MS = 2000;

const FONT = '"Arimo", sans-serif';

const PALETTES: [number, number][] = [
  [51, 100],
  [210, 50],
  [0, 0],
];

const MESSAGES = [
  "Progress is an illusion.",
  "Be back soon.",
  "Modern UX is a nightmare.",
  "Peaked in 1998.",
  "The eyes are watching.",
  "Don't make them cry.",
  "Too cool for Spotify.",
  "Scream into the void.",
  "Online: probably just you.",
  "Year 2000 compliant.",
  "Move the mouse.\nOr don't.",
  "Multithreaded nap\nin progress.",
  "Your Pentium\ndeserves a rest.",
  "It's not dead.\nIt's just sleeping.",
  "The Media Kit\nis dreaming.",
  "The site you seek\ncannot be located, but\nendless others exist.",
  "Errors have occurred.\nWe won't tell you where or why.\nLazy programmers.",
  "Stay the patient course.\nOf little worth is your ire.\nThe server is down.",
];

function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createMessage(ctx: CanvasRenderingContext2D, w: number, h: number): FrameFn {
  const INTERVAL_MS = 1400;
  const [hue, sat] = PALETTES[Math.floor(Math.random() * PALETTES.length)];
  let queue: string[] = [];
  let last = 0;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.textBaseline = "top";

  return () => {
    const now = performance.now();
    if (now - last < INTERVAL_MS) {
      return;
    }
    last = now;

    if (queue.length === 0) {
      queue = shuffled(MESSAGES);
    }
    const lines = (queue.pop() as string).split("\n");

    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.fillRect(0, 0, w, h);

    const weight = Math.random() < 0.3 ? "bold " : "";
    let size = 14 + Math.random() ** 2 * Math.min(w, h) * 0.1;
    ctx.font = `${weight}${size}px ${FONT}`;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest > w * 0.9) {
      size *= (w * 0.9) / widest;
      ctx.font = `${weight}${size}px ${FONT}`;
    }
    const lineH = size * 1.2;
    const blockW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const x = Math.random() * Math.max(0, w - blockW);
    const y = Math.random() * Math.max(0, h - lineH * lines.length);

    const light = 45 + Math.random() * 40;
    ctx.fillStyle = `hsl(${hue}, ${sat * (0.6 + Math.random() * 0.4)}%, ${light}%)`;
    lines.forEach((line, i) => {
      ctx.fillText(line, x, y + i * lineH);
    });
  };
}

function createLissart(ctx: CanvasRenderingContext2D, w: number, h: number): FrameFn {
  const STRINGS = 160;
  const MORPH_S = 1.2;
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.38;
  const bpm = 116 + Math.random() * 12;
  const t0 = performance.now();

  type Figure = { a: number; b: number; c: number; d: number; hue: number };
  const randomFigure = (): Figure => {
    const n = () => 1 + Math.floor(Math.random() * 5);
    const [hue] = PALETTES[Math.floor(Math.random() * 2)];
    return { a: n(), b: n(), c: n(), d: n(), hue };
  };

  let current = randomFigure();
  let previous: Figure | null = null;
  let morphStart = 0;
  let lastBeat = -1;

  const point = (f: Figure, s: number, t: number, scale: number, curve: 0 | 1) => {
    const drift = t * 0.15;
    const x =
      curve === 0 ? Math.sin(f.a * s + drift) : Math.sin(f.c * s + Math.PI / 2 - drift * 0.7);
    const y = curve === 0 ? Math.sin(f.b * s) : Math.sin(f.d * s + drift * 0.5);
    return [cx + x * radius * scale, cy + y * radius * scale] as const;
  };

  function drawFigure(f: Figure, t: number, scale: number, alpha: number, kick: number) {
    ctx.lineWidth = 1 + kick * 0.6;
    for (let i = 0; i < STRINGS; i++) {
      const s = (i / STRINGS) * Math.PI * 2;
      const [x1, y1] = point(f, s, t, scale, 0);
      const [x2, y2] = point(f, s, t, scale, 1);
      const light = 45 + 25 * Math.sin(s * 2 + t);
      ctx.strokeStyle = `hsla(${f.hue}, ${f.hue === 51 ? 100 : 55}%, ${light}%, ${alpha * (0.45 + kick * 0.4)})`;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  function drawEyes(targetX: number, targetY: number) {
    const rx = 14;
    const ry = 20;
    const baseX = w - 64;
    const baseY = h - 44;
    for (const ex of [baseX - rx - 2, baseX + rx + 2]) {
      ctx.beginPath();
      ctx.ellipse(ex, baseY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#7c7c7c";
      ctx.stroke();

      const angle = Math.atan2(targetY - baseY, targetX - ex);
      ctx.beginPath();
      ctx.arc(
        ex + Math.cos(angle) * rx * 0.5,
        baseY + Math.sin(angle) * ry * 0.5,
        5,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "#000";
      ctx.fill();
    }
  }

  return () => {
    const t = (performance.now() - t0) / 1000;
    const beatPos = (t * bpm) / 60;
    const beat = Math.floor(beatPos);
    const kick = Math.exp(-(beatPos - beat) * 5);

    if (beat !== lastBeat) {
      lastBeat = beat;
      if (beat > 0 && beat % 8 === 0) {
        previous = current;
        current = randomFigure();
        morphStart = t;
      }
    }

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);

    const scale = 1 + kick * 0.05;
    const morph = Math.min(1, (t - morphStart) / MORPH_S);
    if (previous && morph < 1) {
      drawFigure(previous, t, scale, 1 - morph, kick);
    }
    drawFigure(current, t, scale, previous ? morph : 1, kick);

    const [penX, penY] = point(current, t * 0.8, t, scale, 0);
    ctx.beginPath();
    ctx.arc(penX, penY, 3 + kick * 2, 0, Math.PI * 2);
    ctx.fillStyle = "#fed300";
    ctx.fill();

    drawEyes(penX, penY);
  };
}

export function initScreenSaver(timeout = 60_000) {
  if ((window as any).__screenSaverInitialized) {
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  (window as any).__screenSaverInitialized = true;

  let timer: ReturnType<typeof setTimeout> | null = null;
  let active = false;
  let animFrame: number | null = null;
  let musicPlaying = false;
  let mode: Mode | null = null;
  let musicStopTimer: ReturnType<typeof setTimeout> | null = null;

  const overlay = document.createElement("div");
  overlay.style.cssText = `position:fixed;inset:0;background:#000;z-index:${Z_LAYERS.PANIC_AND_SCREENSAVER};display:none;cursor:none;`;

  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;";
  overlay.appendChild(canvas);
  document.body.appendChild(overlay);

  function run(ctx: CanvasRenderingContext2D, next: Mode) {
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame);
    }
    mode = next;

    const w = canvas.width;
    const h = canvas.height;
    const frame = next === "lissart" ? createLissart(ctx, w, h) : createMessage(ctx, w, h);

    const loop = () => {
      frame();
      animFrame = requestAnimationFrame(loop);
    };
    loop();
  }

  function start() {
    if (active) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    active = true;
    overlay.style.display = "block";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    run(ctx, musicPlaying ? "lissart" : "message");
  }

  function stop() {
    if (!active) {
      return;
    }
    active = false;
    mode = null;
    overlay.style.display = "none";
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
    reset();
  }

  document.addEventListener("music-state", (e) => {
    musicPlaying = (e as CustomEvent).detail?.playing ?? false;
    if (musicStopTimer) {
      clearTimeout(musicStopTimer);
      musicStopTimer = null;
    }
    const ctx = canvas.getContext("2d");
    if (!active || !ctx) {
      return;
    }

    if (musicPlaying && mode !== "lissart") {
      run(ctx, "lissart");
    } else if (!musicPlaying && mode === "lissart") {
      musicStopTimer = setTimeout(() => {
        musicStopTimer = null;
        if (active && !musicPlaying) {
          run(ctx, "message");
        }
      }, MUSIC_STOP_GRACE_MS);
    }
  });

  function reset() {
    if (timer) {
      clearTimeout(timer);
    }
    if (!active) {
      timer = setTimeout(start, timeout);
    }
  }

  document.addEventListener("mousemove", reset, { passive: true });
  document.addEventListener("input", reset, { passive: true });

  document.addEventListener(
    "mousedown",
    (e) => {
      if (active) {
        e.preventDefault();
        e.stopPropagation();
        stop();
      } else {
        reset();
      }
    },
    true,
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (active) {
        e.preventDefault();
        e.stopPropagation();
        stop();
      } else {
        reset();
      }
    },
    true,
  );

  document.addEventListener(
    "touchstart",
    () => {
      if (active) {
        stop();
      } else {
        reset();
      }
    },
    { passive: true },
  );

  reset();
}
