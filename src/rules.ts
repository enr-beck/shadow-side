/* The rules without texts and without the page. A shadow is a rectangle: x and y are its top left corner,
   distances are in units of the stage, times in seconds. */
import type { Plan, Point, Rect, Swing } from './scenes.ts';

export const WIDTH = 960;
export const HEIGHT = 540;
/* The figure */
export const FIGURE_WIDTH = 24;
export const FIGURE_HEIGHT = 44;
/* Time always passes in steps of this length, so the same input always has the same result. */
export const STEP = 1 / 60;

const WALK = 230;
const JUMP = 560;
const GRAVITY = 1500;
const MAX_FALL = 900;
export const LAMP_SPEED = 330;
/* A jump still works this long after leaving an edge */
const LATE_JUMP = 0.08;
/* The figure may stick out over an edge by all but this much */
const EDGE = 2;
/* Largest distance from a shadow at which a falling figure still lands on it */
const CATCH = 60;
/* Silk tears so long after the figure has touched its shadow, and is whole again after this break */
export const SILK = 1;
const MEND = 1.5;
/* How fast a thing on a thread with a counterweight sinks under the figure. Its shadow is faster. */
const SINK = 32;

/* A thing takes this many seconds from one end of its rail to the other */
const SLIDE = 1.3;
/* Half the width of a plate */
export const PLATE = 22;

/* When the lamp moves on after resting this long, all shadows leave a print on the glowing paint. The print
   stays for KEEP seconds. */
const REST = 0.3;
export const KEEP = 3;
/* A finger is never quite still, so the lamp still rests while it gets no further than this */
const STILL = 4;
/* A thing has at most this many prints. A new one takes the place of the oldest. */
export const PRINTS = 3;
const SMALLEST = 8;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Hanging extends Box {
  scale: number;
  deadly: boolean;
  silk: boolean;
  /* The scale at the other end of its rail */
  rail: number | null;
  /* Here, the way is that of the thing itself */
  swing: Required<Swing> | null;
  /* The number of the thing in the plan */
  of: number;
  /* For its shadow from the lamp in the mirror: where the mirror hangs */
  mirror: number | null;
  /* The number of its thread with a counterweight, and which way it moves when the first thing on it sinks */
  thread: { of: number; way: 1 | -1 } | null;
}
export interface Print extends Box {
  /* Seconds since the shadow has left it */
  age: number;
}
export interface Scene {
  plan: Plan;
  ledges: Box[];
  /* The things in front of the wall, in the order of the plan. After them, those with a second shadow
     follow once more. */
  things: Hanging[];
}

export interface State {
  /* Left edge and feet of the figure */
  x: number;
  y: number;
  /* Upwards is negative */
  speed: number;
  /* What the figure stands on: first the ledges, then the things of the scene, then the prints. -1 in the air */
  on: number;
  /* What it stood on last, also while it is in the air */
  last: number;
  lampX: number;
  lampY: number;
  /* Seconds since the scene has begun. Moves whatever swings. */
  time: number;
  /* For every thread with counterweights: how far its first thing has sunk since the start. The other one has
     risen as far. */
  sunk: readonly number[];
  /* For every thing in the plan: where it is on its rail, from 0 at the start to 1, and to which end it goes */
  slides: readonly { at: number; to: 0 | 1 }[];
  /* Collected sparks, one bit each */
  sparks: number;
  /* Whether the star is collected. It only counts once the scene is solved. */
  star: boolean;
  /* Seconds since the figure has touched the shadow of a thing made of silk, 0 while it is whole */
  touched: readonly number[];
  /* PRINTS places for every shadow in the order of the things, empty without glowing paint */
  prints: readonly (Print | null)[];
  /* Where the lamp has come to rest, and for how long */
  restsAt: Point;
  rest: number;
  /* How long a late jump is still possible */
  late: number;
  lost: 'fall' | 'thorns' | null;
  solved: boolean;
}
export interface Input {
  walk: -1 | 0 | 1;
  jump: boolean;
  /* Where the lamp should go. It takes its time. */
  lampX: number;
  lampY: number;
}

