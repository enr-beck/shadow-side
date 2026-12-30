/* The sound at the end of a scene, calculated as samples for both ears: the music box runs up the scale,
   and at the end of an act the audience applauds as well. Takes a moment, so src/finale-worker.ts does it. */
export type Finale = 'solved' | 'act';
export type Ears = [left: Float32Array<ArrayBuffer>, right: Float32Array<ArrayBuffer>];

export const FINALE_RATE = 44100;
const RATE = FINALE_RATE;
const SECONDS: Record<Finale, number> = { solved: 1.8, act: 4 };
/* What rings on in the room afterwards */
const TAIL = 1.4;
const PEAK = 0.6;

/* Always the same audience */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
type Dice = () => number;

const add = (side: Float32Array, i: number, value: number) => {
  side[i] = (side[i] ?? 0) + value;
};
const highest = (ears: Ears) =>
  ears.reduce((max, side) => side.reduce((m, value) => Math.max(m, Math.abs(value)), max), 0);
const silence = (seconds: number): Ears => {
  const length = Math.ceil(seconds * RATE);
  return [new Float32Array(length), new Float32Array(length)];
};

interface Clap {
  /* Tone of the hollow between the hands */
  hertz: number;
  loud: number;
  fade: number;
  /* From 0 on the left to 1 on the right */
  seat: number;
}
/* A very short burst of noise that rings between the hands */
function clap([left, right]: Ears, at: number, { hertz, loud, fade, seat }: Clap, random: Dice) {
  const from = Math.round(at * RATE);
  const end = Math.min(left.length - from, Math.round(fade * 7 * RATE));
  const pitch = 2 * Math.sin((Math.PI * hertz) / RATE);
  const toLeft = Math.cos((seat * Math.PI) / 2) * loud;
  const toRight = Math.sin((seat * Math.PI) / 2) * loud;
  let low = 0;
  let band = 0;
  let last = 0;
  for (let i = 0; i < end; i++) {
    const t = i / RATE;
    const noise = (random() * 2 - 1) * Math.min(1, t / 0.0004) * Math.exp(-t / fade);
    band += pitch * (noise - low - band / 1.5);
    low += pitch * band;
    const value = band + (noise - last) * 0.25 * Math.exp(-t / 0.003);
    last = noise;
    add(left, from + i, value * toLeft);
    add(right, from + i, value * toRight);
  }
}

/* Everybody claps at their own steady pace, with their own hands and from their own seat */
function applaud(ears: Ears, start: number, seconds: number) {
  const random = dice(7);
  for (let person = 0; person < 90; person++) {
    const pace = 3.1 + random() * 1.7;
    const hertz = 750 * 3.2 ** random();
    const near = 0.12 + 0.88 * random();
    const seat = 0.12 + random() * 0.76;
    const first = start + 0.05 + random() ** 1.6 * seconds * 0.3;
    const end = start + seconds * (0.62 + random() * 0.38);
    for (let at = first; at < end; at += (1 + (random() - 0.5) * 0.16) / pace) {
      /* The last claps get weaker */
      const tired = Math.min(1, 0.45 + (0.55 * (end - at)) / 0.7);
      const hands = {
        hertz: hertz * (0.95 + random() * 0.1),
        fade: 0.007 * (0.8 + random() * 0.5),
        loud: near * tired * (0.7 + random() * 0.5),
        seat,
      };
      clap(ears, at, hands, random);
    }
  }
}

/* One tooth of the music box */
function pluck(
  [left, right]: Ears,
  at: number,
  step: number,
  loud: number,
  fade: number,
  seat: number,
) {
  const from = Math.round(at * RATE);
  const end = Math.min(left.length - from, fade * 5 * RATE);
  const speed = 2 * Math.PI * 523.25 * 2 ** (step / 12);
  for (let i = 0; i < end; i++) {
    const t = i / RATE;
    const value =
      loud *
      Math.min(1, t / 0.002) *
      (Math.sin(speed * t) * Math.exp(-t / fade) +
        0.22 * Math.sin(speed * 3 * t) * Math.exp((-t * 3) / fade) +
        0.12 * Math.sin(speed * 6.2 * t) * Math.exp((-t * 12) / fade));
    add(left, from + i, value * (1 - seat));
    add(right, from + i, value * seat);
  }
}

/* Runs up in half tones above C, and the chord after the last one */
const RUNS: Record<Finale, { pause: number; runs: number[][] }> = {
  solved: { pause: 0.075, runs: [[0, 4, 7, 12, 16, 19, 24]] },
  act: {
    pause: 0.1,
    runs: [
      [0, 4, 7, 12, 16],
      [5, 9, 12, 17, 21],
      [0, 4, 7, 12, 16, 19, 24],
    ],
  },
};
const CHORD = [0, 7, 12, 16, 24];
function flourish(ears: Ears, finale: Finale) {
  const { pause, runs } = RUNS[finale];
  let at = 0.02;
  for (const run of runs)
    for (const [i, step] of run.entries()) {
      pluck(ears, at, step, 0.35, 0.35, 0.3 + i * 0.06);
      at += pause;
    }
  at += 0.06;
  for (const [i, step] of CHORD.entries())
    pluck(ears, at + i * 0.018, step, 0.4, 0.7, 0.3 + i * 0.1);
}

/* The room: four echoes that repeat, and two that blur them. wet: its share, decay: seconds until silence */
function room(ears: Ears, wet: number, decay: number) {
  for (const [ear, dry] of ears.entries()) {
    const echo = new Float32Array(dry.length);
    for (const time of [0.0297, 0.0371, 0.0411, 0.0437]) {
      const line = new Float32Array(Math.round((time + ear * 0.0007) * RATE));
      const back = 10 ** ((-3 * time) / decay);
      let soft = 0;
      for (const [i, value] of dry.entries()) {
        const old = line[i % line.length] ?? 0;
        soft += (old - soft) * 0.45;
        line[i % line.length] = value + soft * back;
        add(echo, i, old * 0.25);
      }
    }
    for (const time of [0.005, 0.0017]) {
      const line = new Float32Array(Math.round(time * RATE));
      for (const [i, value] of echo.entries()) {
        const old = line[i % line.length] ?? 0;
        const blurred = value + old * 0.7;
        line[i % line.length] = blurred;
        echo[i] = old - blurred * 0.7;
      }
    }
    for (const [i, value] of dry.entries()) dry[i] = value * (1 - wet) + (echo[i] ?? 0) * wet * 1.6;
  }
}

export function buildFinale(finale: Finale): Ears {
  const seconds = SECONDS[finale];
  const ears = silence(seconds + TAIL);
  flourish(ears, finale);
  if (finale === 'act') {
    const hall = silence(seconds + TAIL);
    applaud(hall, 0.4, seconds - 0.4);
    /* The applause is a little louder than the music box */
    const bells = 0.6 / highest(ears);
    const hands = 1.1 / highest(hall);
    for (const ear of [0, 1] as const)
      for (const [i, value] of hall[ear].entries())
        ears[ear][i] = (ears[ear][i] ?? 0) * bells + value * hands;
    room(ears, 0.35, 1.3);
  } else room(ears, 0.25, 1.2);

  const level = PEAK / highest(ears);
  for (const side of ears)
    for (const [i, value] of side.entries())
      side[i] = value * level * Math.min(1, (side.length - i) / (0.3 * RATE));
  return ears;
}
