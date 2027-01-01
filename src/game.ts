/* The game on the page: a scene, its time and all input. The rules are in src/rules.ts. */
import { celebrate, stopCelebrating } from './confetti.ts';
import { texts } from './i18n.ts';
import { calm, type Pose } from './picture.ts';
import { type Action as Move, ACTION, inputFor, readWay, WAYS } from './prompter.ts';
import {
  hintFor,
  pickScene,
  type RandomScene,
  readRandom,
  saveRandom,
  scenesOf,
  solvedRandom,
  starredRandom,
  startOf,
  tipFor,
} from './random.ts';
import {
  begin,
  clamp,
  hasSpark,
  type Input,
  isDark,
  isPressed,
  isTorn,
  LAMP_SPEED,
  readScene,
  type Scene,
  type State,
  STEP,
  tick,
} from './rules.ts';
import { ACT, type Plan, type SceneId, SCENES } from './scenes.ts';
import { buildStage, drawStage, onStage, pixel, seesAll } from './stage.ts';
import { hum, isOn, play, soundFor, toggle } from './sound.ts';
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
/* After so many failed attempts at a scene, the prompter helps */
const ATTEMPTS = 3;
/* The pale figure moves at this speed, so that everybody can follow, and stands still at the end for this
   many steps */
const SLOW = 0.5;
const PAUSE = 36;
/* The curtain stays closed before a scene for so many milliseconds, unless somebody starts to play */
const CURTAIN = 1300;
const wantsCalm = matchMedia('(prefers-reduced-motion: reduce)');

/* What is played: a scene of an act or a random one, with everything that differs between the two */
interface Piece {
  plan: Plan;
  heading: string;
  /* On the curtain, above the name */
  place: string;
  name: string;
  hint: string;
  tip: string;
  /* What the pale figure shows */
  way: readonly Move[];
  hasStar: boolean;
  /* Saves that it is solved, and says how the evening goes on */
  finish: (star: boolean) => Ending;
}
interface Ending {
  message: string;
  /* Longer applause */
  big: boolean;
  /* The number of a scene, a random one, or null for the start screen */
  next: number | RandomScene | null;
}
let piece: Piece;
let next: Ending['next'] = null;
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

interface Shown {
  way: readonly Move[];
  steps: number;
}
/* Failed attempts at each scene since the page was opened, until it is solved */
const attempts = new Map<string, number>();
/* What the pale figure does, and how many steps of it have passed. null while the player plays. */
let shown: Shown | null = null;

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

/* What follows the solved scene */
export const sceneAfter = () => next;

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

/* What the player does */
function heldInput(): Input {
  const doing = new Set(held.values());
  const axis = (less: Action, more: Action) =>
    (Number(doing.has(more)) - Number(doing.has(less))) as -1 | 0 | 1;
  const lampX = axis('lampLeft', 'lampRight');
  const lampY = axis('lampUp', 'lampDown');
  if (lampX || lampY) target = null;
  jump -= STEP;
  return {
    walk: axis('left', 'right'),
    jump: jump > 0,
    lampX: target ? target.x : state.lampX + lampX * 40,
    lampY: target ? target.y : state.lampY + lampY * 40,
  };
}