export const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));
export const box = ([x, y, w, h]: Rect): Box => ({ x, y, w, h });

export function readScene(plan: Plan): Scene {
  const [lampX, lampY] = plan.lamp;
  const threadOf = (thing: number): Hanging['thread'] => {
    const of = (plan.weights ?? []).findIndex(({ pair }) => pair.includes(thing));
    return of < 0 ? null : { of, way: plan.weights?.[of]?.pair[0] === thing ? 1 : -1 };
  };
  const things = plan.things.map(
    ({ kind, shadow: [x, y, w, h], scale, swing, rail }, of): Hanging => ({
      x: (x + lampX * (scale - 1)) / scale,
      y: (y + lampY * (scale - 1)) / scale,
      w: w / scale,
      h: h / scale,
      scale,
      deadly: kind === 'thorns',
      silk: kind === 'silk',
      rail: rail ?? null,
      swing: swing ? { passed: 0, ...swing, way: swing.way / scale } : null,
      of,
      mirror: null,
      thread: threadOf(of),
    }),
  );
  const { mirror } = plan;
  const seen =
    mirror === undefined
      ? []
      : things.filter(({ of }) => plan.things[of]?.mirrored).map((thing) => ({ ...thing, mirror }));
  return { plan, ledges: plan.ledges.map(box), things: [...things, ...seen] };
}

export const begin = ({ plan, things }: Scene): State => ({
  x: plan.start[0],
  y: plan.start[1],
  speed: 0,
  on: 0,
  last: 0,
  lampX: plan.lamp[0],
  lampY: plan.lamp[1],
  time: 0,
  sunk: (plan.weights ?? []).map(() => 0),
  slides: plan.things.map(() => ({ at: 0, to: 0 })),
  sparks: 0,
  star: false,
  touched: things.map(() => 0),
  prints: plan.paint ? things.flatMap(() => Array<null>(PRINTS).fill(null)) : [],
  restsAt: plan.lamp,
  rest: 0,
  late: 0,
  lost: null,
  solved: false,
});

/* Where a thing hangs right now. The strings of a pendulum are fixed at the top of the stage, so at both ends of the
   swing it hangs a little higher. It stays upright, so its shadow is still a rectangle. */
export function hangsAt(thing: Hanging, { time, sunk, slides }: State): Hanging {
  const { x, y, swing, thread, rail, scale, of } = thing;
  if (rail !== null) {
    const at = slides[of]?.at ?? 0;
    /* Starts and stops gently */
    return { ...thing, scale: scale + (rail - scale) * at * at * (3 - 2 * at) };
  }
  if (thread) return { ...thing, y: y + thread.way * (sunk[thread.of] ?? 0) };
  if (!swing) return thing;
  const aside = swing.way * Math.sin(2 * Math.PI * (time / swing.seconds + swing.passed));
  return { ...thing, x: x + aside, y: Math.sqrt(y * y - aside * aside) };
}
export const shadowOf = ({ x, y, w, h, scale }: Hanging, lampX: number, lampY: number): Box => ({
  x: x * scale - lampX * (scale - 1),
  y: y * scale - lampY * (scale - 1),
  w: w * scale,
  h: h * scale,
});

/* Where the mirror shows the lamp. It moves sideways against the real one, but up and down with it. */
export const inMirror = (mirror: number, lampX: number) => 2 * mirror - lampX;
/* The shadow of a thing right now */
export const castBy = (thing: Hanging, state: State) =>
  shadowOf(
    hangsAt(thing, state),
    thing.mirror === null ? state.lampX : inMirror(thing.mirror, state.lampX),
    state.lampY,
  );

