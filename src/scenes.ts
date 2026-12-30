/* The scenes. Names and hints are in src/lang/ under the same id. Solved scenes are saved under it, so it
   must not change. The stage is 960 wide and 540 high, y points down. */

/* x, y, width, height */
export type Rect = readonly [number, number, number, number];
export type Point = readonly [number, number];

export interface Thing {
  kind: 'crate' | 'book' | 'thorns';
  /* Its shadow while the lamp is at its start */
  shadow: Rect;
  /* How much larger than the thing its shadow is. The further from the wall, the larger and faster. */
  scale: number;
}
/* Colours in src/style.css, scenery in src/backdrop.ts */
export type Mood = 'evening' | 'forest' | 'night';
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
}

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
  },
] as const satisfies readonly Plan[];

export type SceneId = (typeof SCENES)[number]['id'];
