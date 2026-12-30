/* The scenes. Names and hints are in src/lang/ under the same id. Solved scenes are saved under it, so it
   must not change. The stage is 960 wide and 540 high, y points down. */

/* x, y, width, height */
export type Rect = readonly [number, number, number, number];
export type Point = readonly [number, number];

export interface Thing {
  /* The shadow of silk only carries for a moment */
  kind: 'crate' | 'book' | 'thorns' | 'silk';
  /* Its shadow while the lamp is at its start */
  shadow: Rect;
  /* How much larger than the thing its shadow is. The further from the wall, the larger and faster. */
  scale: number;
}
/* Colours in src/style.css, scenery in src/backdrop.ts */
export type Mood = 'evening' | 'forest' | 'night' | 'morning';
export interface Plan {
  id: string;
  mood: Mood;
  /* Where the lamp starts, and its area: left, top, right, bottom */
  lamp: Point;
  area: Rect;
  /* Fixed shadows that always carry */
  ledges: readonly Rect[];
  /* Left foot of the figure */
  start: Point;
  /* Middle of the threshold */
  door: Point;
  things: readonly Thing[];
  /* All of them have to be collected before the door opens */
  sparks: readonly Point[];
  /* The door is only open while there is a shadow on each of them */
  locks?: readonly Point[];
  /* In a place that is hard to reach. Nobody needs it for the door. */
  star?: Point;
}
/* So many scenes make an act */
export const ACT = 10;

