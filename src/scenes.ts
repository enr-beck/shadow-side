/* The scenes. Names and hints are in src/lang/ under the same id. Solved scenes are saved under it, so it
   must not change. The stage is 960 wide and 540 high, y points down. */

/* x, y, width, height */
export type Rect = readonly [number, number, number, number];
export type Point = readonly [number, number];

export interface Swing {
  /* How far its shadow gets from the middle to each side */
  way: number;
  /* There and back */
  seconds: number;
  /* The part of a swing that has already passed at the start: 0 is the middle on the way to the right,
     0.25 the right end */
  passed?: number;
}
export interface Thing {
  /* The shadow of silk only carries for a moment */
  kind: 'crate' | 'book' | 'thorns' | 'silk';
  /* Its shadow while the lamp is at its start */
  shadow: Rect;
  /* How much larger than the thing its shadow is. The further from the wall, the larger and faster. */
  scale: number;
  /* Runs on a rail between the lamp and the wall. This is the scale at its other end. */
  rail?: number;
  /* Swings on its strings. The lamp moves the whole swing. */
  swing?: Swing;
  /* The lamp in the mirror gives it a second shadow */
  mirrored?: boolean;
}
/* Two things at both ends of a thread that runs over two pulleys. While the figure stands on the shadow of one
   of them, it sinks and the other one rises as far. Without the figure, both stay where they are. */
