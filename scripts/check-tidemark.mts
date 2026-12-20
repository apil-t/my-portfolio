// Proves every Tidemark level is solvable and actually needs the gauges.
// Run: node scripts/check-tidemark.ts
import assert from "node:assert/strict";
import { allMarks, initial, levels, move, parse, turn, type State, type World } from "../src/app/game/tidemark.ts";

const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

function solve(w: World, gauges: boolean): number | null {
  const key = (s: State) => `${s.x},${s.y},${s.water},${s.got}`;
  let frontier = [initial(w)];
  const seen = new Set(frontier.map(key));
  for (let depth = 0; frontier.length; depth++) {
    const next: State[] = [];
    for (const s of frontier) {
      if (s.got === allMarks(w)) return depth;
      const options = dirs.map(([dx, dy]) => move(w, s, dx, dy));
      if (gauges) options.push(turn(w, s, 1), turn(w, s, -1));
      for (const n of options) {
        if (typeof n === "string" || seen.has(key(n))) continue;
        seen.add(key(n));
        next.push(n);
      }
    }
    frontier = next;
  }
  return null;
}

levels.forEach((level, i) => {
  const w = parse(level);
  const best = solve(w, true);
  assert.notEqual(best, null, `level ${i + 1} "${level.name}" is unsolvable`);
  assert.equal(solve(w, false), null, `level ${i + 1} "${level.name}" is solvable without gauges`);
  console.log(`${i + 1}. ${level.name}: ${best} moves`);
});
