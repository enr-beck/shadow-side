/* The small pictures on the buttons of the start screen. Those of the acts are tiny scenes, drawn like all others, so a
   new act only needs a plan here. They only show this part of the stage, and whatever is outside of it is hidden. */
import { arrange, buildPicture, calm } from './picture.ts';
import { begin, readScene, type State } from './rules.ts';
import type { Plan } from './scenes.ts';

const VIEW = '330 0 300 150';
const OUTSIDE = [2000, 0] as const;

interface Poster {
  plan: Partial<Plan>;
  /* What has already happened, for example how far a weight has sunk */
  state?: Partial<State>;
}
/* In the order of the acts */
export const POSTERS: readonly Poster[] = [
  {
    plan: {
      lamp: [395, 30],
      start: [508, 112],
      things: [{ kind: 'crate', shadow: [460, 112, 120, 24], scale: 2.2 }],
    },
  },
  {
    plan: {
      mood: 'forest',
      lamp: [480, 30],
      things: [{ kind: 'book', shadow: [385, 62, 80, 30], scale: 2 }],
      locks: [
        [425, 77],
        [500, 77],
      ],
      door: [575, 125],
      ledges: [[530, 125, 90, 14]],
    },
  },
  {
    plan: {
      mood: 'night',
      lamp: [480, -40],
      start: [518, 96],
      things: [
        {
          kind: 'crate',
          shadow: [425, 112, 110, 22],
          scale: 1.5,
          swing: { way: 70, seconds: 4, passed: 0.13 },
        },
      ],
    },
  },
  {
    plan: {
      mood: 'morning',
      lamp: [405, 40],
      area: [380, 38, 480, 38],
      mirror: 480,
      things: [{ kind: 'book', shadow: [500, 122, 80, 20], scale: 1.8, mirrored: true }],
    },
  },
  {
    plan: {
      lamp: [365, 28],
      paint: [375, 45, 210, 90],
      start: [418, 88],
      things: [{ kind: 'book', shadow: [500, 88, 80, 24], scale: 1.4 }],
    },
    state: { prints: [{ x: 390, y: 88, w: 80, h: 24, age: 0 }, null, null] },
  },
  {
    plan: {
      mood: 'forest',
      lamp: [480, -30],
      things: [
        { kind: 'crate', shadow: [350, 98, 80, 24], scale: 1.15 },
        { kind: 'book', shadow: [530, 98, 80, 24], scale: 1.15 },
      ],
      weights: [{ pair: [0, 1], rise: 0, sink: 40 }],
    },
    state: { sunk: [16] },
  },
  {
    plan: {
      mood: 'night',
      lamp: [480, -80],
      candles: [[480, 84, 46]],
      things: [{ kind: 'crate', shadow: [365, 96, 230, 26], scale: 3 }],
    },
  },
  {
    plan: {
      mood: 'morning',
      lamp: [415, 35],
      ledges: [[340, 118, 100, 14]],
      start: [383, 118],
      things: [{ kind: 'crate', shadow: [454, 75, 70, 14], scale: 1.3, rail: 2.4 }],
      plates: [{ at: [395, 118], moves: [0] }],
    },
    state: { slides: [{ at: 1, to: 1 }] },
  },
];

export function drawPoster(place: Element, act: number) {
  const poster = POSTERS[act];
  if (!poster) return;
  const plan: Plan = {
    id: `poster-${act}`,
    mood: 'evening',
    lamp: OUTSIDE,
    area: [0, 0, 0, 0],
    ledges: [],
    start: OUTSIDE,
    door: OUTSIDE,
    things: [],
    sparks: [],
    ...poster.plan,
  };
  const scene = readScene(plan);
  const parts = buildPicture(place, scene, plan.id);
  parts.svg.setAttribute('viewBox', VIEW);
  arrange(parts, scene, { ...begin(scene), ...poster.state }, calm());
}

/* The pips of a die, as places in a grid of three by three */
const PIPS = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8]];
/* A die made of paper. The random scenes have the one with five pips, and the levels count from one. */
export function die(pips: number) {
  const dots = (PIPS[pips - 1] ?? [])
    .map((i) => `<circle cx="${12 + (i % 3) * 12}" cy="${12 + Math.floor(i / 3) * 12}" r="4"/>`)
    .join('');
  return `<svg class="die" viewBox="-3 -3 58 60" aria-hidden="true"><g transform="rotate(-6 26 26) translate(2 1)"><rect class="edge" y="4" width="48" height="46" rx="9"/><rect class="face" width="48" height="46" rx="9"/>${dots}</g></svg>`;
}
