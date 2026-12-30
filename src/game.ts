/* The game on the page: a scene, its time and all input. The rules are in src/rules.ts. */
import { celebrate, stopCelebrating } from './confetti.ts';
import { texts } from './i18n.ts';
import { calm, type Pose } from './picture.ts';
import {
  begin,
  clamp,
  hasSpark,
  isDark,
  isTorn,
  LAMP_SPEED,
  readScene,
  type Scene,
  type State,
  STEP,
  tick,
} from './rules.ts';
import { ACT, type SceneId, SCENES } from './scenes.ts';
import { buildStage, drawStage, onStage, pixel, seesAll } from './stage.ts';
import { hum, isOn, play, soundFor, type Switch, toggle } from './sound.ts';
import { load, save } from './store.ts';
import { $, show } from './view.ts';

type Action = 'left' | 'right' | 'jump' | 'lampLeft' | 'lampRight' | 'lampUp' | 'lampDown';
const KEYS: Record<string, Action> = {
  a: 'left',
  d: 'right',
  w: 'jump',
  ' ': 'jump',
  ArrowLeft: 'lampLeft',
  ArrowRight: 'lampRight',
  ArrowUp: 'lampUp',
  ArrowDown: 'lampDown',
};
/* A jump pressed this many seconds too early still counts */
const EARLY_JUMP = 0.12;
/* After a fall, the figure vanishes for this many seconds */
const VANISH = 0.55;
/* After a longer break between two pictures, the game goes on slowly instead of jumping ahead */
const LONGEST = 0.1;
/* The figure only gives way when it lands faster than this */
const SOFT = 250;
/* The thumb on the left pad: it walks after this many pixels sideways, and turning around never takes a
   longer way than TURN. It jumps after this many pixels upwards within SWIPE milliseconds, so a thumb that
   only drifts does not jump. */
const WALK_WAY = 10;
const TURN = 30;
const JUMP_WAY = 24;
const SWIPE = 250;
/* The right pad is smaller than the area of the lamp, so there the lamp moves further than the thumb */
const LAMP_GEAR = 1.6;
const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)');

let index = 0;
let scene: Scene;
let state: State;
let pose: Pose;
/* Where the lamp was sent with mouse or finger */
let target: { x: number; y: number } | null = null;
/* What is pressed: the key or finger, and what it does. So letting go of one never stops the other. */
const held = new Map<string, Action>();
let jump = 0;
/* Seconds since the fall */
let fallen = 0;

/* The intro is over */
let ready = false;
/* The next picture, 0 while the time stands still */
let frame = 0;
let last: number | null = null;
let rest = 0;

function savedScenes(key: 'solved' | 'stars'): SceneId[] {
  const saved = load(key);
  return Array.isArray(saved) ? SCENES.map((s) => s.id).filter((id) => saved.includes(id)) : [];
}
export const solvedScenes = () => savedScenes('solved');
/* The scenes whose star is won */
export const starredScenes = () => savedScenes('stars');

/* The scene after the current one, null after the last */
export const sceneAfter = () => (index < SCENES.length - 1 ? index + 1 : null);

function drawStatus() {
  const all = scene.plan.sparks.length;
  const found = scene.plan.sparks.filter((_, i) => hasSpark(state, i)).length;
  const locks = scene.plan.locks ?? [];
  const dark = locks.filter((lock) => isDark(scene, state, lock)).length;
  const status = [
    all ? texts.game.sparks(found, all) : '',
    locks.length ? texts.game.locks(dark, locks.length) : '',
    state.star ? texts.game.star : '',
  ]
    .filter(Boolean)
    .join(' · ');
  /* Only a change is read out */
  if ($('status').textContent !== status) $('status').textContent = status;
}

/* Time only passes in an unsolved scene that is on the screen, and never during the intro. */
function checkTime() {
  const runs = ready && !document.hidden && !$('game').hidden && !state.solved;
  if (runs === frame > 0) return;
  if (runs) {
    last = null;
    rest = 0;
    frame = requestAnimationFrame(onFrame);
  } else {
    cancelAnimationFrame(frame);
    frame = 0;
    held.clear();
    jump = 0;
  }
}

function onFrame(now: number) {
  frame = requestAnimationFrame(onFrame);
  const passed = last === null ? 0 : clamp((now - last) / 1000, 0, LONGEST);
  last = now;
  rest += passed;
  /* The tolerance keeps rounding errors from delaying a step by a whole picture */
  while (rest > STEP - 1e-6 && frame) {
    rest -= STEP;
    step();
  }
  drawStage(scene, state, pose, passed);
}