export const hasSpark = (state: State, i: number) => (state.sparks & (1 << i)) !== 0;
/* Torn silk casts no shadow */
export const isTorn = (state: State, i: number) => (state.touched[i] ?? 0) > SILK;
/* Whether there is a shadow on the lock, or the print of one */
export const isDark = ({ things }: Scene, state: State, [lockX, lockY]: Point) => {
  const covers = ({ x, y, w, h }: Box) => lockX > x && lockX < x + w && lockY > y && lockY < y + h;
  return (
    things.some((thing, i) => !isTorn(state, i) && covers(castBy(thing, state))) ||
    state.prints.some((print) => print && covers(print))
  );
};
export const isOpen = (scene: Scene, state: State) =>
  state.sparks === (1 << scene.plan.sparks.length) - 1 &&
  (scene.plan.locks ?? []).every((lock) => isDark(scene, state, lock));

/* The part of a shadow that lies on the glowing paint. Too little of it leaves no print. */
function printOf([left, top, width, height]: Rect, shadow: Box): Print | null {
  const x = Math.max(left, shadow.x);
  const y = Math.max(top, shadow.y);
  const w = Math.min(left + width, shadow.x + shadow.w) - x;
  const h = Math.min(top + height, shadow.y + shadow.h) - y;
  return w >= SMALLEST && h >= SMALLEST ? { x, y, w, h, age: 0 } : null;
}

/* The prints after the next step, and what the figure stands on: whoever stands on a shadow where it leaves
   a print stays there with it, and the shadow moves on alone. */
function leavePrints({ plan, ledges, things }: Scene, before: State, next: State) {
  const { paint } = plan;
  if (!paint) return before.on;
  next.prints = before.prints.map((print) =>
    print && print.age < KEEP ? { ...print, age: print.age + STEP } : null,
  );
  const [restX, restY] = before.restsAt;
  if (Math.hypot(next.lampX - restX, next.lampY - restY) <= STILL) {
    next.rest = before.rest + STEP;
    return before.on;
  }
  next.rest = 0;
  next.restsAt = [next.lampX, next.lampY];
  if (before.rest < REST) return before.on;

  const prints = [...next.prints];
  const firstPrint = ledges.length + things.length;
  let { on } = before;
  things.forEach((thing, i) => {
    const print = isTorn(before, i) ? null : printOf(paint, castBy(thing, before));
    if (!print) return;
    /* A free place or that of the oldest, but never the one below the figure */
    const places = Array.from({ length: PRINTS }, (_, k) => i * PRINTS + k)
      .filter((place) => firstPrint + place !== before.on)
      .sort((a, b) => (prints[b]?.age ?? Infinity) - (prints[a]?.age ?? Infinity));
    const [place = 0] = places;
    prints[place] = print;
    const stands = before.on === ledges.length + i && isAbove(before.x, print);
    /* Unless the paint only begins further down */
    if (stands && print.y === castBy(thing, before).y) on = firstPrint + place;
  });
  next.prints = prints;
  return on;
}

/* Whether the feet are above the shadow */
const isAbove = (x: number, shadow: Box) =>
  x + FIGURE_WIDTH > shadow.x + EDGE && x < shadow.x + shadow.w - EDGE;
/* In place of a missing print, out of reach of everything */
const NOWHERE: Box = { x: 0, y: 2 * HEIGHT, w: 0, h: 0 };

/* A piece of a shadow between two candles has to be this wide to carry */
const SLIVER = 8;
/* Whether the feet are above a part of the shadow that no candle lights. Only the top edge carries, so a round
   light simply cuts it into pieces. */