export interface Weights {
  /* Their numbers in the list of things. They cannot swing. */
  pair: readonly [number, number];
  /* How much thread the first one can pull in from the start until it is at the top, and let out until it is
     at the bottom. A shadow moves further than its thing, by its scale. */
  rise: number;
  sink: number;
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
  /* Where an upright mirror hangs, at a side of the area. It shows a second lamp, as far behind it as the real
     one is in front of it. */
  mirror?: number;
  /* A part of the wall with glowing paint, on which shadows leave prints */
  paint?: Rect;
  /* Candles at the wall: middle and radius of their light. In it, no shadow of a thing carries, and no thorns
     are dangerous. The ledges stay. */
  candles?: readonly (readonly [x: number, y: number, radius: number])[];
  /* Plates on the ledges: middle, height, and the numbers of the things that every step on it sends to the
     other end of their rails */
  plates?: readonly { at: Point; moves: readonly number[] }[];
  /* Left foot of the figure */
  start: Point;
  /* Middle of the threshold */
  door: Point;
  things: readonly Thing[];
  weights?: readonly Weights[];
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
  {
    /* The swing reaches the left ledge, but not the right one. The lamp moves its middle. */
    id: 'pendulum',
    mood: 'evening',
    lamp: [480, 110],
    area: [280, 80, 680, 160],
    ledges: [
      [20, 430, 180, 24],
      [770, 430, 170, 24],
    ],
    start: [50, 430],
    door: [885, 430],
    things: [
      { kind: 'crate', shadow: [325, 430, 140, 30], scale: 1.6, swing: { way: 80, seconds: 4 } },
    ],
    sparks: [],
    star: [70, 255],
  },
  {
    /* Both swing against each other and meet in the middle. The lamp has to lift them for the way up. */
    id: 'handover',
    mood: 'evening',
    lamp: [480, 110],
    area: [320, 80, 640, 220],
    ledges: [
      [20, 450, 140, 24],
      [810, 230, 130, 24],
    ],
    start: [50, 450],
    door: [885, 230],
    things: [
      {
        kind: 'crate',
        shadow: [270, 450, 100, 28],
        scale: 1.6,
        swing: { way: 80, seconds: 4.4, passed: 0.5 },
      },
      { kind: 'book', shadow: [560, 370, 100, 28], scale: 1.5, swing: { way: 110, seconds: 4.4 } },
    ],
    sparks: [],
    star: [90, 290],
  },
  {
    /* Only the crate gets to the lock, and only at one end of its swing, once the lamp has moved it there. */
    id: 'chime',
    mood: 'morning',
    lamp: [480, 110],
    area: [260, 80, 700, 200],
    ledges: [
      [20, 430, 220, 24],
      [740, 430, 200, 24],
    ],
    start: [50, 430],
    door: [885, 430],
    things: [
      { kind: 'book', shadow: [380, 430, 110, 34], scale: 1.8 },
      { kind: 'crate', shadow: [540, 200, 70, 80], scale: 1.5, swing: { way: 90, seconds: 3 } },
    ],
    sparks: [],
    locks: [[390, 240]],
    star: [80, 215],
  },
  {
    /* The thorns are too wide to jump over, and never get up to the ledge in the middle. */
    id: 'scythe',
    mood: 'forest',
    lamp: [480, 110],
    area: [300, 95, 660, 120],
    ledges: [
      [20, 430, 560, 24],
      [380, 340, 90, 20],
      [810, 270, 130, 24],
    ],
    start: [40, 430],
    door: [885, 270],
    things: [
      {
        kind: 'thorns',
        shadow: [330, 370, 150, 60],
        scale: 1.5,
        swing: { way: 140, seconds: 3.6 },
      },
      { kind: 'book', shadow: [590, 365, 100, 28], scale: 1.5 },
    ],
    sparks: [],
    star: [530, 205],
  },
  {
    id: 'trapeze',
    mood: 'forest',
    lamp: [480, 110],
    area: [280, 80, 680, 200],
    ledges: [[390, 480, 180, 24]],
    start: [470, 480],
    door: [530, 480],
    things: [
      { kind: 'crate', shadow: [425, 400, 110, 28], scale: 1.8, swing: { way: 150, seconds: 4.4 } },
    ],
    sparks: [
      [130, 280],
      [830, 280],
    ],
    star: [480, 170],
  },
  {
    /* The silk lasts for less than half a swing, so the figure has to get on at the left end. */
    id: 'gust',
    mood: 'morning',
    lamp: [480, 110],
    area: [300, 95, 560, 125],
    ledges: [
      [20, 420, 170, 24],
      [810, 420, 130, 24],
    ],
    start: [40, 420],
    door: [885, 420],
    things: [
      { kind: 'silk', shadow: [290, 400, 140, 18], scale: 1.5, swing: { way: 160, seconds: 2.8 } },
    ],
    sparks: [],
    star: [70, 235],
  },
  {
    /* Both shadows are on their locks at the same moment, but only if the lamp hangs a little lower. */
    id: 'echo',
    mood: 'night',
    lamp: [480, 110],
    area: [280, 80, 680, 260],
    ledges: [
      [20, 450, 560, 24],
      [780, 270, 160, 24],
    ],
    start: [50, 450],
    door: [885, 270],
    things: [
      { kind: 'crate', shadow: [220, 220, 90, 70], scale: 1.7, swing: { way: 100, seconds: 4 } },
      {
        kind: 'book',
        shadow: [560, 380, 120, 30],
        scale: 1.4,
        swing: { way: 80, seconds: 4, passed: 0.5 },
      },
    ],
    sparks: [],
    locks: [
      [165, 208],
      [700, 366],
    ],
    star: [330, 190],
  },
  {
    /* The thorns hang halfway up. The way up is free while the crate is on the left. */
    id: 'ascent',
    mood: 'evening',
    lamp: [480, 100],
    area: [380, 70, 580, 420],
    ledges: [
      [20, 480, 150, 24],
      [800, 150, 140, 24],
    ],
    start: [50, 480],
    door: [885, 150],
    things: [
      { kind: 'crate', shadow: [380, 440, 110, 28], scale: 1.9, swing: { way: 170, seconds: 4.6 } },
      { kind: 'thorns', shadow: [560, 240, 50, 120], scale: 1.2 },
    ],
    sparks: [],
    star: [90, 200],
  },
  {
    /* No spot on the crate is safe during the ride. The thorns are low enough to jump over. */
    id: 'rope',
    mood: 'night',
    lamp: [480, 110],
    area: [250, 80, 700, 130],
    ledges: [
      [20, 420, 180, 24],
      [750, 420, 190, 24],
    ],
    start: [50, 420],
    door: [885, 420],
    things: [
      { kind: 'crate', shadow: [270, 420, 130, 30], scale: 1.8 },
      { kind: 'thorns', shadow: [450, 374, 46, 46], scale: 1.4, swing: { way: 110, seconds: 3.4 } },
    ],
    sparks: [],
    star: [110, 262],
  },
  {
    /* The crate is also the key, as in the encore. The thorns swing into the door while the lamp is high. */
    id: 'clockwork',
    mood: 'night',
    lamp: [480, 100],
    area: [280, 70, 680, 380],
    ledges: [
      [20, 470, 150, 24],
      [800, 170, 140, 24],
    ],
    start: [50, 470],
    door: [885, 170],
    things: [
      { kind: 'crate', shadow: [270, 450, 110, 28], scale: 1.8, swing: { way: 90, seconds: 4.2 } },
      {
        kind: 'silk',
        shadow: [540, 330, 130, 18],
        scale: 1.4,
        swing: { way: 70, seconds: 4.2, passed: 0.5 },
      },
      { kind: 'thorns', shadow: [800, 70, 40, 90], scale: 1.5, swing: { way: 50, seconds: 3 } },
    ],
    sparks: [[200, 210]],
    locks: [[395, 465]],
    star: [90, 80],
  },
  {
    /* The two shadows meet when the lamp is at the mirror. Only the second one gets to the right side. */
    id: 'mirror',
    mood: 'evening',
    mirror: 420,
    lamp: [445, 130],
    area: [420, 80, 660, 240],
    ledges: [
      [20, 440, 170, 24],
      [810, 340, 130, 24],
    ],
    start: [50, 440],
    door: [885, 340],
    things: [{ kind: 'crate', shadow: [400, 440, 110, 30], scale: 1.9, mirrored: true }],
    sparks: [],
    star: [240, 190],
  },
  {
    /* The spark needs the second shadow, and the way back needs the first one. */
    id: 'detour',
    mood: 'evening',
    mirror: 420,
    lamp: [445, 110],
    area: [420, 80, 640, 400],
    ledges: [
      [20, 470, 180, 24],
      [20, 180, 160, 24],
    ],
    start: [50, 470],
    door: [80, 180],
    things: [{ kind: 'crate', shadow: [400, 460, 120, 30], scale: 1.9, mirrored: true }],
    sparks: [[745, 130]],
    star: [800, 430],
  },
  {
    /* The thorns in the mirror always hang in front of the right edge of the crate. The lamp has to go down until
       they are low enough to jump over. */
    id: 'brambles',
    mood: 'forest',
    mirror: 420,
    lamp: [445, 130],
    area: [420, 80, 660, 300],
    ledges: [
      [20, 440, 170, 24],
      [810, 340, 130, 24],
    ],
    start: [50, 440],
    door: [885, 340],
    things: [
      { kind: 'crate', shadow: [402, 440, 110, 30], scale: 1.9, mirrored: true },
      { kind: 'thorns', shadow: [545, 320, 56, 34], scale: 1.6, mirrored: true },
    ],
    sparks: [],
    star: [240, 190],
  },
  {
    /* One crate for both locks: they are as far from its middle as the lamp can move its two shadows apart. */
    id: 'twins',
    mood: 'morning',
    mirror: 480,
    lamp: [520, 110],
    area: [480, 80, 720, 300],
    ledges: [
      [20, 450, 600, 24],
      [770, 300, 170, 24],
    ],
    start: [50, 450],
    door: [885, 300],
    things: [
      { kind: 'crate', shadow: [399, 260, 90, 60], scale: 1.9, mirrored: true },
      { kind: 'book', shadow: [610, 400, 110, 30], scale: 1.4 },
    ],
    sparks: [],
    locks: [
      [330, 210],
      [630, 210],
    ],
    star: [120, 220],
  },
  {
    /* Both shadows tear at once, so the figure has to rest on the book until the silk is whole again. */
    id: 'cloth',
    mood: 'morning',
    mirror: 480,
    lamp: [500, 110],
    area: [480, 80, 700, 200],
    ledges: [
      [20, 430, 150, 24],
      [810, 380, 130, 24],
    ],
    start: [50, 430],
    door: [885, 380],
    things: [
      { kind: 'silk', shadow: [397, 420, 130, 18], scale: 1.9, mirrored: true },
      { kind: 'book', shadow: [436, 390, 80, 28], scale: 1.2 },
    ],
    sparks: [],
    star: [90, 230],
  },
  {
    /* Each shadow only gets to one of the sparks. */
    id: 'sides',
    mood: 'forest',
    mirror: 480,
    lamp: [500, 110],
    area: [480, 80, 720, 300],
    ledges: [[390, 480, 180, 24]],
    start: [430, 480],
    door: [530, 480],
    things: [{ kind: 'crate', shadow: [407, 440, 110, 28], scale: 1.9, mirrored: true }],
    sparks: [
      [190, 170],
      [770, 170],
    ],
    star: [370, 130],
  },
  {
    /* From right to left. The first shadow, which is left behind, is also the key. */
    id: 'reversed',
    mood: 'evening',
    mirror: 560,
    lamp: [535, 110],
    area: [330, 80, 560, 260],
    ledges: [
      [770, 440, 170, 24],
      [20, 330, 130, 24],
    ],
    start: [890, 440],
    door: [75, 330],
    things: [{ kind: 'crate', shadow: [450, 440, 110, 32], scale: 1.9, mirrored: true }],
    sparks: [],
    locks: [[690, 482]],
    star: [890, 210],
  },
  {
    /* The thorns are faster than the crate, on both sides. They only pass above it while the lamp is low. */
    id: 'pincer',
    mood: 'forest',
    mirror: 420,
    lamp: [440, 100],
    area: [420, 80, 660, 300],
    ledges: [
      [20, 440, 170, 24],
      [810, 400, 130, 24],
    ],
    start: [50, 440],
    door: [890, 400],
    things: [
      { kind: 'crate', shadow: [405, 440, 120, 30], scale: 1.8, mirrored: true },
      { kind: 'thorns', shadow: [500, 310, 50, 130], scale: 2.1, mirrored: true },
    ],
    sparks: [],
    star: [240, 190],
  },
  {
    /* The lamp moves the two shadows apart, but both swing to the same side. */
    id: 'unison',
    mood: 'night',
    mirror: 420,
    lamp: [450, 110],
    area: [420, 80, 580, 200],
    ledges: [
      [20, 440, 150, 24],
      [810, 380, 130, 24],
    ],
    start: [50, 440],
    door: [885, 380],
    things: [
      {
        kind: 'crate',
        shadow: [390, 440, 110, 30],
        scale: 1.9,
        mirrored: true,
        swing: { way: 80, seconds: 4 },
      },
    ],
    sparks: [],
    star: [90, 220],
  },
  {
    /* The shadow of the crate on the left takes the figure up and is needed once more for the lock. */
    id: 'hall',
    mood: 'night',
    mirror: 420,
    lamp: [445, 100],
    area: [420, 80, 660, 380],
    ledges: [
      [20, 480, 160, 24],
      [770, 170, 170, 24],
    ],
    start: [50, 480],
    door: [885, 170],
    things: [
      { kind: 'crate', shadow: [400, 470, 110, 30], scale: 1.8, mirrored: true },
      { kind: 'silk', shadow: [430, 330, 120, 18], scale: 1.4, mirrored: true },
      { kind: 'thorns', shadow: [660, 70, 44, 90], scale: 1.5, mirrored: true },
    ],
    sparks: [[240, 140]],
    locks: [[250, 495]],
    star: [100, 100],
  },
  {
    /* Both shadows are always equally far apart, too far for a jump. The print of the first is where the
       figure waits while the lamp fetches the second. */
    id: 'afterglow',
    mood: 'night',
    lamp: [580, 110],
    area: [280, 100, 680, 180],
    paint: [350, 300, 200, 190],
    ledges: [
      [20, 430, 150, 24],
      [850, 360, 100, 24],
    ],
    start: [50, 430],
    door: [900, 360],
    things: [
      { kind: 'book', shadow: [230, 430, 90, 30], scale: 1.5 },
      { kind: 'crate', shadow: [650, 430, 90, 30], scale: 1.5 },
    ],
    sparks: [],
    star: [275, 246],
  },
  {
    /* One book for two locks, so its print has to stay on one of them. */
    id: 'reminder',
    mood: 'evening',
    lamp: [480, 110],
    area: [280, 80, 680, 160],
    paint: [300, 150, 360, 130],
    ledges: [
      [20, 440, 200, 24],
      [760, 440, 180, 24],
    ],
    start: [50, 440],
    door: [880, 440],
    things: [
      { kind: 'crate', shadow: [420, 440, 110, 34], scale: 1.8 },
      { kind: 'book', shadow: [440, 185, 80, 56], scale: 1.6 },
    ],
    sparks: [],
    locks: [
      [370, 215],
      [590, 215],
    ],
    star: [590, 285],
  },
  {
    /* Silk tears after a second, but its print stays for three. */
    id: 'fabric',
    mood: 'morning',
    lamp: [560, 110],
    area: [280, 100, 680, 120],
    paint: [330, 330, 200, 160],
    ledges: [
      [20, 430, 170, 24],
      [850, 400, 100, 24],
    ],
    start: [50, 430],
    door: [900, 400],
    things: [
      { kind: 'silk', shadow: [280, 430, 100, 18], scale: 1.5 },
      { kind: 'crate', shadow: [700, 430, 90, 30], scale: 1.5 },
    ],
    sparks: [],
    star: [745, 275],
  },
  {
    /* Like the first scene of the act, but upwards. */
    id: 'storeys',
    mood: 'forest',
    lamp: [480, 90],
    area: [460, 80, 500, 320],
    paint: [350, 330, 220, 170],
    ledges: [
      [20, 480, 280, 24],
      [640, 90, 200, 24],
    ],
    start: [50, 480],
    door: [760, 90],
    things: [
      { kind: 'crate', shadow: [370, 475, 110, 28], scale: 1.5 },
      { kind: 'book', shadow: [480, 265, 110, 28], scale: 1.5 },
    ],
    sparks: [],
    star: [200, 330],
  },
  {
    /* Only the thorns reach the lock, and then they are in front of the door. The paint is so high up that
       their print leaves the way free. */
    id: 'burrs',
    mood: 'morning',
    lamp: [480, 110],
    area: [320, 100, 640, 120],
    paint: [780, 170, 160, 110],
    ledges: [
      [20, 450, 700, 24],
      [780, 370, 160, 24],
    ],
    start: [50, 450],
    door: [850, 370],
    things: [{ kind: 'thorns', shadow: [610, 200, 110, 160], scale: 2.25 }],
    sparks: [],
    locks: [[895, 225]],
    star: [925, 245],
  },
  {
    /* Both swing in step, and the lamp can hardly move them. It is only there to leave prints. */
    id: 'snapshot',
    mood: 'night',
    lamp: [480, 110],
    area: [470, 100, 490, 120],
    paint: [350, 300, 200, 190],
    ledges: [
      [20, 440, 150, 24],
      [890, 420, 60, 24],
    ],
    start: [50, 440],
    door: [920, 420],
    things: [
      { kind: 'crate', shadow: [290, 440, 80, 28], scale: 1.7, swing: { way: 90, seconds: 4 } },
      { kind: 'book', shadow: [690, 440, 80, 28], scale: 1.7, swing: { way: 90, seconds: 4 } },
    ],
    sparks: [],
    star: [700, 280],
  },
  {
    /* The two shadows reach the outer locks at the same time, and the one in the middle needs their print. */
    id: 'double',
    mood: 'forest',
    mirror: 480,
    lamp: [500, 110],
    area: [480, 90, 640, 170],
    paint: [380, 180, 200, 110],
    ledges: [
      [20, 450, 330, 24],
      [790, 450, 150, 24],
    ],
    start: [50, 450],
    door: [880, 450],
    things: [
      { kind: 'crate', shadow: [417, 450, 90, 30], scale: 1.9, mirrored: true },
      { kind: 'book', shadow: [432, 200, 80, 60], scale: 1.8, mirrored: true },
    ],
    sparks: [],
    locks: [
      [360, 230],
      [600, 230],
      [480, 230],
    ],
    star: [585, 295],
  },
  {
    /* There and back again. Both shadows have to leave a print, one for each way. */
    id: 'errand',
    mood: 'evening',
    lamp: [580, 110],
    area: [280, 100, 680, 120],
    paint: [330, 330, 370, 160],
    ledges: [[20, 430, 150, 24]],
    start: [50, 430],
    door: [120, 430],
    things: [
      { kind: 'book', shadow: [230, 430, 90, 30], scale: 1.5 },
      { kind: 'crate', shadow: [650, 430, 90, 30], scale: 1.5 },
    ],
    sparks: [[890, 330]],
    star: [934, 335],
  },
  {
    /* Two storeys at a stretch, so the first print fades while the figure is already waiting on the second. */
    id: 'attic',
    mood: 'morning',
    lamp: [480, 90],
    area: [460, 80, 500, 320],
    paint: [330, 240, 330, 260],
    ledges: [
      [20, 490, 260, 24],
      [140, 105, 170, 24],
    ],
    start: [50, 490],
    door: [210, 105],
    things: [
      { kind: 'crate', shadow: [340, 485, 120, 24], scale: 1.3 },
      { kind: 'book', shadow: [470, 331, 120, 24], scale: 1.3 },
      { kind: 'crate', shadow: [350, 177, 110, 24], scale: 1.3 },
    ],
    sparks: [],
    star: [620, 190],
  },
  {
    /* The lamp has to be low for the way up. At the door, the crate is needed for both locks, one after the
       other, and the thorns come down with it. */
    id: 'darkroom',
    mood: 'night',
    lamp: [480, 90],
    area: [440, 80, 520, 320],
    paint: [300, 330, 270, 170],
    ledges: [
      [20, 480, 230, 24],
      [680, 100, 250, 24],
    ],
    start: [50, 480],
    door: [880, 100],
    things: [
      { kind: 'crate', shadow: [320, 475, 120, 30], scale: 1.5 },
      { kind: 'silk', shadow: [500, 268, 130, 18], scale: 1.5 },
      { kind: 'thorns', shadow: [710, 30, 44, 80], scale: 1.8 },
    ],
    sparks: [[200, 300]],
    locks: [
      [380, 490],
      [380, 385],
    ],
    star: [158, 262],
  },
  {
    /* The crate has to be lifted first, and it sinks again while the lamp takes the figure to the door. */
    id: 'weights',
    mood: 'evening',
    lamp: [560, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 400, 130, 24],
      [330, 420, 100, 24],
      [810, 290, 130, 24],
    ],
    start: [50, 400],
    door: [880, 290],
    things: [
      { kind: 'book', shadow: [190, 420, 110, 32], scale: 1.8 },
      { kind: 'crate', shadow: [520, 420, 110, 32], scale: 1.8 },
    ],
    weights: [{ pair: [0, 1], rise: 50, sink: 50 }],
    sparks: [],
    star: [245, 205],
  },
  {
    /* Whoever rides down on the crate lifts the thorns out of the way. */
    id: 'ballast',
    mood: 'forest',
    lamp: [560, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 420, 190, 24],
      [600, 440, 340, 24],
    ],
    start: [50, 420],
    door: [885, 440],
    things: [
      { kind: 'crate', shadow: [250, 400, 110, 32], scale: 1.8 },
      { kind: 'thorns', shadow: [690, 300, 50, 135], scale: 1.6 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 55 }],
    sparks: [],
    star: [475, 270],
  },
  {
    /* The second crate only covers the lock at the right height. */
    id: 'scales',
    mood: 'morning',
    lamp: [520, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 420, 150, 24],
      [380, 400, 560, 24],
    ],
    start: [50, 420],
    door: [885, 400],
    things: [
      { kind: 'crate', shadow: [200, 400, 110, 36], scale: 1.8 },
      { kind: 'crate', shadow: [560, 405, 110, 40], scale: 1.8 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 55 }],
    sparks: [],
    locks: [[730, 355]],
    star: [620, 190],
  },
  {
    /* The silk tears before the crate is high enough, so the figure has to get onto it twice. */
    id: 'thread',
    mood: 'night',
    lamp: [600, 110],
    area: [400, 104, 640, 118],
    ledges: [
      [20, 470, 400, 24],
      [810, 300, 130, 24],
    ],
    start: [50, 470],
    door: [880, 300],
    things: [
      { kind: 'silk', shadow: [190, 375, 130, 18], scale: 1.8 },
      { kind: 'crate', shadow: [500, 470, 110, 32], scale: 1.8 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 75 }],
    sparks: [],
    star: [90, 250],
  },
  {
    /* The longer the figure stays on the crate, the higher the thorns rise into its way. */
    id: 'light',
    mood: 'forest',
    lamp: [520, 110],
    area: [340, 104, 640, 118],
    ledges: [
      [20, 400, 150, 24],
      [780, 420, 160, 24],
    ],
    start: [50, 400],
    door: [890, 420],
    things: [
      { kind: 'crate', shadow: [330, 390, 120, 32], scale: 2 },
      { kind: 'thorns', shadow: [690, 470, 60, 40], scale: 1.7 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 60 }],
    sparks: [],
    star: [560, 250],
  },
  {
    /* The same length of thread, but the crate hangs further from the wall, so its shadow moves much further. */
    id: 'gears',
    mood: 'evening',
    lamp: [500, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 420, 150, 24],
      [340, 400, 90, 24],
      [810, 240, 130, 24],
    ],
    start: [50, 420],
    door: [885, 240],
    things: [
      { kind: 'book', shadow: [200, 390, 110, 28], scale: 1.3 },
      { kind: 'crate', shadow: [500, 460, 110, 36], scale: 2.2 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 70 }],
    sparks: [],
    star: [600, 175],
  },
  {
    /* Both shadows of the crate rise with the book, one for each spark. */
    id: 'wings',
    mood: 'morning',
    mirror: 480,
    lamp: [520, 110],
    area: [480, 104, 700, 118],
    ledges: [[380, 470, 200, 24]],
    start: [400, 470],
    door: [480, 470],
    things: [
      { kind: 'book', shadow: [245, 440, 110, 28], scale: 1.4 },
      { kind: 'crate', shadow: [393, 460, 110, 30], scale: 1.8, mirrored: true },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 60 }],
    sparks: [
      [230, 270],
      [730, 270],
    ],
    star: [480, 240],
  },
  {
    /* Instead of a fixed ledge, a pendulum hangs between the weights. */
    id: 'pace',
    mood: 'night',
    lamp: [560, 110],
    area: [400, 104, 620, 118],
    ledges: [
      [20, 400, 130, 24],
      [810, 290, 130, 24],
    ],
    start: [50, 400],
    door: [880, 290],
    things: [
      { kind: 'book', shadow: [190, 420, 110, 32], scale: 1.8 },
      { kind: 'crate', shadow: [520, 420, 110, 32], scale: 1.8 },
      { kind: 'crate', shadow: [350, 430, 90, 26], scale: 1.3, swing: { way: 50, seconds: 3.6 } },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 50 }],
    sparks: [],
    star: [600, 205],
  },
  {
    /* Two threads across each other, and nothing in between that stays where it is. */
    id: 'chain',
    mood: 'evening',
    lamp: [520, 110],
    area: [440, 104, 620, 118],
    ledges: [
      [20, 420, 110, 24],
      [850, 290, 100, 24],
    ],
    start: [50, 420],
    door: [905, 290],
    things: [
      { kind: 'book', shadow: [160, 410, 100, 30], scale: 1.8 },
      { kind: 'crate', shadow: [310, 410, 100, 30], scale: 1.8 },
      { kind: 'book', shadow: [460, 420, 100, 30], scale: 1.8 },
      { kind: 'crate', shadow: [600, 430, 100, 30], scale: 1.8 },
    ],
    weights: [
      { pair: [0, 2], rise: 0, sink: 50 },
      { pair: [1, 3], rise: 0, sink: 50 },
    ],
    sparks: [],
    star: [510, 200],
  },
  {
    /* The book lifts the crate and covers the lock, the silk lifts the thorns at the door. */
    id: 'balance',
    mood: 'night',
    lamp: [520, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 430, 130, 24],
      [360, 430, 90, 24],
      [790, 270, 150, 24],
    ],
    start: [50, 430],
    door: [900, 270],
    things: [
      { kind: 'book', shadow: [190, 420, 110, 46], scale: 1.8 },
      { kind: 'crate', shadow: [520, 435, 110, 32], scale: 1.8 },
      { kind: 'silk', shadow: [340, 335, 110, 18], scale: 1.5 },
      { kind: 'thorns', shadow: [830, 160, 40, 110], scale: 1.8 },
    ],
    weights: [
      { pair: [0, 1], rise: 0, sink: 55 },
      { pair: [2, 3], rise: 0, sink: 45 },
    ],
    sparks: [],
    locks: [[245, 505]],
    star: [410, 215],
  },
  {
    /* No way around the candles on the left: the lamp has to rest while the figure jumps over the hole. The large
       one can be passed above. */
    id: 'candles',
    mood: 'night',
    lamp: [650, 90],
    area: [240, 80, 660, 200],
    ledges: [
      [20, 440, 130, 24],
      [800, 440, 140, 24],
    ],
    start: [50, 440],
    door: [885, 440],
    things: [{ kind: 'crate', shadow: [165, 440, 200, 28], scale: 2 }],
    sparks: [],
    candles: [
      [410, 440, 38],
      [410, 380, 38],
      [410, 320, 38],
      [640, 440, 62],
    ],
    star: [410, 190],
  },
  {
    /* The way up. At every height, a candle lights the other side of the crate. */
    id: 'chandelier',
    mood: 'morning',
    lamp: [480, 80],
    area: [472, 70, 488, 385],
    ledges: [
      [150, 480, 170, 24],
      [640, 130, 200, 24],
    ],
    start: [180, 480],
    door: [780, 130],
    things: [{ kind: 'crate', shadow: [360, 480, 240, 28], scale: 2.2 }],
    sparks: [],
    candles: [
      [430, 400, 55],
      [548, 255, 60],
      [430, 110, 45],
    ],
    star: [210, 270],
  },
  {
    /* After the first jump, the figure stands on the wrong side for the second candle and has to walk back. */
    id: 'lights',
    mood: 'forest',
    lamp: [660, 100],
    area: [220, 90, 680, 110],
    ledges: [
      [20, 430, 120, 24],
      [810, 430, 130, 24],
    ],
    start: [40, 430],
    door: [885, 430],
    things: [{ kind: 'crate', shadow: [160, 430, 170, 28], scale: 2 }],
    sparks: [],
    candles: [
      [380, 430, 34],
      [600, 430, 34],
    ],
    star: [330, 288],
  },
  {
    /* The thorns are too high to jump over. Only in the light is there a way through. */
    id: 'cleansed',
    mood: 'night',
    lamp: [560, 110],
    area: [240, 100, 640, 120],
    ledges: [[20, 430, 920, 24]],
    start: [50, 430],
    door: [885, 430],
    things: [
      { kind: 'thorns', shadow: [300, 210, 60, 220], scale: 2 },
      { kind: 'book', shadow: [740, 345, 90, 26], scale: 1.5 },
    ],
    sparks: [],
    candles: [[560, 372, 82]],
    star: [650, 210],
  },
  {
    /* The thorns differ in speed, so only one of them is in its light at a time. In between, there is room to wait. */
    id: 'sentries',
    mood: 'forest',
    lamp: [600, 110],
    area: [300, 100, 680, 120],
    ledges: [
      [20, 430, 920, 24],
      [455, 345, 90, 20],
    ],
    start: [40, 430],
    door: [890, 430],
    things: [
      { kind: 'thorns', shadow: [230, 200, 50, 230], scale: 1.6 },
      { kind: 'thorns', shadow: [500, 200, 50, 230], scale: 2.2 },
    ],
    sparks: [],
    candles: [
      [375, 372, 78],
      [625, 372, 78],
    ],
    star: [500, 225],
  },
  {
    /* No time to move the lamp on silk. It has to be low before the figure sets off, so that both hang above the light. */
    id: 'veils',
    mood: 'morning',
    lamp: [560, 90],
    area: [340, 80, 640, 240],
    ledges: [
      [20, 430, 180, 24],
      [710, 430, 230, 24],
    ],
    start: [50, 430],
    door: [885, 430],
    things: [
      { kind: 'silk', shadow: [260, 430, 120, 18], scale: 1.4 },
      { kind: 'silk', shadow: [400, 450, 120, 18], scale: 2 },
    ],
    sparks: [],
    candles: [
      [340, 425, 48],
      [560, 425, 48],
    ],
    star: [570, 195],
  },
  {
    /* The hole wanders by itself, and the lamp moves the swing on. */
    id: 'flicker',
    mood: 'night',
    lamp: [600, 110],
    area: [380, 100, 620, 120],
    ledges: [
      [20, 430, 170, 24],
      [800, 430, 140, 24],
    ],
    start: [50, 430],
    door: [885, 430],
    things: [
      { kind: 'crate', shadow: [250, 430, 190, 28], scale: 1.8, swing: { way: 80, seconds: 5 } },
    ],
    sparks: [],
    candles: [[480, 430, 40]],
    star: [700, 262],
  },
  {
    /* The book sinks into the light, so only its left end carries all the way down. */
    id: 'descent',
    mood: 'evening',
    lamp: [560, 110],
    area: [380, 104, 640, 118],
    ledges: [
      [20, 400, 130, 24],
      [375, 420, 95, 24],
      [810, 290, 130, 24],
    ],
    start: [50, 400],
    door: [880, 290],
    things: [
      { kind: 'book', shadow: [175, 420, 170, 32], scale: 1.8 },
      { kind: 'crate', shadow: [500, 420, 130, 32], scale: 1.8 },
    ],
    weights: [{ pair: [0, 1], rise: 0, sink: 50 }],
    sparks: [],
    candles: [
      [305, 490, 50],
      [640, 350, 34],
    ],
    star: [410, 230],
  },
  {
    /* On the left, there is a hole to jump over, and on the right, the crate has to stay above the light. */
    id: 'sconces',
    mood: 'morning',
    mirror: 480,
    lamp: [500, 110],
    area: [480, 80, 720, 300],
    ledges: [[390, 480, 180, 24]],
    start: [430, 480],
    door: [530, 480],
    things: [{ kind: 'crate', shadow: [385, 440, 150, 28], scale: 1.9, mirrored: true }],
    sparks: [
      [170, 170],
      [790, 170],
    ],
    candles: [
      [320, 440, 42],
      [320, 370, 42],
      [320, 300, 42],
      [650, 420, 70],
    ],
    star: [150, 420],
  },
  {
    /* At the door, the lamp has to go back: the thorns into the light, and the crate onto the lock. */
    id: 'festival',
    mood: 'night',
    lamp: [650, 90],
    area: [260, 80, 660, 330],
    ledges: [
      [20, 470, 130, 24],
      [700, 250, 240, 24],
    ],
    start: [50, 470],
    door: [900, 250],
    things: [
      { kind: 'crate', shadow: [165, 470, 190, 28], scale: 2 },
      { kind: 'thorns', shadow: [790, 130, 40, 120], scale: 1.15 },
    ],
    sparks: [[230, 170]],
    locks: [[250, 484]],
    candles: [
      [420, 470, 40],
      [420, 405, 40],
      [420, 340, 40],
      [420, 275, 40],
      [812, 190, 66],
    ],
    star: [60, 140],
  },
  {
    /* Far from the lamp, the crate is short, slow and out of reach. Close to it, its shadow is a bridge. */
    id: 'rails',
    mood: 'evening',
    lamp: [500, 100],
    area: [400, 80, 600, 150],
    ledges: [
      [20, 440, 180, 24],
      [790, 440, 150, 24],
    ],
    start: [40, 440],
    door: [880, 440],
    things: [{ kind: 'crate', shadow: [422, 270, 104, 26], scale: 1.3, rail: 2.6 }],
    plates: [{ at: [130, 440], moves: [0] }],
    sparks: [],
    star: [474, 150],
  },
  {
    /* The lamp hangs at the height of the floor, so shadows grow upwards. Only the small thorns can be jumped over. */
    id: 'footlights',
    mood: 'forest',
    lamp: [270, 420],
    area: [250, 404, 350, 422],
    ledges: [
      [20, 430, 420, 24],
      [850, 430, 90, 24],
    ],
    start: [30, 430],
    door: [900, 430],
    things: [
      { kind: 'thorns', shadow: [327, 285, 66, 150], scale: 3, rail: 1.1 },
      { kind: 'book', shadow: [625, 430, 110, 28], scale: 2 },
    ],
    plates: [{ at: [100, 430], moves: [0] }],
    sparks: [],
    star: [590, 280],
  },
  {
    /* The crate has to be large to get to the middle, and small and high to get up to the door. The second plate
       also makes the thorns small enough to jump over. */
    id: 'sizes',
    mood: 'night',
    lamp: [640, 110],
    area: [640, 105, 740, 170],
    ledges: [
      [20, 440, 135, 24],
      [345, 350, 125, 20],
      [630, 180, 310, 24],
    ],
    start: [40, 440],
    door: [905, 180],
    things: [
      { kind: 'crate', shadow: [484, 260, 112, 26], scale: 1.25, rail: 2.4 },
      { kind: 'thorns', shadow: [773, 106, 114, 144], scale: 2.2, rail: 1.1 },
    ],
    plates: [
      { at: [100, 440], moves: [0] },
      { at: [415, 350], moves: [0, 1] },
    ],
    sparks: [],
    star: [250, 215],
  },
  {
    /* Only the second plate helps. The first one also takes the crate away, so it has to be jumped over. */
    id: 'skip',
    mood: 'morning',
    lamp: [500, 100],
    area: [440, 90, 560, 110],
    ledges: [
      [20, 430, 260, 24],
      [840, 430, 100, 24],
    ],
    start: [30, 430],
    door: [905, 430],
    things: [
      { kind: 'crate', shadow: [452, 430, 216, 40], scale: 2.4, rail: 1.3 },
      { kind: 'thorns', shadow: [766, 172, 60, 252], scale: 2.4, rail: 1.2 },
    ],
    plates: [
      { at: [130, 430], moves: [0, 1] },
      { at: [230, 430], moves: [1] },
    ],
    sparks: [],
    star: [480, 275],
  },
  {
    /* One plate moves both, so there is always only one bridge. */
    id: 'swap',
    mood: 'evening',
    lamp: [420, 100],
    area: [420, 90, 540, 110],
    ledges: [
      [20, 430, 150, 24],
      [400, 430, 130, 24],
      [800, 430, 140, 24],
    ],
    start: [40, 430],
    door: [890, 430],
    things: [
      { kind: 'book', shadow: [374, 446, 110, 30], scale: 2.2, rail: 1.25 },
      { kind: 'crate', shadow: [525, 294, 62, 18], scale: 1.25, rail: 2.2 },
    ],
    plates: [{ at: [465, 430], moves: [0, 1] }],
    sparks: [],
    star: [430, 190],
  },
  {
    /* The small crate is the way across, but only the large one covers both locks. */
    id: 'cover',
    mood: 'night',
    lamp: [600, 100],
    area: [300, 90, 600, 120],
    ledges: [
      [20, 370, 210, 24],
      [650, 290, 290, 24],
    ],
    start: [50, 370],
    door: [890, 290],
    things: [{ kind: 'crate', shadow: [330, 295, 104, 26], scale: 1.3, rail: 2.5 }],
    plates: [{ at: [730, 290], moves: [0] }],
    sparks: [],
    locks: [
      [365, 495],
      [495, 495],
    ],
    star: [270, 165],
  },
  {
    /* Both cloths are too high at first. No time to move the lamp on them, so it has to be right before. */
    id: 'sails',
    mood: 'forest',
    lamp: [560, 100],
    area: [400, 90, 560, 110],
    ledges: [
      [20, 430, 170, 24],
      [720, 430, 220, 24],
    ],
    start: [40, 430],
    door: [890, 430],
    things: [
      { kind: 'silk', shadow: [370, 298, 96, 14], scale: 1.2, rail: 2 },
      { kind: 'silk', shadow: [458, 252, 84, 12], scale: 1.2, rail: 2.6 },
    ],
    plates: [{ at: [120, 430], moves: [0, 1] }],
    sparks: [],
    star: [420, 170],
  },
  {
    /* Only the small thorns fit into the light, and only the large book reaches across. */
    id: 'fit',
    mood: 'night',
    lamp: [352, 100],
    area: [308, 95, 352, 105],
    ledges: [
      [20, 430, 420, 24],
      [800, 430, 140, 24],
    ],
    start: [30, 430],
    door: [890, 430],
    things: [
      { kind: 'thorns', shadow: [187, 316, 198, 492], scale: 3, rail: 1.4 },
      { kind: 'book', shadow: [413, 247, 50, 14], scale: 1.25, rail: 2.8 },
    ],
    plates: [{ at: [90, 430], moves: [0, 1] }],
    sparks: [],
    candles: [[330, 372, 75]],
    star: [330, 288],
  },
  {
    /* Large for the sparks at the sides, small for the way up to the door */
    id: 'twofold',
    mood: 'morning',
    mirror: 480,
    lamp: [500, 100],
    area: [480, 84, 700, 104],
    ledges: [
      [390, 440, 180, 24],
      [620, 365, 80, 20],
      [430, 205, 100, 20],
    ],
    start: [400, 440],
    door: [480, 205],
    things: [
      { kind: 'crate', shadow: [425, 292, 100, 26], scale: 1.25, rail: 2.2, mirrored: true },
    ],
    plates: [{ at: [480, 440], moves: [0] }],
    sparks: [
      [170, 330],
      [790, 330],
    ],
    star: [700, 190],
  },
  {
    /* The crate is needed large, small and large again. */
    id: 'transformation',
    mood: 'evening',
    lamp: [640, 110],
    area: [640, 105, 740, 170],
    ledges: [
      [20, 440, 135, 24],
      [345, 350, 125, 20],
      [630, 180, 310, 24],
    ],
    start: [40, 440],
    door: [905, 180],
    things: [
      { kind: 'crate', shadow: [484, 260, 112, 26], scale: 1.25, rail: 2.4 },
      { kind: 'thorns', shadow: [813, 106, 114, 144], scale: 2.2, rail: 1.1 },
    ],
    plates: [
      { at: [100, 440], moves: [0] },
      { at: [415, 350], moves: [0, 1] },
      { at: [670, 180], moves: [0] },
    ],
    sparks: [[250, 215]],
    locks: [[250, 425]],
    star: [60, 240],
  },
] as const satisfies readonly Plan[];

export type SceneId = (typeof SCENES)[number]['id'];