export const SCENES = [
  {
    id: 'push',
    mood: 'evening',
    lamp: [480, 110],
    area: [260, 80, 700, 140],
    ledges: [
      [30, 410, 210, 24],
      [740, 410, 190, 24],
    ],
    start: [60, 410],
    door: [870, 410],
    things: [{ kind: 'book', shadow: [380, 410, 110, 34], scale: 1.8 }],
    sparks: [],
    star: [110, 240],
  },
  {
    id: 'lift',
    mood: 'evening',
    lamp: [480, 90],
    area: [400, 70, 560, 400],
    ledges: [
      [30, 460, 230, 24],
      [700, 190, 230, 24],
    ],
    start: [60, 460],
    door: [870, 190],
    things: [{ kind: 'crate', shadow: [390, 460, 130, 36], scale: 1.85 }],
    sparks: [],
    star: [95, 225],
  },
  {
    id: 'tempo',
    mood: 'evening',
    lamp: [480, 100],
    area: [340, 70, 640, 250],
    ledges: [
      [20, 450, 170, 24],
      [800, 230, 140, 24],
    ],
    start: [50, 450],
    door: [885, 230],
    things: [
      { kind: 'crate', shadow: [270, 450, 100, 34], scale: 2.2 },
      { kind: 'book', shadow: [560, 340, 110, 28], scale: 1.3 },
    ],
    sparks: [],
    star: [95, 115],
  },
  {
    id: 'thorns',
    mood: 'forest',
    lamp: [480, 110],
    area: [260, 80, 700, 260],
    ledges: [
      [20, 420, 190, 24],
      [390, 420, 180, 24],
      [780, 420, 160, 24],
    ],
    start: [50, 420],
    door: [880, 420],
    things: [
      { kind: 'thorns', shadow: [395, 374, 170, 46], scale: 2.3 },
      { kind: 'book', shadow: [610, 420, 90, 30], scale: 1.4 },
    ],
    sparks: [],
    star: [650, 215],
  },
  {
    id: 'sparks',
    mood: 'forest',
    lamp: [480, 110],
    area: [260, 80, 700, 360],
    ledges: [[380, 470, 200, 24]],
    start: [470, 470],
    door: [540, 470],
    things: [
      { kind: 'crate', shadow: [180, 420, 120, 30], scale: 2 },
      { kind: 'book', shadow: [660, 400, 120, 30], scale: 1.6 },
    ],
    sparks: [
      [90, 170],
      [850, 260],
      [480, 130],
    ],
    star: [645, 445],
  },
  {
    /* The books and the crate start almost on top of each other and spread out into steps */
    id: 'fan',
    mood: 'forest',
    lamp: [620, 110],
    area: [260, 90, 640, 130],
    ledges: [
      [20, 450, 150, 24],
      [800, 250, 140, 24],
    ],
    start: [50, 450],
    door: [885, 250],
    things: [
      { kind: 'book', shadow: [215, 400, 100, 26], scale: 1.2 },
      { kind: 'book', shadow: [200, 340, 100, 26], scale: 1.75 },
      { kind: 'crate', shadow: [185, 280, 100, 26], scale: 2.25 },
    ],
    sparks: [],
    star: [40, 170],
  },
  {
    /* The thorns are too wide to jump over, unless they rush past at full speed. The quiet way is to let
       them pass below the ledge in the middle. The area is so flat that they cannot be lifted over the figure. */
    id: 'island',
    mood: 'night',
    lamp: [480, 110],
    area: [280, 95, 680, 120],
    ledges: [
      [20, 430, 920, 24],
      [430, 340, 90, 20],
    ],
    start: [50, 430],
    door: [890, 430],
    things: [{ kind: 'thorns', shadow: [250, 360, 350, 70], scale: 2.4 }],
    sparks: [],
    star: [315, 225],
  },
  {
    id: 'dive',
    mood: 'night',
    lamp: [480, 200],
    area: [260, 80, 700, 260],
    ledges: [
      [20, 170, 170, 24],
      [790, 440, 150, 24],
    ],
    start: [50, 170],
    door: [880, 440],
    things: [{ kind: 'crate', shadow: [420, 330, 130, 30], scale: 1.8 }],
    sparks: [[480, 430]],
    star: [150, 335],
  },
  {
    /* The thorns run ahead of the crate and have to be lifted before the end of the ride */
    id: 'curtain',
    mood: 'night',
    lamp: [480, 100],
    area: [200, 80, 640, 300],
    ledges: [
      [20, 430, 180, 24],
      [750, 430, 190, 24],
    ],
    start: [50, 430],
    door: [890, 430],
    things: [
      { kind: 'crate', shadow: [240, 430, 140, 30], scale: 1.8 },
      { kind: 'thorns', shadow: [430, 290, 50, 140], scale: 2.2 },
    ],
    sparks: [],
    star: [755, 170],
  },
  {
    id: 'finale',
    mood: 'night',
    lamp: [480, 100],
    area: [280, 70, 680, 380],
    ledges: [
      [20, 480, 160, 24],
      [800, 150, 140, 24],
    ],
    start: [50, 480],
    door: [885, 150],
    things: [
      { kind: 'crate', shadow: [230, 480, 110, 30], scale: 1.9 },
      { kind: 'book', shadow: [560, 330, 120, 28], scale: 1.35 },
      { kind: 'thorns', shadow: [590, 190, 60, 120], scale: 1.7 },
    ],
    sparks: [
      [290, 200],
      [545, 445],
    ],
    star: [690, 60],
  },
  {
    /* A shadow that carries, and another one that opens the door */
    id: 'keyhole',
    mood: 'morning',
    lamp: [480, 110],
    area: [260, 80, 700, 300],
    ledges: [
      [30, 430, 210, 24],
      [740, 430, 190, 24],
    ],
    start: [60, 430],
    door: [870, 430],
    things: [
      { kind: 'book', shadow: [380, 430, 110, 34], scale: 1.8 },
      { kind: 'crate', shadow: [560, 250, 80, 80], scale: 1.4 },
    ],
    sparks: [],
    locks: [[520, 230]],
    star: [60, 225],
  },
  {
    id: 'silk',
    mood: 'morning',
    lamp: [480, 110],
    area: [340, 80, 620, 200],
    ledges: [
      [20, 430, 170, 24],
      [800, 330, 140, 24],
    ],
    start: [50, 430],
    door: [885, 330],
    things: [
      { kind: 'silk', shadow: [370, 410, 110, 18], scale: 1.5 },
      { kind: 'silk', shadow: [400, 380, 110, 18], scale: 2.1 },
      { kind: 'silk', shadow: [590, 360, 110, 18], scale: 1.3 },
    ],
    sparks: [],
    star: [205, 170],
  },
  {
    /* The lift is also the key: it has to go back down once the figure has left it */
    id: 'return',
    mood: 'morning',
    lamp: [480, 90],
    area: [380, 70, 580, 380],
    ledges: [
      [30, 460, 230, 24],
      [700, 200, 230, 24],
    ],
    start: [60, 460],
    door: [870, 200],
    things: [{ kind: 'crate', shadow: [390, 460, 130, 40], scale: 1.85 }],
    sparks: [],
    locks: [[340, 440]],
    star: [700, 335],
  },
  {
    /* Both locks at once, with shadows of different speeds. The book is also the step up to the door. */
    id: 'pair',
    mood: 'morning',
    lamp: [480, 110],
    area: [260, 80, 700, 320],
    ledges: [
      [20, 450, 620, 24],
      [760, 300, 180, 24],
    ],
    start: [50, 450],
    door: [880, 300],
    things: [
      { kind: 'crate', shadow: [180, 330, 90, 60], scale: 1.9 },
      { kind: 'book', shadow: [560, 380, 110, 34], scale: 1.4 },
    ],
    sparks: [],
    locks: [
      [360, 180],
      [640, 330],
    ],
    star: [120, 180],
  },
  {
    /* Only the thorns reach the lock, and there they bar the way. So first pass, then lower them. */
    id: 'guard',
    mood: 'forest',
    lamp: [480, 110],
    area: [280, 80, 680, 300],
    ledges: [
      [20, 430, 360, 24],
      [560, 430, 380, 24],
    ],
    start: [50, 430],
    door: [890, 430],
    things: [
      { kind: 'thorns', shadow: [560, 300, 60, 130], scale: 1.7 },
      { kind: 'crate', shadow: [420, 430, 100, 30], scale: 1.25 },
    ],
    sparks: [],
    locks: [[590, 370]],
    star: [620, 260],
  },
  {
    /* The silk on the left only lasts for a quick way out and back, or has to be waited for */
    id: 'embers',
    mood: 'forest',
    lamp: [480, 110],
    area: [360, 80, 600, 180],
    ledges: [[350, 460, 230, 24]],
    start: [440, 460],
    door: [530, 460],
    things: [
      { kind: 'silk', shadow: [190, 430, 130, 18], scale: 1.6 },
      { kind: 'book', shadow: [650, 410, 110, 28], scale: 1.4 },
    ],
    sparks: [
      [120, 330],
      [850, 280],
    ],
    star: [465, 250],
  },
  {
    /* No silk lasts for the whole way up, so the figure changes from one to the other */
    id: 'relay',
    mood: 'evening',
    lamp: [480, 90],
    area: [380, 70, 580, 400],
    ledges: [
      [20, 480, 200, 24],
      [740, 120, 200, 24],
    ],
    start: [50, 480],
    door: [885, 120],
    things: [
      { kind: 'silk', shadow: [300, 480, 120, 18], scale: 1.6 },
      { kind: 'silk', shadow: [470, 440, 120, 18], scale: 1.7 },
      { kind: 'silk', shadow: [600, 400, 120, 18], scale: 1.6 },
    ],
    sparks: [],
    star: [60, 300],
  },
  {
    /* The gate between the thorns moves with the crate, but faster */
    id: 'gate',
    mood: 'evening',
    lamp: [480, 110],
    area: [240, 80, 680, 260],
    ledges: [
      [20, 400, 180, 24],
      [730, 400, 210, 24],
    ],
    start: [50, 400],
    door: [890, 400],
    things: [
      { kind: 'crate', shadow: [240, 400, 130, 30], scale: 1.8 },
      { kind: 'thorns', shadow: [560, 60, 56, 185], scale: 1.4 },
      { kind: 'thorns', shadow: [560, 405, 56, 150], scale: 1.4 },
    ],
    sparks: [],
    star: [640, 160],
  },
  {
    /* The only bridge is also the only key. Once it has torn, it takes a moment to come back. */
    id: 'patience',
    mood: 'night',
    lamp: [480, 110],
    area: [260, 80, 700, 280],
    ledges: [
      [20, 420, 250, 24],
      [600, 420, 340, 24],
    ],
    start: [50, 420],
    door: [890, 420],
    things: [
      { kind: 'silk', shadow: [390, 420, 120, 24], scale: 1.7 },
      { kind: 'thorns', shadow: [640, 370, 60, 50], scale: 1.4 },
    ],
    sparks: [],
    locks: [[270, 320]],
    star: [330, 200],
  },
  {
    id: 'encore',
    mood: 'night',
    lamp: [480, 100],
    area: [280, 70, 680, 380],
    ledges: [
      [20, 480, 160, 24],
      [780, 160, 160, 24],
    ],
    start: [50, 480],
    door: [885, 160],
    things: [
      { kind: 'crate', shadow: [240, 480, 120, 34], scale: 1.8 },
      { kind: 'silk', shadow: [540, 340, 120, 18], scale: 1.4 },
      { kind: 'thorns', shadow: [785, 70, 44, 90], scale: 1.6 },
    ],
    sparks: [[330, 180]],
    locks: [[250, 460]],
    star: [450, 90],
  },
] as const satisfies readonly Plan[];

export type SceneId = (typeof SCENES)[number]['id'];