function carries(candles: Plan['candles'], x: number, shadow: Box) {
  if (!isAbove(x, shadow)) return false;
  if (!candles) return true;
  const { y } = shadow;
  let pieces = [shadow];
  for (const [middle, height, radius] of candles) {
    if (Math.abs(height - y) >= radius) continue;
    const half = Math.sqrt(radius ** 2 - (height - y) ** 2);
    pieces = pieces.flatMap((piece) => {
      const end = piece.x + piece.w;
      const from = Math.max(piece.x, middle + half);
      return [
        { ...piece, w: Math.min(end, middle - half) - piece.x },
        { ...piece, x: from, w: end - from },
      ];
    });
  }
  return pieces.some((piece) => piece.w > SLIVER && isAbove(x, piece));
}
/* Whether candles light all of this part of the wall. A grid of points is exact enough. */
function isLit(candles: Plan['candles'], { x, y, w, h }: Box) {
  if (!candles) return false;
  const [columns, rows] = [Math.ceil(w / 6), Math.ceil(h / 6)];
  for (let i = 0; i <= columns; i++)
    for (let k = 0; k <= rows; k++) {
      const [px, py] = [x + (w * i) / columns, y + (h * k) / rows];
      if (!candles.some(([cx, cy, radius]) => Math.hypot(px - cx, py - cy) < radius)) return false;
    }
  return true;
}

/* Whether the figure stands on a plate */
export const isPressed = ({ ledges }: Scene, { on, x, y }: State, [plateX, plateY]: Point) =>
  on >= 0 &&
  on < ledges.length &&
  Math.abs(y - plateY) < 1 &&
  Math.abs(x + FIGURE_WIDTH / 2 - plateX) < PLATE;

