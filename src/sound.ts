/* Sounds and the music box. Everything is calculated here, there are no audio files. Browsers only allow
   sound after the first click or key, so nothing is prepared before the first scene is opened. */
import type { Finales } from './finale-worker.ts';
import { FINALE_RATE, type Finale } from './finale.ts';
import { MUSIC, noteToHertz, SECONDS_PER_BEAT } from './music.ts';
import type { Mood } from './scenes.ts';
import { load, save } from './store.ts';

export type Switch = 'sound' | 'music';
const LOUDNESS: Record<Switch, number> = { sound: 0.6, music: 0.3 };
/* The music box turns a little faster or slower in every mood */
const PACE: Record<Mood, number> = { evening: 1, forest: 1.122, night: 0.891, morning: 1.189 };
const RATE = 22050;

interface Desk {
  context: AudioContext;
  /* Volume of everything behind each switch */
  out: Record<Switch, GainNode>;
  noise: AudioBuffer;
  hum: GainNode;
  /* Calculated after the music, because a slow device would otherwise start the music much later */
  finales?: Promise<Record<Finale, AudioBuffer>>;
}
let desk: Desk | null = null;
let box: AudioBufferSourceNode | null = null;
/* What is heard at the end of a scene */
let finale: AudioBufferSourceNode | null = null;
let mood: Mood | null = null;
/* Whether a scene is on the screen */
let playing = false;

/* On, unless somebody has switched it off */
export const isOn = (which: Switch) => load(which) !== false;

export function toggle(which: Switch) {
  save(which, !isOn(which));
  if (!desk) return;
  desk.out[which].gain.setTargetAtTime(
    isOn(which) ? LOUDNESS[which] : 0,
    desk.context.currentTime,
    0.03,
  );
  void checkSound();
}

function buildFinales() {
  const worker = new Worker(new URL('./finale-worker.ts', import.meta.url), { type: 'module' });
  return new Promise<Record<Finale, AudioBuffer>>((resolve) => {
    worker.onmessage = ({ data }: MessageEvent<Finales>) => {
      worker.terminate();
      const buffer = (which: Finale) => {
        const [left, right] = data[which];
        const both = { length: left.length, numberOfChannels: 2, sampleRate: FINALE_RATE };
        const result = new AudioBuffer(both);
        result.copyToChannel(left, 0);
        result.copyToChannel(right, 1);
        return result;
      };
      resolve({ solved: buffer('solved'), act: buffer('act') });
    };
  });
}

function prepare(): Desk {
  const context = new AudioContext();
  const volume = (which: Switch) => {
    const gain = context.createGain();
    gain.gain.value = isOn(which) ? LOUDNESS[which] : 0;
    gain.connect(context.destination);
    return gain;
  };
  const out = { sound: volume('sound'), music: volume('music') };
  const noise = context.createBuffer(1, RATE, RATE);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  /* The hum of the lamp always runs and is only heard while the lamp moves */
  const hum = context.createGain();
  hum.gain.value = 0;
  hum.connect(out.sound);
  for (const [hertz, share] of [
    [98, 0.6],
    [196.6, 0.3],
    [295, 0.1],
  ] as const) {
    const tone = context.createOscillator();
    const part = context.createGain();
    tone.frequency.value = hertz;
    part.gain.value = share;
    tone.connect(part).connect(hum);
    tone.start();
  }
  return { context, out, noise, hum };
}

/* The whole piece is calculated once and then repeats by itself */
async function buildMusic() {
  const length = MUSIC.beats * SECONDS_PER_BEAT;
  const tail = 3;
  const studio = new OfflineAudioContext(1, Math.ceil((length + tail) * RATE), RATE);
  for (const { beat, note, loud } of MUSIC.notes) {
    const at = beat * SECONDS_PER_BEAT;
    /* The teeth of a music box: a clear tone, and a bright one that fades at once */
    for (const [times, share, fade] of [
      [1, 0.24, 1.6],
      [3, 0.05, 0.5],
      [6.2, 0.03, 0.12],
    ] as const) {
      const tone = studio.createOscillator();
      const gain = studio.createGain();
      tone.frequency.value = noteToHertz(note) * times;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(share * loud, at + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + fade);
      tone.connect(gain).connect(studio.destination);
      tone.start(at);
      tone.stop(at + fade);
    }
  }
  const rendered = (await studio.startRendering()).getChannelData(0);
  /* What still sounds after the end belongs to the beginning, so nobody hears where it repeats */
  const samples = rendered.slice(0, Math.round(length * RATE));
  for (let i = samples.length; i < rendered.length; i++)
    samples[i - samples.length] = (samples[i - samples.length] ?? 0) + (rendered[i] ?? 0);
  const buffer = new AudioBuffer({ length: samples.length, sampleRate: RATE });
  buffer.copyToChannel(samples, 0);
  return buffer;
}