/* What the pale figure does */
function shownInput(show: Shown): Input {
  const action = show.way[Math.floor(show.steps / ACTION)];
  if (!action) throw new Error('The prompter has nothing left to show');
  return inputFor(action, state, show.steps++ % ACTION);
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
  rest += shown ? passed * SLOW : passed;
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
  if (shown && shown.steps >= shown.way.length * ACTION) {
    /* The time of the scene stands still here, otherwise silk could tear */
    hum(0);
    pose.walking = false;
    if (++shown.steps > shown.way.length * ACTION + PAUSE) {
      restart();
      $('message').textContent = texts.prompter.yourTurn;
    }
    return;
  }
  const before = state;
  const input = shown ? shownInput(shown) : heldInput();
  const { walk } = input;
  state = tick(scene, state, input);
  if (state.on < 0 && state.speed < 0) jump = 0;
  if (walk || state.on < 0 || state.lampX !== before.lampX || state.lampY !== before.lampY)
    $('game').classList.add('moving');
  if (!wantsCalm.matches) sway(before, walk !== 0);
  const strides = Math.floor(pose.stride / Math.PI);
  pose.walking = walk !== 0;
  if (walk) {
    pose.face = walk;
    pose.stride += STEP * 12;
    if (!shown) $('message').textContent = '';
  }
  if (Math.floor(pose.stride / Math.PI) > strides && state.on >= 0) play('step');
  listen(before);
  drawStatus();
  if (state.lost) {
    const isNew = countAttempt() === ATTEMPTS;
    $('message').textContent = texts.game[state.lost] + (isNew ? ` ${texts.prompter.offer}` : '');
  }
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
  if (
    scene.plan.plates?.some(
      ({ at }) => isPressed(scene, state, at) && !isPressed(scene, before, at),
    )
  )
    play('lock');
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

/* Returns how many attempts at this scene have failed by now */
function countAttempt() {
  const count = (attempts.get(piece.plan.id) ?? 0) + 1;
  attempts.set(piece.plan.id, count);
  return count;
}

/* After several attempts, there is a clearer hint. src/style.css decides where. */
function drawPrompter() {
  const helps = (attempts.get(piece.plan.id) ?? 0) >= ATTEMPTS;
  $('prompter').hidden = !helps;
  $('show-way').textContent = shown ? texts.prompter.stop : texts.prompter.show;
}

/* The pale figure has the stage to itself, because its lamp moves all shadows */
function showWay() {
  startAgain();
  held.clear();
  shown = { way: piece.way, steps: 0 };
  $('picture').classList.add('pale');
  $('game').classList.add('moving');
  $('message').textContent = texts.prompter.showing;
  drawPrompter();
}

/* Whoever starts to play does not have to wait for the pale figure */
function takeOver() {
  if (shown) startAgain();
}

function finish() {
  attempts.delete(piece.plan.id);
  const ending = piece.finish(state.star);
  ({ next } = ending);
  hum(0);
  $('message').textContent = ending.message;
  if (state.star) $('message').textContent += ` ${texts.game.withStar}`;
  play(ending.big ? 'act' : 'solved');
  $('next').textContent = next === null ? texts.game.home : texts.game.next;
  /* src/style.css then shows the button, and the notice about a new version again */
  $('game').classList.add('solved');
  celebrate($('confetti'), ending.big ? 90 : 30);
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
  shown = null;
  $('picture').classList.remove('pale');
  $('game').classList.remove('solved', 'moving');
  stopCelebrating($('confetti'));
  drawStatus();
  drawPrompter();
}

/* Starting over is an attempt too: in some scenes, nobody falls but gets stuck. */
function giveUp() {
  const [x] = scene.plan.start;
  const [lampX, lampY] = scene.plan.lamp;
  const tried = state.x !== x || state.lampX !== lampX || state.lampY !== lampY;
  if (tried && !shown && !state.lost && !state.solved) countAttempt();
  startAgain();
}

/* A scene of an act */
export function openScene(i: number) {
  const plan = SCENES[i];
  if (!plan) return;
  const { id } = plan;
  const isLast = i === SCENES.length - 1;
  const endsAct = (i + 1) % ACT === 0;
  open({
    plan,
    ...texts.scenes[id],
    heading: texts.game.scene(i + 1, texts.scenes[id].name),
    place: texts.game.place(Math.floor(i / ACT) + 1, i + 1),
    way: readWay(WAYS[id]),
    hasStar: starredScenes().includes(id),
    finish: (star) => {
      save('solved', [...new Set([...solvedScenes(), id])]);
      if (star) save('stars', [...new Set([...starredScenes(), id])]);
      return {
        message: isLast
          ? texts.game.allSolved
          : endsAct
            ? texts.game.actSolved((i + 1) / ACT)
            : texts.game.solved,
        big: endsAct,
        next: isLast ? null : i + 1,
      };
    },
  });
}

export function openRandom(random: RandomScene) {
  const { id, level, number } = random;
  const { plan, way } = readRandom(random);
  const name = texts.random.scene(texts.random.levels[level], number);
  const isDone = () => {
    const solved = solvedRandom();
    return scenesOf(level).every((other) => solved.has(other.id));
  };
  open({
    plan,
    heading: name,
    place: texts.random.title,
    name,
    hint: hintFor(plan, way, texts),
    tip: tipFor(plan, way, texts),
    way: startOf(way),
    hasStar: starredRandom().has(id),
    finish: (star) => {
      const wasDone = isDone();
      saveRandom(random, star);
      /* Afterwards, the scenes of the level can be played again */
      const big = !wasDone && isDone();
      return {
        message: big ? texts.random.levelSolved(texts.random.levels[level]) : texts.game.solved,
        big,
        next: big ? null : (pickScene(level, random) ?? null),
      };
    },
  });
}

function open(opened: Piece) {
  piece = opened;
  next = null;
  const { plan, heading, place, name, hint, tip, hasStar } = piece;
  scene = readScene(plan);
  $('scene').textContent = heading;
  $('sign-place').textContent = place;
  $('sign-name').textContent = name;
  $('hint').textContent = hint;
  $('tip').textContent = tip;
  $('picture').setAttribute('aria-label', texts.game.stage(name));
  buildStage(scene, hasStar);
  soundFor(plan.mood);
  drawSwitches();
  closeCurtain();
  show('game');
  startAgain();
  /* On a phone in landscape format, the stage alone fills the screen */
  $('field').scrollIntoView({ block: 'nearest' });
}

/* It opens by itself, or at once when somebody presses anything. That already counts for the scene, so nobody has to
   wait for the curtain. */
let curtain: ReturnType<typeof setTimeout> | undefined;
function closeCurtain() {
  clearTimeout(curtain);
  if (wantsCalm.matches) return;
  $('game').classList.add('announced');
  curtain = setTimeout(openCurtain, CURTAIN);
}
function openCurtain() {
  clearTimeout(curtain);
  $('game').classList.remove('announced');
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
  takeOver();
  held.set(source, action);
  if (action === 'jump') leap();
}
function leap() {
  if (state.solved) return;
  takeOver();
  jump = EARLY_JUMP;
}

const keyOf = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);

function onKey(e: KeyboardEvent) {
  if ($('game').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  openCurtain();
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
  } else if (key === 'r' && !e.repeat) giveUp();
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
    takeOver();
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
      leap();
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
    takeOver();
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

const SWITCHES = ['sound', 'music'] as const;
function drawSwitches() {
  for (const which of SWITCHES) $(which).setAttribute('aria-pressed', String(isOn(which)));
}

export function prepareGame() {
  for (const which of SWITCHES)
    $(which).onclick = () => {
      toggle(which);
      drawSwitches();
      $('picture').focus({ preventScroll: true });
    };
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
  $('game').addEventListener('pointerdown', openCurtain, true);
  prepareFigurePad($('figure-pad'));
  prepareLamp($('picture'), false);
  prepareLamp($('lamp-pad'), true);
  $('restart').onclick = giveUp;
  $('show-way').onclick = () => (shown ? startAgain() : showWay());
  void softCapSplash.done.then(() => {
    ready = true;
    if (!$('game').hidden) checkTime();
  });
}
