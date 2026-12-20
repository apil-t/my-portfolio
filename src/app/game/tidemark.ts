// Tidemark rules. Pure data + functions so the solver check can run them headless.
//
// Map tokens, space separated: a height digit, plus an optional suffix:
//   g = tide gauge, b = benchmark, @ = start. "." is open void (impassable).
// Rules:
//   - You stand at max(ground, water): under water you swim at the surface.
//   - A step may go up or down at most one contour.
//   - A benchmark only records while it is dry (ground >= water).
//   - A gauge only turns while it is dry, one contour per turn, so a gauge
//     at height h can raise the water to h + 1 at most and then drowns.

export type Level = { name: string; note: string; water: number; map: string[] };

export type World = {
  cols: number;
  rows: number;
  ground: (number | null)[][];
  gauge: boolean[][];
  marks: [number, number][];
  start: [number, number];
  water: number;
};

export type State = { x: number; y: number; water: number; got: number };

export const levels: Level[] = [
  {
    name: "Spring tide",
    note: "Stand on the gauge and press E to raise the water. You can step one contour up or down, and the water carries you.",
    water: 0,
    map: [
      "0@ 0  0  0  3  3b",
      "0  1g 0  0  3  3",
    ],
  },
  {
    name: "Ebb",
    note: "A benchmark only records while it is dry. Press Q on a gauge to lower the water.",
    water: 3,
    map: [
      "5@ 4  0  0  0  0",
      "4  0  0  3g 0  0",
      "0  0  0  2  1  0b",
    ],
  },
  {
    name: "Drowned gauge",
    note: "A gauge stops working once the water covers it. Higher gauges reach higher water.",
    water: 0,
    map: [
      "0@ 1g 0  0  0  0",
      "0  0  0  3g 0  5b",
      "0  0  0  0  0  5",
    ],
  },
  {
    name: "Basin",
    note: "Climb in on high water, then drain the basin from the inside.",
    water: 0,
    map: [
      "0@ 1  2  3g 5  5  5  5",
      "0  0  0  0  5  4g 3  5",
      ".  .  .  0  5  1b 2  5",
      ".  .  .  0  5  5  5  5",
    ],
  },
  {
    name: "Two tides",
    note: "Order matters. Each benchmark wants a different tide.",
    water: 0,
    map: [
      "0@ 1  2  3g 0  0  5b",
      "0  0  0  0  0  0  0",
      ".  .  0  0  3  3  3",
      ".  .  0  0  3  1b 2g",
      ".  .  0  0  3  3  3",
    ],
  },
  {
    name: "Spillway",
    note: "Last sheet of the survey. Ride the tide up, one gauge at a time.",
    water: 1,
    map: [
      "1@ 0  0  0  0  .  6b",
      "0  0  2g 1  0  0  0",
      "0  0  0  0b 0  0  .",
      ".  .  0  0  0  4g 3",
      ".  .  0  0  0  .  2b",
    ],
  },
];

export function parse(level: Level): World {
  const cells = level.map.map((row) => row.trim().split(/\s+/));
  const rows = cells.length;
  const cols = Math.max(...cells.map((r) => r.length));
  const ground: (number | null)[][] = [];
  const gauge: boolean[][] = [];
  const marks: [number, number][] = [];
  let start: [number, number] = [0, 0];
  for (let y = 0; y < rows; y++) {
    ground.push([]);
    gauge.push([]);
    for (let x = 0; x < cols; x++) {
      const t = cells[y][x] ?? ".";
      ground[y].push(t === "." ? null : Number(t[0]));
      gauge[y].push(t.includes("g"));
      if (t.includes("b")) marks.push([x, y]);
      if (t.includes("@")) start = [x, y];
    }
  }
  return { cols, rows, ground, gauge, marks, start, water: level.water };
}

export const groundAt = (w: World, x: number, y: number) =>
  x < 0 || y < 0 || x >= w.cols || y >= w.rows ? null : w.ground[y][x];

export const standAt = (w: World, s: State, x: number, y: number) => {
  const g = groundAt(w, x, y);
  return g === null ? null : Math.max(g, s.water);
};

const collect = (w: World, s: State): State => {
  const i = w.marks.findIndex(([x, y]) => x === s.x && y === s.y);
  if (i < 0 || (s.got & (1 << i)) || w.ground[s.y][s.x]! < s.water) return s;
  return { ...s, got: s.got | (1 << i) };
};

export const initial = (w: World): State =>
  collect(w, { x: w.start[0], y: w.start[1], water: w.water, got: 0 });

export const allMarks = (w: World) => (1 << w.marks.length) - 1;

/** Returns the next state, or a reason the move is refused. */
export function move(w: World, s: State, dx: number, dy: number): State | string {
  const to = standAt(w, s, s.x + dx, s.y + dy);
  if (to === null) return "No ground that way.";
  const from = standAt(w, s, s.x, s.y)!;
  if (Math.abs(to - from) > 1) {
    return to > from ? "Too steep to climb." : "Too far to drop.";
  }
  return collect(w, { ...s, x: s.x + dx, y: s.y + dy });
}

/** Turns the gauge under the player by +1 or -1. */
export function turn(w: World, s: State, delta: 1 | -1): State | string {
  if (!w.gauge[s.y][s.x]) return "Stand on a tide gauge to change the water.";
  const g = w.ground[s.y][s.x]!;
  if (g < s.water) return "This gauge is under water.";
  const water = s.water + delta;
  if (water < 0) return "The water is as low as it goes.";
  return collect(w, { ...s, water });
}
