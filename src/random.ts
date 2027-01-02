/* The random scenes: a stock that was rolled and checked in advance (src/stock.ts), in levels of difficulty. */
import { decode } from './code.ts';
import type { Texts } from './lang/index.ts';
import { type Action, ACTION, inputFor, readWay } from './prompter.ts';
import { begin, isPressed, PRINTS, readScene, tick } from './rules.ts';
import type { Plan } from './scenes.ts';
import { STOCK } from './stock.ts';
import { load, save } from './store.ts';

/* How many different kinds of things a scene has at once, and how many moves of the lamp its way takes */
export const LEVELS = {
  easy: { parts: [1, 2], moves: [2, 3] },
  medium: { parts: [2, 3], moves: [3, 4] },
  tricky: { parts: [3, 4], moves: [3, 5] },
  hard: { parts: [3, 5], moves: [4, 7] },
} as const;
export type Level = keyof typeof LEVELS;
export const LEVEL_NAMES = Object.keys(LEVELS) as Level[];

export interface RandomScene {
  id: string;
  level: Level;
  /* Its place in the level, from 1 */
  number: number;
  code: string;
  /* A way to the door on which the lamp only moves while the figure stands still, see src/prompter.ts */
  way: string;
}
export const RANDOM: readonly RandomScene[] = LEVEL_NAMES.flatMap((level) =>
  STOCK[level].map(([id, code, way], i) => ({ id, level, number: i + 1, code, way })),
);
export const scenesOf = (level: Level) => RANDOM.filter((scene) => scene.level === level);
export const planOf = ({ id, code }: RandomScene) => decode(code, id);

/* Ids of random scenes. Unknown ones are left out, for example from a newer version. */
function saved(key: 'random-solved' | 'random-stars') {
  const ids = load(key);
  return new Set(
    Array.isArray(ids) ? RANDOM.map(({ id }) => id).filter((id) => ids.includes(id)) : [],
  );
}
export const solvedRandom = () => saved('random-solved');
export const starredRandom = () => saved('random-stars');
export function saveRandom({ id }: RandomScene, star: boolean) {
  save('random-solved', [...solvedRandom().add(id)]);
  if (star) save('random-stars', [...starredRandom().add(id)]);
}

/* Any unsolved scene of the level. Once all are solved, one with a missing star, and then any. Never the same one
   twice in a row, unless it is the only one left. */
export function pickScene(level: Level, before?: RandomScene): RandomScene | undefined {
  const all = scenesOf(level);
  const without = (done: Set<string>) => all.filter(({ id }) => !done.has(id));
  const open = [without(solvedRandom()), without(starredRandom()), all].find((x) => x.length) ?? [];
  const others = open.filter(({ id }) => id !== before?.id);
  const from = others.length ? others : open;
  return from[Math.floor(Math.random() * from.length)];
}

const movesLamp = ({ lamp }: Action) => lamp[0] !== 0 || lamp[1] !== 0;
/* Where the lamp starts to move, after it has rested */
const lampStarts = (way: readonly Action[]) =>
  way.flatMap((action, i) => {
    const before = way[i - 1];
    return movesLamp(action) && !(before && movesLamp(before)) ? [i] : [];
  });
export const lampMoves = (way: readonly Action[]) => lampStarts(way).length;
export const jumps = (way: readonly Action[]) => way.filter(({ jump }) => jump).length;

/* What the prompter shows: up to the second or third move of the lamp, but no more than about half of the way */
export function startOf(way: readonly Action[]) {
  const [first = way.length, ...later] = lampStarts(way).filter((i) => i > 0);
  const [second = first] = later;
  return way.slice(0, second <= way.length * 0.6 ? second : first);
}

/* What is at work in a scene, in the order in which the hint lists it */
export type Part = Exclude<keyof Texts['random']['parts'], 'twoLocks'>;
export function partsOf({
  things,
  sparks,
  mirror,
  paint,
  weights,
  candles,
  plates,
  locks,
}: Plan): Part[] {
  const has: Record<Part, boolean> = {
    sparks: sparks.length > 0,
    silk: things.some(({ kind }) => kind === 'silk'),
    pendulum: things.some(({ swing }) => swing),
    mirror: mirror !== undefined,
    paint: paint !== undefined,
    weights: weights !== undefined,
    candles: candles !== undefined,
    rails: plates !== undefined,
    thorns: things.some(({ kind }) => kind === 'thorns'),
    lock: !!locks?.length,
  };
  return (Object.keys(has) as Part[]).filter((part) => has[part]);
}

