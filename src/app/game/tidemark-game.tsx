"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef, useSyncExternalStore } from "react";
import { allMarks, groundAt, initial, levels, move, parse, turn, type State, type World } from "./tidemark";
import styles from "./game.module.css";

const worlds = levels.map(parse);

type Game = { level: number; history: State[]; message: string };
type Action =
  | { type: "move"; dx: number; dy: number }
  | { type: "turn"; delta: 1 | -1 }
  | { type: "undo" }
  | { type: "load"; level: number };

const load = (level: number): Game => ({
  level,
  history: [initial(worlds[level])],
  message: levels[level].note,
});

function reduce(game: Game, action: Action): Game {
  const world = worlds[game.level];
  const now = game.history[game.history.length - 1];
  if (action.type === "load") return load(action.level);
  if (action.type === "undo") {
    if (game.history.length < 2) return game;
    return { ...game, history: game.history.slice(0, -1), message: "Step undone." };
  }
  if (now.got === allMarks(world)) return game;
  const next = action.type === "move" ? move(world, now, action.dx, action.dy) : turn(world, now, action.delta);
  if (typeof next === "string") return { ...game, message: next };
  let message = game.message;
  if (next.water !== now.water) message = `Water ${next.water > now.water ? "rises" : "falls"} to ${next.water}.`;
  if (next.got !== now.got) {
    const count = next.got.toString(2).replaceAll("0", "").length;
    message =
      next.got === allMarks(world)
        ? "Sheet complete. Every benchmark is recorded."
        : `Benchmark recorded, ${count} of ${world.marks.length}.`;
  }
  return { ...game, history: [...game.history, next], message };
}

// Unlocked sheets persist in localStorage; the custom event keeps this tab in sync.
const UNLOCK_KEY = "tidemark-unlocked";
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  window.addEventListener(UNLOCK_KEY, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(UNLOCK_KEY, fn);
  };
};
const readUnlocked = () => Number(localStorage.getItem(UNLOCK_KEY)) || 0;

const keys: Record<string, Action> = {
  ArrowUp: { type: "move", dx: 0, dy: -1 },
  w: { type: "move", dx: 0, dy: -1 },
  ArrowRight: { type: "move", dx: 1, dy: 0 },
  d: { type: "move", dx: 1, dy: 0 },
  ArrowDown: { type: "move", dx: 0, dy: 1 },
  s: { type: "move", dx: 0, dy: 1 },
  ArrowLeft: { type: "move", dx: -1, dy: 0 },
  a: { type: "move", dx: -1, dy: 0 },
  e: { type: "turn", delta: 1 },
  q: { type: "turn", delta: -1 },
  z: { type: "undo" },
};

