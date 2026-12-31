/* The start of a way through every scene, which the prompter shows with a pale figure. It ends where the
   figure stands safely, and leaves the rest to the player.

   A way is a list of actions like ">^r2": where the figure walks (<, > or . for standing still), ^ for a jump,
   where the lamp goes (l, r, u, d or nothing), and how many times ACTION steps this takes. */
import type { Input, State } from './rules.ts';
import type { SceneId } from './scenes.ts';

export const WAYS: Record<SceneId, string> = {
  push: '>5 >^1 >4 >l3 .l2',
  lift: '>6 >^1 >7 .l2 .d4',
  tempo: '.d1 >4 >^1 >3 >l3 >^1 >5',
  thorns: '.d3 >5 >^1 >8',
  sparks: '.l3 .^l1 .d6',
  fan: '.u1 >3 >^1 >4 >^1 >1 .1 .l8',
  island: '.l5 >9 >^1 >5 .r9',
  dive: '>4 >^1 >5 >u3 >1',
  curtain: '>3 >^1 >5 .l6 .d2',
  finale: '>4 >^1 >2 .d6',
  keyhole: '>5 >^1 >3 >d2 >l2',
  silk: '.r1 >4 >^1 >8 >^1 >6',
  return: '.l1 >6 >^1 >4 >d5',
  pair: '>19 >^1 .d4',
  guard: '.u1 >14 >d2 >2',
  embers: '<^1 <5 <^1 <3 >2',
  relay: '>5 >^1 >6 >^1 .d5',
  gate: '>4 >^1 >5 .l6',
  patience: '>6 >^1 >4 >d3',
  encore: '>4 >^1 >3 .d4 .^d1 .d1 .3',
  pendulum: '>2 .16 >^1 >6 .l10',
  handover: '>3 .8 >^1 >4 .d5 .12',
  chime: '>6 >^1 >4 .l4 >2',
  scythe: '>3 .19 >5 >^1 >2 .10',
  trapeze: '.15 <^1 <2 .1 .r5 .1',
  gust: '.l5 .4 >5 >^1 >4 .1',
  ascent: '>2 .11 .r2 .2 >^1 >3 .d7',
  rope: '>3 >^1 >4 .20 .l5',
  echo: '>15 .8 >^1 >4 .d1',
  clockwork: '>1 .15 >^1 >4 .d5',
  mirror: '>4 .r3 >^1 >5 .l5 .^1 .6',
  detour: '>4 .r3 >^1 >5 .l3 >2 .r4',
  brambles: '>4 .r3 >^1 >5 .l3 >2 .r2',
  twins: '>12 .d2 .r2',
  cloth: '>3 .r5 >^1 >5 >^1 >3 .3',
  sides: '.^1 .6 .r5 .d3',
  reversed: '<4 .l3 <^1 <5 .r3',
  pincer: '>4 .r2 >^1 >5 .d6',
  unison: '>3 .r4 .15 >1 >^1 >4 .1',
  hall: '>4 .r3 >^1 >4 .1 .d5',
  afterglow: '>3 >^1 >3 .3 .l9 .3 .r7',
  reminder: '.r3 >5 >^1 >6 .l9',
  fabric: '>4 >^1 >4 .1 .l3',
  storeys: '>7 >^1 >4 .1 .d6 .3 .u2',
  burrs: '>17 .2 .l3 .3 .r3',
  snapshot: '>3 .7 >^1 >4 .2',
  double: '>8 >^1 >5',
  errand: '>3 >^1 >3 .3 .l9 .3 .r7',
  attic: '>7 >^1 >3 .1 .d6',
  darkroom: '>5 >^1 >4 .1 .d6',
  weights: '>1 >^1 >4 .13 >^1 >3 .r2',
  ballast: '>3 >^1 >4 .8',
  scales: '>2 >^1 >4 .6',
  thread: '>3 >^1 >4 .12',
  light: '.r2 >3 >^1 >5 >l1',
  gears: '>2 >^1 >5 .10',
  wings: '<^1 <3 .10',
  pace: '>1 >^1 >4 .6',
  chain: '>1 >^1 >4 .4',
  balance: '>1 >^1 >4 .15 >^1 >3 .1',
  candles: '>5 .l3 >^1 >3 .3',
  chandelier: '>5 >^1 >5 .d2',
  lights: '>5 .l3 >^1 >3 .3',
  cleansed: '.l5 >8',
  sentries: '.l5 >14',
  veils: '.d3 .l2 >4',
  flicker: '>4 .2 >^1 >4 .2',
  descent: '>^1 >4 .9',
  sconces: '.^1 .6 .d4',
  festival: '>2 >^1 >3 .d3',
  rails: '>4 .11 >^1 >6 .2',
  footlights: '>2 .11 >4',
  sizes: '>3 .11 .r3 >^1 >4 .1',
  skip: '>1 >^1 >5 .8',
  swap: '.r3 >3 >^1 >5 .2',
  cover: '>5 >^1 >5 .1 .l7',
  sails: '>2 .11 .l2',
  fit: '>2 .11 .l1 >4',
  twofold: '>2 .11',
  transformation: '>3 .11 .r3 >^1 >4 .1',
};

/* Every action lasts this many steps */
export const ACTION = 8;

export interface Action {
  walk: -1 | 0 | 1;
  jump: boolean;
  /* Direction of the lamp, as with the arrow keys */
  lamp: readonly [number, number];
}

const WALK = { '<': -1, '.': 0, '>': 1 } as const;
const LAMP = { '': [0, 0], l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] } as const;

export function readWay(way: string): Action[] {
  return way.split(' ').flatMap((part) => {
    const [, walk, jump, lamp, times] = /^([<.>])(\^?)([lrud]?)(\d+)$/.exec(part) ?? [];
    if (!walk) throw new Error(`Not an action: ${part}`);
    return Array.from({ length: Number(times) }, (_, i) => ({
      walk: WALK[walk as keyof typeof WALK],
      jump: !!jump && i === 0,
      lamp: LAMP[lamp as keyof typeof LAMP],
    }));
  });
}

/* What the keys do in src/game.ts. step: how many steps of this action have already passed. */
export const inputFor = ({ walk, jump, lamp }: Action, state: State, step: number): Input => ({
  walk,
  jump: jump && step === 0,
  lampX: state.lampX + lamp[0] * 40,
  lampY: state.lampY + lamp[1] * 40,
});