/* For example: “Pendulum, thorns and a lock. Works with 3 moves of the lamp and 4 jumps.” */
export function hintFor(plan: Plan, way: readonly Action[], texts: Texts) {
  const { parts, hint } = texts.random;
  const names = partsOf(plan).map((part) =>
    part === 'lock' && (plan.locks?.length ?? 0) > 1 ? parts.twoLocks : parts[part],
  );
  const list = new Intl.ListFormat(texts.locale).format(names);
  return hint(list.charAt(0).toUpperCase() + list.slice(1), lampMoves(way), jumps(way));
}

/* Puts the start of the way into words, so that nobody has to write a tip for every scene */
export function tipFor(plan: Plan, way: readonly Action[], texts: Texts) {
  const { tip, lamp, places, shadow } = texts.random;
  const scene = readScene(plan);
  const { ledges, things } = scene;
  const steps: string[] = [];
  let state = begin(scene);
  let stood = state.on;
  /* The last thing whose shadow was named, to tell two of the same kind apart */
  let named: number | undefined;
  let moves: string[] = [];
  const endMoves = () => {
    if (moves.length) steps.push(lamp(moves.join(` ${texts.random.then} `)));
    moves = [];
  };
  const doorLedge = plan.ledges.findIndex(
    ([x, y, w]) => y === plan.door[1] && x <= plan.door[0] && plan.door[0] <= x + w,
  );
  /* There are at most two */
  let steppedOn = false;
  const plateAt = (i: number) => {
    const [x, other] = [plan.plates?.[i]?.at[0] ?? 0, plan.plates?.[1 - i]?.at[0]];
    if (other !== undefined) return places.plate[x < other ? 'left' : 'right'];
    const again = steppedOn;
    steppedOn = true;
    return places.plate[again ? 'again' : 'only'];
  };
  const placeOf = (on: number) => {
    if (on < ledges.length)
      return on === 0 ? places.start : on === doorLedge ? places.door : places.ledge;
    const i = on - ledges.length;
    const print = i >= things.length;
    const thing = things[print ? Math.floor((i - things.length) / PRINTS) : i];
    const kind = thing && plan.things[thing.of]?.kind;
    if (!kind || kind === 'thorns') throw new Error(`Nothing to stand on: ${on}`);
    const other = named !== undefined && named !== thing.of && plan.things[named]?.kind === kind;
    named = thing.of;
    return shadow[print ? 'print' : thing.mirror === null ? 'first' : 'second'](
      other ? places.other[kind] : places[kind],
    );
  };
  for (const action of startOf(way)) {
    const pressed: string[] = [];
    for (let i = 0; i < ACTION; i++) {
      const before = state;
      state = tick(scene, state, inputFor(action, state, i));
      plan.plates?.forEach(({ at }, k) => {
        if (isPressed(scene, state, at) && !isPressed(scene, before, at)) pressed.push(plateAt(k));
      });
    }
    if (movesLamp(action)) {
      const [x, y] = action.lamp;
      const direction =
        texts.random.directions[x < 0 ? 'left' : x > 0 ? 'right' : y < 0 ? 'up' : 'down'];
      if (moves.at(-1) !== direction) moves.push(direction);
    }
    /* Whoever moves the lamp may be handed on to a print, which is no step of its own */
    if (state.on >= 0 && state.on !== stood) {
      endMoves();
      stood = state.on;
      if (!movesLamp(action)) steps.push(placeOf(stood));
    }
    if (pressed.length) endMoves();
    steps.push(...pressed);
  }
  endMoves();
  return `${tip} ${steps.join(' ')}`;
}

export const readRandom = (scene: RandomScene) => ({
  plan: planOf(scene),
  way: readWay(scene.way),
});