export function TidemarkGame() {
  const [game, dispatch] = useReducer(reduce, 0, load);
  const unlocked = useSyncExternalStore(subscribe, readUnlocked, () => 0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = worlds[game.level];
  const now = game.history[game.history.length - 1];
  const won = now.got === allMarks(world);
  const last = game.level === levels.length - 1;
  const onGauge = world.gauge[now.y][now.x];
  const gaugeDry = onGauge && world.ground[now.y][now.x]! >= now.water;
  const scene = useRef({ world, now, level: game.level });
  const kick = useRef(() => {});

  useEffect(() => {
    scene.current = { world, now, level: game.level };
    kick.current();
  }, [world, now, game.level]);

  useEffect(() => {
    if (won && game.level + 1 > readUnlocked()) {
      localStorage.setItem(UNLOCK_KEY, String(game.level + 1));
      window.dispatchEvent(new Event(UNLOCK_KEY));
    }
  }, [won, game.level]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = key === "r" ? { type: "load" as const, level: scene.current.level } : keys[key];
      if (!action) return;
      event.preventDefault();
      dispatch(action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => startRenderer(canvas.current!, scene, kick), []);

  return (
    <div className={styles.layout}>
      <section className={`legend ${styles.sheet}`} aria-labelledby="sheet-title">
        <header className={styles.sheetHead}>
          <p className={styles.eyebrow}>
            Sheet {game.level + 1} of {levels.length}
          </p>
          <h1 id="sheet-title" className={styles.title}>{levels[game.level].name}</h1>
          <dl className={styles.readout}>
            <div>
              <dt>Water</dt>
              <dd>{now.water}</dd>
            </div>
            <div>
              <dt>Benchmarks</dt>
              <dd>
                {now.got.toString(2).replaceAll("0", "").length}/{world.marks.length}
              </dd>
            </div>
          </dl>
        </header>

        <div className={styles.stage}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label={`Isometric map of sheet ${game.level + 1}. Use the arrow keys to walk, E and Q to turn a tide gauge.`}
          />
          {won && (
            <div className={styles.done}>
              {last ? (
                <>
                  <p>Survey complete. Thanks for playing.</p>
                  <Link className="action action-route" href="/">Back to the portfolio</Link>
                </>
              ) : (
                <button className="action action-route" type="button" autoFocus onClick={() => dispatch({ type: "load", level: game.level + 1 })}>
                  Next sheet
                </button>
              )}
            </div>
          )}
        </div>

        <p className={styles.status} aria-live="polite">{game.message}</p>

        <div className={styles.controls}>
          <div className={styles.pad} role="group" aria-label="Walk">
            <button type="button" className={styles.up} aria-label="Walk up-right" onClick={() => dispatch(keys.ArrowUp)}>↗</button>
            <button type="button" className={styles.left} aria-label="Walk up-left" onClick={() => dispatch(keys.ArrowLeft)}>↖</button>
            <button type="button" className={styles.right} aria-label="Walk down-right" onClick={() => dispatch(keys.ArrowRight)}>↘</button>
            <button type="button" className={styles.down} aria-label="Walk down-left" onClick={() => dispatch(keys.ArrowDown)}>↙</button>
          </div>
          <div className={styles.tide} role="group" aria-label="Tide gauge">
            <button type="button" className="action" disabled={!gaugeDry} onClick={() => dispatch(keys.e)}>
              Raise <kbd>E</kbd>
            </button>
            <button type="button" className="action" disabled={!gaugeDry || now.water === 0} onClick={() => dispatch(keys.q)}>
              Lower <kbd>Q</kbd>
            </button>
          </div>
          <div className={styles.tide}>
            <button type="button" className="action" disabled={game.history.length < 2} onClick={() => dispatch(keys.z)}>
              Undo <kbd>Z</kbd>
            </button>
            <button type="button" className="action" onClick={() => dispatch({ type: "load", level: game.level })}>
              Restart <kbd>R</kbd>
            </button>
          </div>
        </div>
      </section>

      <aside className={`legend ${styles.key}`} aria-label="How to play">
        <h2 className={styles.keyTitle}>Field notes</h2>
        <ul className={styles.rules}>
          <li>Record every benchmark <Mark /> on the sheet. They only count while dry.</li>
          <li>You can step one contour up or down. In water you swim at the surface.</li>
          <li>Stand on a tide gauge <Staff /> to raise or lower the water, one contour at a time.</li>
          <li>A gauge stops working once the water covers it.</li>
        </ul>
        <nav className={styles.sheets} aria-label="Sheets">
          {levels.map((level, i) => (
            <button
              key={level.name}
              type="button"
              disabled={i > unlocked}
              aria-current={i === game.level ? "step" : undefined}
              aria-label={`Sheet ${i + 1}: ${level.name}`}
              onClick={() => dispatch({ type: "load", level: i })}
            >
              {i + 1}
            </button>
          ))}
        </nav>
      </aside>
    </div>
  );
}

const Mark = () => (
  <svg className={styles.icon} viewBox="0 0 18 16" aria-hidden="true">
    <path d="M9 0 18 16H0z" />
  </svg>
);

const Staff = () => (
  <svg className={styles.icon} viewBox="0 0 10 18" aria-hidden="true">
    <rect x="2" y="0.5" width="6" height="17" fill="#fff" stroke="currentColor" />
    <path d="M2 4h4M2 8h4M2 12h4" stroke="currentColor" strokeWidth="2" />
  </svg>
);

// ---------------------------------------------------------------- renderer

const TW = 64;
const TH = 32;
const ZH = 15;
const BASE = -0.8;
const INK = "#1b201c";
const CONTOUR = "rgb(156 106 60 / 0.55)";
const ROUTE = "#c13a28";
const TINTS = ["#d3dec9", "#c3d4b8", "#d3d3aa", "#dcc89c", "#d5b48b", "#c79f7a", "#b98c6b", "#a87a5c"];

const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${((n >> 16) & 255) * f} ${((n >> 8) & 255) * f} ${(n & 255) * f})`;
};

type Display = { x: number; y: number; z: number; water: number; cell: number; level: number };

function startRenderer(
  canvas: HTMLCanvasElement,
  scene: { current: { world: World; now: State; level: number } },
  kick: { current: () => void },
) {
  const ctx = canvas.getContext("2d")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let d: Display | null = null;
  let frame = 0;
  let last = 0;

  const tick = (time: number) => {
    frame = 0;
    const { world, now, level } = scene.current;
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60;
    last = time;
    const standing = (water: number) => Math.max(groundAt(world, now.x, now.y)!, water);
    const snap = !d || d.level !== level || reduce.matches;
    if (snap) {
      d = { x: now.x, y: now.y, z: standing(now.water), water: now.water, cell: 0, level };
    } else if (d) {
      const k = 1 - Math.exp(-dt * 16);
      const kw = 1 - Math.exp(-dt * 5);
      d.x += (now.x - d.x) * k;
      d.y += (now.y - d.y) * k;
      d.water += (now.water - d.water) * kw;
      d.z += (standing(d.water) - d.z) * k;
    }
    const disp = d!;
    // Draw the player after whichever of its from/to cells comes later in painter order.
    const cell = (x: number, y: number) => y * world.cols + x;
    disp.cell = Math.max(cell(Math.floor(disp.x + 0.5), Math.floor(disp.y + 0.5)), cell(now.x, now.y));
    if (Math.abs(disp.x - now.x) < 0.3 && Math.abs(disp.y - now.y) < 0.3) disp.cell = cell(now.x, now.y);
    draw(ctx, canvas, world, now, disp);
    const settled =
      Math.abs(disp.x - now.x) + Math.abs(disp.y - now.y) + Math.abs(disp.water - now.water) +
        Math.abs(disp.z - standing(disp.water)) < 0.002;
    if (settled) {
      disp.x = now.x;
      disp.y = now.y;
      disp.water = now.water;
      last = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
  };

  const request = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  kick.current = request;
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    request();
  });
  resize.observe(canvas);
  request();
  return () => {
    resize.disconnect();
    cancelAnimationFrame(frame);
    kick.current = () => {};
  };
}

function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, w: World, now: State, d: Display) {
  const maxGround = Math.max(...w.ground.flat().map((g) => g ?? 0));
  const top = (maxGround + 3.2) * ZH;
  const bw = ((w.cols + w.rows) * TW) / 2;
  const bh = top + ((w.cols + w.rows) * TH) / 2 - BASE * ZH;
  const s = Math.min(canvas.width / bw, canvas.height / bh) * 0.96;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(s, 0, 0, s, (canvas.width - bw * s) / 2 + (s * w.rows * TW) / 2, (canvas.height - bh * s) / 2 + s * top);
  ctx.lineJoin = "round";
  ctx.lineWidth = 1;

  const P = (gx: number, gy: number, z: number): [number, number] => [((gx - gy) * TW) / 2, ((gx + gy) * TH) / 2 - z * ZH];
  const poly = (pts: [number, number][], fill: string, stroke?: string) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };
  const line = (a: [number, number], b: [number, number], stroke: string) => {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  const leftFace = (x: number, y: number, z0: number, z1: number): [number, number][] => [
    P(x, y + 1, z1), P(x + 1, y + 1, z1), P(x + 1, y + 1, z0), P(x, y + 1, z0),
  ];
  const rightFace = (x: number, y: number, z0: number, z1: number): [number, number][] => [
    P(x + 1, y, z1), P(x + 1, y + 1, z1), P(x + 1, y + 1, z0), P(x + 1, y, z0),
  ];
  const topFace = (x: number, y: number, z: number): [number, number][] => [
    P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z),
  ];
  const open = (x: number, y: number) => groundAt(w, x, y) === null;

  for (let y = 0; y < w.rows; y++) {
    for (let x = 0; x < w.cols; x++) {
      const g = w.ground[y][x];
      if (g === null) continue;
      const tint = TINTS[Math.min(g, TINTS.length - 1)];

      poly(leftFace(x, y, BASE, g), shade(tint, 0.86));
      poly(rightFace(x, y, BASE, g), shade(tint, 0.74));
      for (let z = 0; z < g; z++) {
        line(P(x, y + 1, z), P(x + 1, y + 1, z), CONTOUR);
        line(P(x + 1, y, z), P(x + 1, y + 1, z), CONTOUR);
      }
      poly(topFace(x, y, g), tint, CONTOUR);

      const [cx, cy] = P(x + 0.5, y + 0.5, g);
      const mark = w.marks.findIndex(([mx, my]) => mx === x && my === y);
      if (mark >= 0) {
        const got = (now.got & (1 << mark)) !== 0;
        poly([[cx, cy - 15], [cx + 8.5, cy], [cx - 8.5, cy]], got ? ROUTE : INK);
        if (got) {
          ctx.beginPath();
          ctx.ellipse(cx, cy, 14, 7, 0, 0, Math.PI * 2);
          ctx.strokeStyle = ROUTE;
          ctx.stroke();
        }
      }
      if (w.gauge[y][x]) {
        // Staff sits toward the back corner so a surveyor on the tile stands in front of it.
        const [cx, cy] = P(x + 0.22, y + 0.22, g);
        ctx.fillStyle = "#fff";
        ctx.fillRect(cx - 3.5, cy - 30, 7, 30);
        ctx.fillStyle = INK;
        for (let t = 0; t < 5; t++) ctx.fillRect(cx - 3.5, cy - 27 + t * 6, 4.5, 2.5);
        ctx.strokeStyle = INK;
        ctx.strokeRect(cx - 3.5, cy - 30, 7, 30);
        ctx.fillStyle = ROUTE;
        ctx.fillRect(cx - 3.5, cy - 34, 7, 4);
      }

      if (d.water > g + 0.01) {
        if (open(x, y + 1)) poly(leftFace(x, y, g, d.water), "rgb(42 98 144 / 0.26)");
        if (open(x + 1, y)) poly(rightFace(x, y, g, d.water), "rgb(42 98 144 / 0.34)");
        poly(topFace(x, y, d.water), "rgb(72 132 178 / 0.34)", "rgb(255 255 255 / 0.35)");
      }

      if (d.cell === y * w.cols + x) drawSurveyor(ctx, P(d.x + 0.5, d.y + 0.5, d.z), d.water > groundAt(w, now.x, now.y)! + 0.05);
    }
  }
}

function drawSurveyor(ctx: CanvasRenderingContext2D, [cx, surface]: [number, number], swimming: boolean) {
  let cy = surface;
  ctx.save();
  if (swimming) {
    ctx.beginPath();
    ctx.rect(cx - 30, cy - 80, 60, 80);
    ctx.clip();
    cy += 9;
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgb(27 32 28 / 0.22)";
    ctx.fill();
  }
  // Ranging pole: red and white bands.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fff" : ROUTE;
    ctx.fillRect(cx + 7, cy - 6 - (i + 1) * 6, 2.5, 6);
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(cx - 5, cy - 21, 10, 18, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - 26, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (swimming) {
    ctx.beginPath();
    ctx.ellipse(cx, surface, 13, 6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgb(255 255 255 / 0.85)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