function step() {
  if (state.lost) {
    fallen += STEP;
    pose.gone = Math.min(1, fallen / VANISH);
    if (fallen > VANISH) restart();
    return;
  }
  const doing = new Set(held.values());
  const axis = (less: Action, more: Action) =>
    (Number(doing.has(more)) - Number(doing.has(less))) as -1 | 0 | 1;
  const walk = axis('left', 'right');
  const lampX = axis('lampLeft', 'lampRight');
  const lampY = axis('lampUp', 'lampDown');
  if (lampX || lampY) target = null;

  const before = state;
  jump -= STEP;
  state = tick(scene, state, {
    walk,
    jump: jump > 0,
    lampX: target ? target.x : state.lampX + lampX * 40,
    lampY: target ? target.y : state.lampY + lampY * 40,
  });
  if (state.on < 0 && state.speed < 0) jump = 0;
  if (!wantsCalm.matches) sway(before, walk !== 0);
  const strides = Math.floor(pose.stride / Math.PI);
  pose.walking = walk !== 0;
  if (walk) {
    pose.face = walk;
    pose.stride += STEP * 12;
    $('message').textContent = '';
  }
  if (Math.floor(pose.stride / Math.PI) > strides && state.on >= 0) play('step');
  listen(before);
  drawStatus();
  if (state.lost) $('message').textContent = texts.game[state.lost];
  if (state.solved) finish();
}

/* Plays the sounds for whatever has just happened */
function listen(before: State) {
  if (state.lost) {
    hum(0);
    play('lost');
    return;
  }
  hum(Math.hypot(state.lampX - before.lampX, state.lampY - before.lampY) / (LAMP_SPEED * STEP));
  if (state.on < 0 && state.speed < 0 && before.speed >= 0) play('jump');
  if (before.on < 0 && state.on >= 0 && before.speed > SOFT) play('land');
  if (state.sparks !== before.sparks) play('spark');
  if (state.star && !before.star) play('star');
  if (scene.things.some((_, i) => isTorn(state, i) && !isTorn(before, i))) play('tear');
  for (const lock of scene.plan.locks ?? []) {
    const dark = isDark(scene, state, lock);
    if (dark !== isDark(scene, before, lock)) play(dark ? 'lock' : 'unlock');
  }
}

/* What moves about the figure only for the eye */
function sway(before: State, walks: boolean) {
  pose.time += STEP;
  const wind = state.on < 0 ? 1 : walks ? 0.8 : 0;
  pose.wind += (wind - pose.wind) * 0.15;
  const landed = before.on < 0 && state.on >= 0 && before.speed > SOFT;
  pose.squash = landed ? 1 : Math.max(0, pose.squash - STEP * 6);
}

function finish() {
  const { id } = SCENES[index] ?? SCENES[0];
  save('solved', [...new Set([...solvedScenes(), id])]);
  if (state.star) save('stars', [...new Set([...starredScenes(), id])]);
  hum(0);
  const isLast = sceneAfter() === null;
  const endsAct = (index + 1) % ACT === 0;
  $('message').textContent = isLast
    ? texts.game.allSolved
    : endsAct
      ? texts.game.actSolved((index + 1) / ACT)
      : texts.game.solved;
  if (state.star) $('message').textContent += ` ${texts.game.withStar}`;
  play(endsAct ? 'act' : 'solved');
  $('next').textContent = isLast ? texts.game.home : texts.game.next;
  /* src/style.css then shows the button, and the notice about a new version again */
  $('game').classList.add('solved');
  celebrate($('confetti'), endsAct ? 90 : 30);
  $('next').focus({ preventScroll: true });
  checkTime();
}

/* The message about a fall stays until the figure walks again */
function restart() {
  state = begin(scene);
  pose = calm();
  target = null;
  jump = 0;
  fallen = 0;
  $('game').classList.remove('solved');
  stopCelebrating($('confetti'));
  drawStatus();
}

export function openScene(i: number) {
  const plan = SCENES[i];
  if (!plan) return;
  index = i;
  scene = readScene(plan);
  const { name, hint } = texts.scenes[plan.id];
  $('scene').textContent = texts.game.scene(i + 1, name);
  $('hint').textContent = hint;
  $('picture').setAttribute('aria-label', texts.game.stage(name));
  buildStage(scene, starredScenes().includes(plan.id));
  soundFor(plan.mood);
  show('game');
  startAgain();
  /* On a phone in landscape format, the stage alone fills the screen */
  $('field').scrollIntoView({ block: 'nearest' });
}

function startAgain() {
  $('message').textContent = '';
  restart();
  drawStage(scene, state, pose, null);
  $('picture').focus({ preventScroll: true });
  checkTime();
}

export function leaveScene() {
  soundFor(null);
  show('start');
  checkTime();
}

function press(source: string, action: Action) {
  if (state.solved) return;
  held.set(source, action);
  if (action === 'jump') jump = EARLY_JUMP;
}

const keyOf = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);