/* One step of STEP seconds */
export function tick(scene: Scene, before: State, input: Input): State {
  const { plan, ledges, things } = scene;
  const next = { ...before, time: before.time + STEP };

  const lampWayX = input.lampX - before.lampX;
  const lampWayY = input.lampY - before.lampY;
  const way = Math.hypot(lampWayX, lampWayY);
  const part = way ? Math.min(1, (LAMP_SPEED * STEP) / way) : 0;
  const [left, top, right, bottom] = plan.area;
  next.lampX = clamp(before.lampX + lampWayX * part, left, right);
  next.lampY = clamp(before.lampY + lampWayY * part, top, bottom);
  if (plan.plates)
    next.slides = before.slides.map(({ at, to }) => ({
      at: clamp(at + (to ? 1 : -1) * (STEP / SLIDE), 0, 1),
      to,
    }));
  const load = things[before.on - ledges.length];
  if (load?.thread) {
    const { of, way } = load.thread;
    const limits = plan.weights?.[of];
    if (limits)
      next.sunk = before.sunk.map((sunk, i) =>
        i === of ? clamp(sunk + way * SINK * STEP, -limits.rise, limits.sink) : sunk,
      );
  }
  /* Silk tears as a whole, so both of its shadows disappear */
  if (things.some(({ silk }) => silk))
    next.touched = things.map(({ silk, of }, i) => {
      const since = before.touched[i] ?? 0;
      const touched = since > 0 || (silk && load?.of === of);
      return touched && since < SILK + MEND ? since + STEP : 0;
    });

  const standing = leavePrints(scene, before, next);
  const firstPrint = ledges.length + things.length;

  /* All shadows before and after this step. Prints stand still. */
  const prints = next.prints.map((print) => print ?? NOWHERE);
  const shadows = (state: State): Box[] => [
    ...ledges,
    ...things.map((thing) => castBy(thing, state)),
    ...prints,
  ];
  const old = shadows(before);
  const now = shadows(next);
  const torn = (i: number) =>
    i < firstPrint ? isTorn(next, i - ledges.length) : !next.prints[i - firstPrint];
  /* The thing that casts a shadow or has left a print */
  const thingAt = (i: number) =>
    things[i < firstPrint ? i - ledges.length : Math.floor((i - firstPrint) / PRINTS)];
  const deadly = (i: number) => thingAt(i)?.deadly ?? false;
  /* Candles do not light the ledges away */
  const above = (shadow: Box, i: number) =>
    carries(i < ledges.length ? undefined : plan.candles, next.x, shadow);

  /* A shadow carries whoever stands on it */
  next.on = standing;
  const wasOn = old[standing];
  const ground = torn(standing) ? undefined : now[standing];
  if (wasOn && ground) {
    /* While a shadow grows or shrinks, the figure stays above the same part of it */
    const middle = before.x + FIGURE_WIDTH / 2 - wasOn.x;
    next.x += ground.x - wasOn.x + (wasOn.w ? middle * (ground.w / wasOn.w - 1) : 0);
    next.y = ground.y;
  }
  next.x = clamp(next.x + input.walk * WALK * STEP, 0, WIDTH - FIGURE_WIDTH);
  next.late = ground ? LATE_JUMP : before.late - STEP;

  let from = before.y;
  if (input.jump && next.late > 0) {
    next.speed = -JUMP;
    next.on = -1;
    next.late = 0;
    from = next.y;
  } else if (wasOn && !ground) {
    next.speed = 0;
    next.on = -1;
    from = next.y;
  } else if (ground) {
    next.speed = 0;
    /* Walks across to a shadow at the same height, even while both of them sink */
    if (!above(ground, standing)) {
      next.on = -1;
      from = Math.min(before.y, next.y);
    }
  }

  if (next.on < 0) {
    next.speed = Math.min(next.speed + GRAVITY * STEP, MAX_FALL);
    next.y += next.speed * STEP;
    /* Lands on the highest shadow whose top the feet have passed from above. Coming from below, the
       figure goes through, unless the shadow itself rises. */
    let best: Box | undefined;
    now.forEach((shadow, i) => {
      const y = old[i]?.y ?? shadow.y;
      if (!above(shadow, i) || deadly(i) || torn(i)) return;
      const passed = from <= y + 0.01 && next.y >= shadow.y && next.y - shadow.y < CATCH;
      if (!passed || (next.speed < 0 && shadow.y >= y)) return;
      /* Where both shadows of a thing lie on top of each other, a jump leads from one to the other */
      const other =
        i < firstPrint &&
        shadow.y === best?.y &&
        next.on === before.last &&
        thingAt(i)?.of === thingAt(next.on)?.of;
      if (best && shadow.y >= best.y && !other) return;
      best = shadow;
      next.on = i;
    });
    if (best) {
      next.y = best.y;
      next.speed = 0;
    }
  }

  if (next.on >= 0) next.last = next.on;
  /* Only the step onto a plate counts, not standing on it */
  for (const { at, moves } of plan.plates ?? [])
    if (isPressed(scene, next, at) && !isPressed(scene, before, at))
      next.slides = next.slides.map((slide, i) =>
        moves.includes(i) ? { at: slide.at, to: slide.to ? 0 : 1 } : slide,
      );

  /* Thorns and door are a little smaller than they look, sparks a little larger */
  const inThorns = now.some((shadow, i) => {
    const x = Math.max(shadow.x, next.x + 5);
    const y = Math.max(shadow.y, next.y - FIGURE_HEIGHT + 6);
    const w = Math.min(shadow.x + shadow.w, next.x + FIGURE_WIDTH - 5) - x;
    const h = Math.min(shadow.y + shadow.h, next.y - 4) - y;
    return w > 0 && h > 0 && deadly(i) && !isLit(plan.candles, { x, y, w, h });
  });
  const middle = next.x + FIGURE_WIDTH / 2;
  const reaches = ([x, y]: Point) =>
    Math.abs(middle - x) < 28 && Math.abs(next.y - FIGURE_HEIGHT / 2 - y) < 36;
  plan.sparks.forEach((spark, i) => {
    if (reaches(spark)) next.sparks |= 1 << i;
  });
  if (plan.star && reaches(plan.star)) next.star = true;
  if (inThorns) next.lost = 'thorns';
  else if (next.y > HEIGHT + 60 || next.y < -40) next.lost = 'fall';

  const [doorX, doorY] = plan.door;
  next.solved =
    !next.lost &&
    isOpen(scene, next) &&
    next.on >= 0 &&
    Math.abs(middle - doorX) < 16 &&
    Math.abs(next.y - doorY) < 3;
  return next;
}
