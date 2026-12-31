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

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Hanging extends Box {
  scale: number;
  deadly: boolean;
  silk: boolean;
  /* Here, the way is that of the thing itself */
  swing: Required<Swing> | null;
}
export interface Scene {
  plan: Plan;
  ledges: Box[];
  /* The things in front of the wall, in the order of the plan */
  things: Hanging[];
}

export interface State {
  /* Left edge and feet of the figure */
  x: number;
  y: number;
  /* Upwards is negative */
  speed: number;
  /* What the figure stands on: first the ledges, then the things. -1 in the air */
  on: number;
  lampX: number;
  lampY: number;
  /* Seconds since the scene has begun. Moves whatever swings. */
  time: number;
  /* Collected sparks, one bit each */
  sparks: number;
  /* Whether the star is collected. It only counts once the scene is solved. */
  star: boolean;
  /* Seconds since the figure has touched the shadow of a thing made of silk, 0 while it is whole */
  touched: readonly number[];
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
const box = ([x, y, w, h]: Rect): Box => ({ x, y, w, h });

export function readScene(plan: Plan): Scene {
  const [lampX, lampY] = plan.lamp;
  return {
    plan,
    ledges: plan.ledges.map(box),
    things: plan.things.map(({ kind, shadow: [x, y, w, h], scale, swing }) => ({
      x: (x + lampX * (scale - 1)) / scale,
      y: (y + lampY * (scale - 1)) / scale,
      w: w / scale,
      h: h / scale,
      scale,
      deadly: kind === 'thorns',
      silk: kind === 'silk',
      swing: swing ? { passed: 0, ...swing, way: swing.way / scale } : null,
    })),
  };
}

export const begin = ({ plan, things }: Scene): State => ({
  x: plan.start[0],
  y: plan.start[1],
  speed: 0,
  on: 0,
  lampX: plan.lamp[0],
  lampY: plan.lamp[1],
  time: 0,
  sparks: 0,
  star: false,
  touched: things.map(() => 0),
  late: 0,
  lost: null,
  solved: false,
});

/* Where a thing hangs at this time. Its strings are fixed at the top of the stage, so at both ends of the
   swing it hangs a little higher. It stays upright, so its shadow is still a rectangle. */
export function hangsAt(thing: Hanging, time: number): Hanging {
  const { x, y, swing } = thing;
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

/* The shadow of a thing right now */
export const castBy = (thing: Hanging, { lampX, lampY, time }: State) =>
  shadowOf(hangsAt(thing, time), lampX, lampY);

export const hasSpark = (state: State, i: number) => (state.sparks & (1 << i)) !== 0;
/* Torn silk casts no shadow */
export const isTorn = (state: State, i: number) => (state.touched[i] ?? 0) > SILK;
/* Whether there is a shadow on the lock */
export const isDark = ({ things }: Scene, state: State, [lockX, lockY]: Point) =>
  things.some((thing, i) => {
    const { x, y, w, h } = castBy(thing, state);
    return !isTorn(state, i) && lockX > x && lockX < x + w && lockY > y && lockY < y + h;
  });
export const isOpen = (scene: Scene, state: State) =>
  state.sparks === (1 << scene.plan.sparks.length) - 1 &&
  (scene.plan.locks ?? []).every((lock) => isDark(scene, state, lock));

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
  if (things.some(({ silk }) => silk))
    next.touched = things.map(({ silk }, i) => {
      const since = before.touched[i] ?? 0;
      const touched = since > 0 || (silk && before.on === ledges.length + i);
      return touched && since < SILK + MEND ? since + STEP : 0;
    });

  /* All shadows before and after this step */
  const shadows = (state: State): Box[] => [
    ...ledges,
    ...things.map((thing) => castBy(thing, state)),
  ];
  const old = shadows(before);
  const now = shadows(next);
  const torn = (i: number) => isTorn(next, i - ledges.length);
  const deadly = (i: number) => things[i - ledges.length]?.deadly ?? false;
  const above = ({ x, w }: Box) => next.x + FIGURE_WIDTH > x + EDGE && next.x < x + w - EDGE;

  /* A shadow carries whoever stands on it */
  const wasOn = old[before.on];
  const ground = torn(before.on) ? undefined : now[before.on];
  if (wasOn && ground) {
    next.x += ground.x - wasOn.x;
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
    if (!above(ground)) {
      next.on = -1;
      from = next.y;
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
      if (deadly(i) || torn(i) || !above(shadow)) return;
      const passed = from <= y + 0.01 && next.y >= shadow.y && next.y - shadow.y < CATCH;
      if (!passed || (next.speed < 0 && shadow.y >= y)) return;
      if (best && shadow.y >= best.y) return;
      best = shadow;
      next.on = i;
    });
    if (best) {
      next.y = best.y;
      next.speed = 0;
    }
  }

  /* Thorns and door are a little smaller than they look, sparks a little larger */
  const inThorns = now.some(
    ({ x, y, w, h }, i) =>
      deadly(i) &&
      next.x + FIGURE_WIDTH - 5 > x &&
      next.x + 5 < x + w &&
      next.y - 4 > y &&
      next.y - FIGURE_HEIGHT + 6 < y + h,
  );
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