function onKey(e: KeyboardEvent) {
  if ($('game').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const key = keyOf(e);
  /* On a button, the space bar presses the button. But not if it is still held from the last jump. */
  if (key === ' ' && e.target instanceof HTMLElement && e.target.closest('button, summary')) {
    if (e.repeat) e.preventDefault();
    return;
  }
  const action = KEYS[key];
  if (action && !state.solved) {
    e.preventDefault();
    if (!e.repeat) press(key, action);
  } else if (key === 'r' && !e.repeat) startAgain();
}

/* The left thumb: sideways walks for as long as it stays there, upwards jumps. */
function prepareFigurePad(pad: HTMLElement) {
  /* middle: walks to the right of it to the right. way: where the thumb was in the last moments.
     top: its highest point since the last jump, null once it has come down again for the next one. */
  let thumb: {
    id: number;
    middle: number;
    way: { time: number; y: number }[];
    top: number | null;
  } | null = null;
  pad.onpointerdown = (e) => {
    /* Keeps the focus on the stage */
    e.preventDefault();
    if (thumb) return;
    pad.setPointerCapture(e.pointerId);
    thumb = {
      id: e.pointerId,
      middle: e.clientX,
      way: [{ time: e.timeStamp, y: e.clientY }],
      top: null,
    };
  };
  pad.onpointermove = (e) => {
    if (thumb?.id !== e.pointerId) return;
    const { clientX: x, clientY: y, timeStamp: time } = e;
    thumb.middle = clamp(thumb.middle, x - TURN, x + TURN);
    const side = x - thumb.middle;
    if (Math.abs(side) >= WALK_WAY) press('thumb', side < 0 ? 'left' : 'right');
    else held.delete('thumb');

    if (thumb.top !== null) {
      thumb.top = Math.min(thumb.top, y);
      if (y > thumb.top + WALK_WAY) {
        thumb.top = null;
        thumb.way = [];
      }
    }
    /* A resting thumb reports nothing, so the last position before that time still counts */
    thumb.way = [
      ...thumb.way.filter((_, i, way) => time - (way[i + 1]?.time ?? time) < SWIPE),
      { time, y },
    ];
    if (thumb.top === null && Math.max(...thumb.way.map((p) => p.y)) - y >= JUMP_WAY) {
      thumb.top = y;
      if (!state.solved) jump = EARLY_JUMP;
    }
    const walk = held.get('thumb');
    pad.classList.toggle('left', walk === 'left');
    pad.classList.toggle('right', walk === 'right');
    pad.classList.toggle('up', thumb.top !== null);
  };
  pad.onlostpointercapture = (e) => {
    if (thumb?.id !== e.pointerId) return;
    thumb = null;
    held.delete('thumb');
    pad.classList.remove('left', 'right', 'up');
  };
  /* Holding a finger is no request for a menu */
  pad.oncontextmenu = (e) => e.preventDefault();
}

/* Where the whole stage is visible, the lamp comes to the pointer. With the camera it may hang outside, so
   there the lamp makes the same movement as the finger, wherever on the stage that is. On the pad, it always
   does, and further. */
function prepareLamp(element: HTMLElement, isPad: boolean) {
  let from: { id: number; x: number; y: number } | null = null;
  const send = (x: number, y: number) => {
    const [left, top, right, bottom] = scene.plan.area;
    target = { x: clamp(x, left, right), y: clamp(y, top, bottom) };
  };
  const follow = (e: PointerEvent) => {
    if (from?.id !== e.pointerId || state.solved) return;
    if (!isPad && seesAll()) {
      const { x, y } = onStage(e.clientX, e.clientY);
      send(x, y);
    } else {
      const { x, y } = target ?? { x: state.lampX, y: state.lampY };
      const size = pixel() * (isPad ? LAMP_GEAR : 1);
      send(x + (e.clientX - from.x) * size, y + (e.clientY - from.y) * size);
    }
    from = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  element.onpointerdown = (e) => {
    /* Keeps the focus on the stage */
    if (isPad) e.preventDefault();
    if (from || e.button) return;
    element.setPointerCapture(e.pointerId);
    element.classList.add('held');
    from = { id: e.pointerId, x: e.clientX, y: e.clientY };
    follow(e);
  };
  element.onpointermove = follow;
  element.onlostpointercapture = (e) => {
    if (from?.id !== e.pointerId) return;
    from = null;
    element.classList.remove('held');
  };
  element.oncontextmenu = (e) => e.preventDefault();
}

function prepareSwitch(which: Switch) {
  const button = $(which);
  const draw = () => button.setAttribute('aria-pressed', String(isOn(which)));
  button.onclick = () => {
    toggle(which);
    draw();
    $('picture').focus({ preventScroll: true });
  };
  draw();
}

export function prepareGame() {
  prepareSwitch('sound');
  prepareSwitch('music');
  addEventListener('keydown', onKey);
  addEventListener('keyup', (e) => held.delete(keyOf(e)));
  /* Whatever is let go of in another window is not reported here */
  addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => {
    if (!$('game').hidden) checkTime();
  });
  /* While the time stands still, nobody else draws the stage in its new size */
  addEventListener('resize', () => {
    if (!$('game').hidden) drawStage(scene, state, pose, null);
  });
  matchMedia('(orientation: portrait)').addEventListener('change', () => {
    if (!$('game').hidden) $('field').scrollIntoView({ block: 'nearest' });
  });
  prepareFigurePad($('figure-pad'));
  prepareLamp($('picture'), false);
  prepareLamp($('lamp-pad'), true);
  $('restart').onclick = startAgain;
  void softCapSplash.done.then(() => {
    ready = true;
    if (!$('game').hidden) checkTime();
  });
}