async function startMusic({ context, out }: Desk) {
  const source = context.createBufferSource();
  box = source;
  source.buffer = await buildMusic();
  source.loop = true;
  if (mood) source.playbackRate.value = PACE[mood];
  source.connect(out.music);
  source.start();
}

/* Silence while no scene is on the screen, and while the page is covered */
async function checkSound() {
  if (!desk) return;
  const runs = playing && !document.hidden && (isOn('sound') || isOn('music'));
  void (runs ? desk.context.resume() : desk.context.suspend());
  if (!runs) return;
  if (isOn('music') && !box) await startMusic(desk);
  if (isOn('sound')) desk.finales ??= buildFinales();
}

/* A scene opens, null: it is left. Has to come from a click or key. */
export function soundFor(next: Mood | null) {
  playing = next !== null;
  /* Otherwise the rest of it would be heard in the next scene */
  if (!playing) finale?.stop();
  if (next) {
    mood = next;
    if (!desk) {
      desk = prepare();
      document.addEventListener('visibilitychange', () => void checkSound());
    }
    if (box) box.playbackRate.setTargetAtTime(PACE[next], desk.context.currentTime, 0.4);
  }
  void checkSound();
}

interface Tone {
  hertz: number;
  /* Where the tone slides to */
  to?: number;
  loud: number;
  fade: number;
  after?: number;
  type?: OscillatorType;
}
function ring({ context, out }: Desk, { hertz, to, loud, fade, after = 0, type = 'sine' }: Tone) {
  const at = context.currentTime + after;
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = type;
  tone.frequency.setValueAtTime(hertz, at);
  if (to) tone.frequency.exponentialRampToValueAtTime(to, at + fade);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(loud, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + fade);
  tone.connect(gain).connect(out.sound);
  tone.start(at);
  tone.stop(at + fade);
}

interface Rustle {
  /* Middle of the frequencies that are heard */
  hertz: number;
  loud: number;
  fade: number;
  after?: number;
}
function rustle({ context, out, noise }: Desk, { hertz, loud, fade, after = 0 }: Rustle) {
  const at = context.currentTime + after;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = hertz;
  filter.Q.value = 0.9;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(loud, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + fade);
  source.connect(filter).connect(gain).connect(out.sound);
  source.start(at, Math.random() * 0.4, fade);
}

const bell = (on: Desk, hertz: number, after = 0) => {
  ring(on, { hertz, loud: 0.3, fade: 0.9, after });
  ring(on, { hertz: hertz * 2.76, loud: 0.08, fade: 0.35, after });
};
async function end(on: Desk, which: Finale) {
  const { context, out } = on;
  const source = context.createBufferSource();
  source.buffer = (await (on.finales ??= buildFinales()))[which];
  source.connect(out.sound);
  source.start();
  finale = source;
}

const SOUNDS = {
  step: (on) => rustle(on, { hertz: 1500 + Math.random() * 500, loud: 0.14, fade: 0.05 }),
  jump: (on) => {
    ring(on, { hertz: 240, to: 460, loud: 0.12, fade: 0.14, type: 'triangle' });
    rustle(on, { hertz: 2400, loud: 0.1, fade: 0.08 });
  },
  land: (on) => {
    ring(on, { hertz: 150, to: 80, loud: 0.3, fade: 0.1 });
    rustle(on, { hertz: 900, loud: 0.22, fade: 0.07 });
  },
  spark: (on) => {
    bell(on, 1047);
    bell(on, 1568, 0.08);
  },
  star: (on) => [784, 988, 1175, 1568].forEach((hertz, i) => bell(on, hertz, i * 0.09)),
  lock: (on) => {
    rustle(on, { hertz: 2800, loud: 0.35, fade: 0.03 });
    ring(on, { hertz: 520, to: 700, loud: 0.2, fade: 0.12, after: 0.04, type: 'triangle' });
  },
  unlock: (on) => {
    rustle(on, { hertz: 2000, loud: 0.25, fade: 0.03 });
    ring(on, { hertz: 420, to: 300, loud: 0.14, fade: 0.12, after: 0.03, type: 'triangle' });
  },
  tear: (on) => {
    for (let i = 0; i < 7; i++)
      rustle(on, { hertz: 2600 + i * 350, loud: 0.26, fade: 0.05, after: i * 0.025 });
  },
  lost: (on) => ring(on, { hertz: 380, to: 110, loud: 0.25, fade: 0.45, type: 'triangle' }),
  solved: (on) => void end(on, 'solved'),
  act: (on) => void end(on, 'act'),
} satisfies Record<string, (on: Desk) => void>;
export type Sound = keyof typeof SOUNDS;

export function play(sound: Sound) {
  if (desk && isOn('sound')) SOUNDS[sound](desk);
}

/* speed: from 0 to 1 */
export function hum(speed: number) {
  if (desk) desk.hum.gain.setTargetAtTime(speed * 0.12, desk.context.currentTime, 0.05);
}
