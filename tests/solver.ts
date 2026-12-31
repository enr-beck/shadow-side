/* Searches for a way to the door, for npm test and the browser tests. */
import { type Action, ACTION, inputFor } from '../src/prompter.ts';
import { begin, hasSpark, readScene, type Scene, type State, tick } from '../src/rules.ts';
import type { Plan } from '../src/scenes.ts';

/* The search gives up after this many positions. It needs about a thousand. */
const LIMIT = 200_000;

/* So many moments of a swing count as different */
const PHASES = 6;

/* An action and where it leads */
export interface Turn {
  action: Action;
  state: State;
}
interface Entry {
  state: State;
  length: number;
  action?: Action;
  before?: Entry;
}

const LAMP = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

/* Positions that are nearly the same count as one. So a solution is certain, but "null" (all positions
   tried) is only strong evidence that there is none. */
const nearly = ({ plan, things }: Scene, s: State) =>
  [s.x / 14, s.y / 14, s.speed / 180, s.on, s.lampX / 30, s.lampY / 30, s.sparks]
    .concat(plan.mirror === undefined ? [] : s.last)
    .concat(s.sunk.map((sunk) => sunk / (s.sunk.length > 1 ? 20 : 14) + 100))
    .concat(s.touched.map(Math.ceil))
    .concat(plan.plates ? s.slides.flatMap(({ at, to }) => [Math.ceil(at * 5), to]) : [])
    .concat(plan.paint ? Math.min(s.rest * 8, 3) : [])
    .concat(s.prints.flatMap((p) => (p ? [p.x / 60, p.y / 60, p.age] : -1)))
    .concat(things.map(({ swing }) => (swing ? ((s.time / swing.seconds) % 1) * PHASES : 0)))
    .map(Math.trunc)
    .join();

/* Rough distance to go: every missing spark counts more than any way */
function toGo({ sparks, door }: Plan, state: State) {
  const ways = sparks
    .filter((_, i) => !hasSpark(state, i))
    .map(([x, y]) => Math.hypot(x - state.x, y - state.y));
  if (ways.length) return ways.length * 900 + Math.min(...ways);
  return Math.hypot(door[0] - state.x, door[1] - state.y);
}

/* from: where the search starts, if not at the start of the scene. calm: only moves the lamp while the figure
   stands still, so nobody has to do both at once. */
export function solve(
  plan: Plan,
  moveLamp: boolean,
  { from, calm = false }: { from?: State; calm?: boolean } = {},
): Turn[] | null {
  const scene = readScene(plan);
  const actions: Action[] = [];
  /* Counterweights make the search longer, so it leaves out what makes no difference: up and down in a flat area */
  const isFlat = plan.weights && plan.area[3] - plan.area[1] < 30;
  const lamps = LAMP.filter(([, y]) => !y || !isFlat);
  for (const walk of [1, 0, -1] as const)
    for (const jump of [false, true])
      for (const lamp of moveLamp ? lamps : LAMP.slice(0, 1)) actions.push({ walk, jump, lamp });

  const seen = new Set<string>();
  /* Sorted roughly by how promising the positions are */
  const shelves: Entry[][] = [];
  let lowest = 0;
  const add = (entry: Entry) => {
    const shelf = Math.floor((toGo(plan, entry.state) + entry.length * 4) / 10);
    (shelves[shelf] ??= []).push(entry);
    lowest = Math.min(lowest, shelf);
  };
  add({ state: from ?? begin(scene), length: 0 });
  for (let tried = 0; lowest < shelves.length;) {
    const entry = shelves[lowest]?.pop();
    if (!entry) {
      lowest++;
      continue;
    }
    if (++tried > LIMIT) throw new Error(`${plan.id}: no result after ${LIMIT} positions`);
    for (const action of actions) {
      if (action.jump && entry.state.on < 0) continue;
      const movesLamp = action.lamp[0] !== 0 || action.lamp[1] !== 0;
      if (calm && movesLamp && (action.walk || action.jump || entry.state.on < 0)) continue;
      let { state } = entry;
      for (let i = 0; i < ACTION && !state.lost && !state.solved; i++)
        state = tick(scene, state, inputFor(action, state, i));
      if (state.lost || (calm && movesLamp && state.on < 0)) continue;
      const next: Entry = { state, length: entry.length + 1, action, before: entry };
      if (state.solved) return turns(next);
      const key = nearly(scene, state);
      if (seen.has(key)) continue;
      seen.add(key);
      add(next);
    }
  }
  return null;
}

function turns(end: Entry) {
  const list: Turn[] = [];
  for (let entry: Entry | undefined = end; entry?.action; entry = entry.before)
    list.unshift({ action: entry.action, state: entry.state });
  return list;
}
