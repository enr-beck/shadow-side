/* Checks rules and texts without a browser: npm test. */
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readdirSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { ADDRESS } from '../src/address.ts';
import {
  entryHtml,
  HEADING,
  HIGHLIGHT,
  highlights,
  KINDS,
  newer,
  parseChangelog,
} from '../src/changelog.ts';
import { POSTERS } from '../src/posters.ts';
import { decode, encode } from '../src/code.ts';
import { preferredLanguage } from '../src/i18n.ts';
import { LANGUAGES } from '../src/lang/index.ts';
import { type Action, ACTION, inputFor, readWay } from '../src/prompter.ts';
import {
  hintFor,
  lampMoves,
  LEVEL_NAMES,
  LEVELS,
  partsOf,
  RANDOM,
  readRandom,
  scenesOf,
  startOf,
  tipFor,
} from '../src/random.ts';
import {
  begin,
  type Box,
  castBy,
  type Hanging,
  type Input,
  isOpen,
  isTorn,
  readScene,
  shadowOf,
  type State,
  tick,
} from '../src/rules.ts';
import { buildFinale, FINALE_RATE } from '../src/finale.ts';
import { MUSIC, noteToHertz } from '../src/music.ts';
import { hasReason, newEntries, reminder, TEXTS } from '../scripts/website-reminder.ts';
import { ACT, type Plan, SCENES } from '../src/scenes.ts';
import { solve } from './solver.ts';
import { STAR_WAYS } from './stars.ts';

const root = new URL('../', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, root), 'utf8');

/* ---------- Rules ---------- */
{
  /* A ledge at the bottom left, thorns to the right of it, a crate above it and a spark */
  const plan: Plan = {
    id: 'test',
    mood: 'evening',
    lamp: [480, 100],
    area: [300, 60, 700, 300],
    ledges: [[0, 400, 300, 20]],
    start: [100, 400],
    door: [200, 400],
    things: [
      { kind: 'crate', shadow: [80, 330, 80, 20], scale: 2 },
      { kind: 'thorns', shadow: [260, 380, 40, 20], scale: 1.5 },
    ],
    sparks: [[30, 380]],
  };
  const scene = readScene(plan);
  const start = begin(scene);
  /* Without a lamp in the input, the lamp stays where it is */
  const play = (state: State, steps: number, input: Partial<Input> = {}) => {
    for (let i = 0; i < steps && !state.lost && !state.solved; i++)
      state = tick(scene, state, {
        walk: 0,
        lampX: state.lampX,
        lampY: state.lampY,
        ...input,
        jump: !!input.jump && i === 0,
      });
    return state;
  };

  const rested = play(start, 60);
  assert.deepEqual([rested.x, rested.y, rested.on], [100, 400, 0], 'standing still');
  const crate = scene.things[0]!;
  assert.deepEqual(shadowOf(crate, 480, 100), { x: 80, y: 330, w: 80, h: 20 });
  assert.deepEqual(
    shadowOf(crate, 490, 95),
    { x: 70, y: 335, w: 80, h: 20 },
    'shadows move against the lamp',
  );

  const rising = play(start, 5, { jump: true });
  assert.ok(rising.on < 0 && rising.y < 400);
  const onCrate = play(rising, 60);
  assert.deepEqual([onCrate.on, onCrate.y], [1, 330], 'jumps through a shadow and lands on it');
  const carried = play(onCrate, 60, { lampX: 460, lampY: 120 });
  assert.deepEqual([carried.on, carried.lampX, carried.lampY], [1, 460, 120]);
  assert.ok(Math.abs(carried.x - 120) < 0.01, 'a shadow carries sideways');
  assert.ok(Math.abs(carried.y - 310) < 0.01, 'and upwards');
  const far = play(start, 200, { lampX: 9999, lampY: -9999 });
  assert.ok(far.lampX <= 700 && far.lampY >= 60, 'the lamp stays in its area');
  const lampStep = tick(scene, start, { walk: 0, jump: false, lampX: 700, lampY: 100 });
  assert.ok(Math.abs(lampStep.lampX - 485.5) < 0.01, 'the lamp has a limited speed');

  const locked = play(start, 24, { walk: 1 });
  assert.ok(Math.abs(locked.x + 12 - 200) < 16 && !locked.solved, 'locked without the spark');
  assert.ok(!isOpen(scene, locked));
  const collected = play(start, 20, { walk: -1 });
  assert.ok(isOpen(scene, collected), 'the spark opens the door');
  assert.ok(play(collected, 90, { walk: 1 }).solved);

  assert.equal(play(start, 200, { walk: 1 }).lost, 'thorns');
  const bare = readScene({ ...plan, things: [] });
  let falling = begin(bare);
  for (let i = 0; i < 200 && !falling.lost; i++)
    falling = tick(bare, falling, { walk: 1, jump: false, lampX: 480, lampY: 100 });
  assert.equal(falling.lost, 'fall');

  /* Silk above the ledge, and a lock that its shadow only reaches with the lamp further to the left */
  const cloth = readScene({
    ...plan,
    things: [{ kind: 'silk', shadow: [80, 330, 80, 20], scale: 2 }],
    sparks: [],
    locks: [[200, 340]],
  });
  const wait = (state: State, steps: number, input: Partial<Input> = {}) => {
    for (let i = 0; i < steps; i++)
      state = tick(cloth, state, { walk: 0, jump: false, lampX: 480, lampY: 100, ...input });
    return state;
  };
  const onSilk = wait(wait(begin(cloth), 1, { jump: true }), 45);
  assert.deepEqual([onSilk.on, onSilk.y, isTorn(onSilk, 0)], [1, 330, false], 'silk carries');
  const torn = wait(onSilk, 70);
  assert.deepEqual([torn.on, torn.y, isTorn(torn, 0)], [0, 400, true], 'for a moment');
  assert.ok(!isOpen(cloth, wait(torn, 25, { lampX: 410 })), 'torn silk casts no shadow');
  const mended = wait(torn, 90);
  assert.deepEqual([mended.on, mended.touched], [0, [0]], 'silk becomes whole again');
  assert.ok(!isOpen(cloth, mended));
  const dark = wait(mended, 25, { lampX: 410 });
  assert.ok(isOpen(cloth, dark), 'a shadow on the lock opens the door');
  assert.ok(!isOpen(cloth, wait(dark, 25)), 'and it closes again without the shadow');

  /* A crate that swings above the ledge, there and back within two seconds */
  const swinging = readScene({
    ...plan,
    things: [
      { kind: 'crate', shadow: [80, 330, 80, 20], scale: 2, swing: { way: 40, seconds: 2 } },
    ],
    sparks: [],
  });
  const swing = (state: State, steps: number, input: Partial<Input> = {}) => {
    for (let i = 0; i < steps; i++)
      state = tick(swinging, state, { walk: 0, jump: false, lampX: 480, lampY: 100, ...input });
    return state;
  };
  const pendulum = swinging.things[0]!;
  const at = (steps: number, input?: Partial<Input>) =>
    castBy(pendulum, swing(begin(swinging), steps, input));
  const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
  assert.ok(near(at(0).x, 80) && near(at(0).y, 330), 'a pendulum starts in the middle');
  assert.ok(near(at(30).x, 120) && near(at(90).x, 40), 'swings to the right first');
  assert.ok(at(30).y < 330 && near(at(30).y, at(90).y), 'and is higher at both ends');
  assert.ok(near(at(120).x, 80) && near(at(120).y, 330), 'and comes back');
  assert.ok(near(at(30, { lampX: 470 }).x, 130), 'the lamp moves the whole swing');
  const onPendulum = swing(swing(begin(swinging), 1, { jump: true }), 45);
  assert.equal(onPendulum.on, 1);
  const later = swing(onPendulum, 40);
  const [before, after] = [castBy(pendulum, onPendulum), castBy(pendulum, later)];
  assert.ok(Math.abs(after.x - before.x) > 20, 'it moves');
  assert.ok(
    near(later.x - onPendulum.x, after.x - before.x) && near(later.y, after.y),
    'it carries',
  );

  /* A mirror to the left of the lamp. The second shadow starts 40 to the right of the first. */
  const mirrored = readScene({
    ...plan,
    mirror: 460,
    things: [
      { kind: 'crate', shadow: [80, 330, 80, 20], scale: 2, mirrored: true },
      { kind: 'thorns', shadow: [700, 380, 40, 20], scale: 1.5 },
    ],
    sparks: [],
  });
  assert.equal(mirrored.things.length, 3, 'only some things have a second shadow');
  const [one, , two] = mirrored.things.map((thing) => (lampX: number, lampY: number) => {
    const { x, y } = castBy(thing, { ...begin(mirrored), lampX, lampY });
    return [x, y];
  });
  assert.deepEqual(
    [one!(480, 100), two!(480, 100)],
    [
      [80, 330],
      [120, 330],
    ],
  );
  assert.deepEqual(
    [one!(500, 100), two!(500, 100)],
    [
      [60, 330],
      [140, 330],
    ],
  );
  assert.deepEqual(one!(460, 90), two!(460, 90), 'and meet at the mirror, at the same height');
  /* From one shadow onto the other, even while the lamp rises and both of them sink */
  let across: State = { ...begin(mirrored), x: 130, y: 330, on: 1 };
  for (let i = 0; i < 12; i++)
    across = tick(mirrored, across, { walk: 1, jump: false, lampX: 480, lampY: 60 });
  assert.equal(across.on, 3, 'walks across');
  /* Where both lie on top of each other, every jump changes to the other one */
  let hop: State = { ...begin(mirrored), x: 130, y: 330, on: 1, last: 1, lampX: 460 };
  for (const on of [3, 1]) {
    for (let i = 0; i < 60; i++)
      hop = tick(mirrored, hop, { walk: 0, jump: i === 0, lampX: 460, lampY: 100 });
    assert.equal(hop.on, on, 'a jump changes to the other shadow');
  }
  const twoCloths = readScene({
    ...plan,
    mirror: 460,
    things: [{ kind: 'silk', shadow: [80, 330, 80, 20], scale: 2, mirrored: true }],
    sparks: [],
  });
  let onCloth: State = { ...begin(twoCloths), x: 100, y: 330, on: 1 };
  for (let i = 0; i < 65; i++)
    onCloth = tick(twoCloths, onCloth, { walk: 0, jump: false, lampX: 480, lampY: 100 });
  assert.ok(isTorn(onCloth, 0) && isTorn(onCloth, 1), 'silk tears with both of its shadows');

  /* Glowing paint behind the left part of the crate's shadow, and all of that of the thorns */
  const painted = readScene({
    ...plan,
    paint: [60, 300, 60, 200],
    things: [
      { kind: 'crate', shadow: [80, 330, 80, 20], scale: 2 },
      { kind: 'thorns', shadow: [70, 440, 40, 20], scale: 1.5 },
    ],
    sparks: [],
    locks: [[90, 340]],
  });
  const paint = (state: State, steps: number, input: Partial<Input> = {}) => {
    for (let i = 0; i < steps; i++)
      state = tick(painted, state, {
        walk: 0,
        jump: false,
        lampX: state.lampX,
        lampY: state.lampY,
        ...input,
      });
    return state;
  };
  const count = (state: State) => state.prints.filter(Boolean).length;
  const onPainted: State = { ...begin(painted), x: 90, y: 330, on: 1 };
  const hasty = paint(paint(onPainted, 5), 10, { lampX: 400 });
  assert.equal(count(hasty), 0, 'no print unless the lamp has rested');
  assert.ok(near(hasty.x, onPainted.x + 55), 'so the shadow carries');
  assert.equal(count(paint(paint(onPainted, 30), 10, { lampX: 483 })), 0, 'a finger may tremble');
  const left = paint(paint(onPainted, 30), 30, { lampX: 400 });
  assert.equal(count(left), 2, 'every shadow leaves a print');
  const { x, y, w, h } = left.prints[0]!;
  assert.deepEqual([x, y, w, h], [80, 330, 40, 20], 'only on the paint');
  assert.deepEqual([left.x, left.y], [90, 330], 'and the figure stays on it');
  assert.ok(isOpen(painted, left), 'a print covers a lock');
  const faded = paint(left, 170);
  assert.ok(count(faded) === 0 && faded.y > 330 && !isOpen(painted, faded), 'until it is gone');
  const beside = paint(paint({ ...onPainted, x: 125 }, 30), 10, { lampX: 400 });
  assert.ok(near(beside.x, 125 + 55), 'next to the paint, the shadow still carries');
  const pricked = paint({ ...left, x: 80, y: 455, on: -1 }, 1);
  assert.equal(pricked.lost, 'thorns', 'prints of thorns are dangerous, too');

  /* A crate and thorns on one thread. The crate is twice as fast as its thing, the thorns one and a half times. */
  const weighted = readScene({
    ...plan,
    things: [
      { kind: 'crate', shadow: [80, 330, 80, 20], scale: 2 },
      { kind: 'thorns', shadow: [700, 300, 40, 20], scale: 1.5 },
    ],
    weights: [{ pair: [0, 1], rise: 10, sink: 20 }],
    sparks: [],
  });
  const load = (state: State, steps: number, input: Partial<Input> = {}) => {
    for (let i = 0; i < steps; i++)
      state = tick(weighted, state, { walk: 0, jump: false, lampX: 480, lampY: 100, ...input });
    return state;
  };
  const heights = (state: State) => weighted.things.map((thing) => castBy(thing, state).y);
  const alone = load(begin(weighted), 60);
  assert.deepEqual(heights(alone), [330, 300], 'without the figure, nothing moves');
  const loaded = load({ ...alone, x: 100, y: 330, on: 1 }, 15);
  assert.ok(near(loaded.y, 346) && near(heights(loaded)[0]!, 346), 'it sinks with the figure');
  assert.ok(near(heights(loaded)[1]!, 288), 'the other one rises');
  const lowest = load(loaded, 120);
  assert.ok(near(lowest.y, 370) && near(heights(lowest)[1]!, 270), 'until the thread ends');
  const alight = load(load(lowest, 1, { jump: true, walk: -1 }), 60, { walk: -1 });
  assert.notEqual(alight.on, 1);
  assert.deepEqual(heights(alight), heights(lowest), 'both stay there afterwards');

  /* A candle in the middle of a wide crate, one at the ledge, and one that lights the lower part of the thorns */
  const candlelit = readScene({
    ...plan,
    things: [
      { kind: 'crate', shadow: [200, 330, 200, 20], scale: 2 },
      { kind: 'thorns', shadow: [600, 100, 40, 300], scale: 2 },
    ],
    candles: [
      [300, 330, 40],
      [60, 400, 30],
      [620, 370, 60],
    ],
    sparks: [],
  });
  const glow = (from: Partial<State>, steps: number, input: Partial<Input> = {}) => {
    let state: State = { ...begin(candlelit), ...from };
    for (let i = 0; i < steps; i++)
      state = tick(candlelit, state, { walk: 0, jump: false, lampX: 480, lampY: 100, ...input });
    return state;
  };
  const onLit = { y: 330, on: 1, last: 1 };
  assert.equal(glow({ ...onLit, x: 230 }, 30).on, 1, 'the shadow carries next to the light');
  assert.equal(glow({ ...onLit, x: 350 }, 30).on, 1, 'on both sides');
  assert.ok(glow({ ...onLit, x: 288 }, 30).y > 330, 'but not in it');
  assert.ok(glow({ ...onLit, x: 230 }, 10, { lampX: 400 }).y > 330, 'also when it comes closer');
  assert.equal(glow({ x: 50 }, 30).on, 0, 'ledges stay');
  assert.equal(glow({ x: 608, y: 400, on: -1 }, 1).lost, null, 'no thorns in the light');
  assert.equal(glow({ x: 608, y: 300, on: -1 }, 1).lost, 'thorns', 'but above it');
}

/* ---------- Plates and rails ---------- */
{
  const slide = readScene({
    id: 'slide',
    mood: 'evening',
    lamp: [480, 100],
    area: [300, 80, 660, 300],
    ledges: [[0, 400, 300, 20]],
    start: [20, 400],
    door: [900, 400],
    things: [
      { kind: 'crate', shadow: [430, 300, 100, 20], scale: 1.25, rail: 2.5 },
      { kind: 'book', shadow: [600, 300, 100, 20], scale: 1.25 },
    ],
    plates: [{ at: [150, 400], moves: [0] }],
    sparks: [],
  });
  const run = (from: Partial<State>, steps: number, input: Partial<Input> = {}) => {
    let state: State = { ...begin(slide), ...from };
    for (let i = 0; i < steps; i++)
      state = tick(slide, state, { walk: 0, jump: false, lampX: 480, lampY: 100, ...input });
    return state;
  };
  const [crate, book] = slide.things as [Hanging, Hanging];
  const round = (box: Box) => [box.x, box.y, box.w, box.h].map(Math.round);
  const pressed = run({}, 30, { walk: 1 });
  assert.equal(pressed.slides[0]!.to, 1, 'the step onto the plate');
  const near = run(pressed, 120);
  /* Twice as large, and twice as far from the lamp */
  assert.deepEqual(round(castBy(crate, near)), [380, 500, 200, 40]);
  assert.deepEqual(round(castBy(book, near)), [600, 300, 100, 20], 'only what belongs to it moves');
  assert.equal(near.slides[0]!.to, 1, 'standing on it does nothing more');
  const back = run(run(near, 30, { walk: 1 }), 30, { walk: -1 });
  assert.equal(back.slides[0]!.to, 0, 'the next step');
  assert.deepEqual(round(castBy(crate, run(back, 120))), [430, 300, 100, 20], 'sends it back');
  assert.equal(run({}, 20, { jump: true, walk: 1 }).slides[0]!.to, 0, 'not while jumping over it');
  /* Three quarters of the way along the shadow, before and after */
  const rider = { x: 505 - 12, y: 300, on: 1, last: 1, slides: [{ at: 0, to: 1 }] as const };
  const carried = run(rider, 120);
  assert.equal(carried.on, 1);
  assert.deepEqual([Math.round(carried.x + 12), Math.round(carried.y)], [530, 500]);
}

/* ---------- Scenes ---------- */
{
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
  assert.equal(SCENES.length % ACT, 0, 'every act is complete');
  /* The longest part. Every core takes the next scene as soon as it is free. */
  const waiting = SCENES.map(({ id }) => id);
  await Promise.all(
    Array.from({ length: Math.min(availableParallelism(), waiting.length) }, async () => {
      for (let id = waiting.shift(); id; id = waiting.shift()) {
        const worker = new Worker(new URL('./scene.ts', import.meta.url), { workerData: id });
        /* Whatever a worker throws is thrown here, too */
        await once(worker, 'exit');
      }
    }),
  );
}

/* ---------- Random scenes ---------- */
{
  assert.equal(new Set(RANDOM.map(({ id }) => id)).size, RANDOM.length);
  assert.equal(new Set(RANDOM.map(({ code }) => code)).size, RANDOM.length);
  assert.ok(RANDOM.every(({ id }) => !SCENES.some((scene) => scene.id === id)));
  const codes = SCENES.map((plan) => encode(plan));
  for (const [i, code] of codes.entries()) {
    const { id, ...plan } = decode(code, SCENES[i]!.id);
    assert.equal(encode({ id, ...plan }), code, `${id}: the code changes`);
    /* What is left out has a default */
    const seen = (scene: Plan) =>
      JSON.stringify([readScene({ ...scene, id: '' }).things, scene.plates]);
    assert.equal(seen(plan as Plan), seen(SCENES[i]!), `${id}: the code loses something`);
    assert.match(code, /^[\w.,-]+$/, 'fits into a link');
  }
  for (const broken of [
    '',
    '2_mevening',
    '1_mevening',
    `${codes[0]!}_y1,2`,
    codes[0]!.replace('_s', '_sx'),
  ])
    assert.throws(() => decode(broken, ''), broken);

  /* Everything was checked when the scenes were rolled. Here, their ways only have to work with the current rules. */
  const walk = (plan: Plan, way: readonly Action[]) => {
    const scene = readScene(plan);
    let state = begin(scene);
    for (const action of way)
      for (let i = 0; i < ACTION && !state.solved && !state.lost; i++) {
        /* Nobody has to do two things at once */
        if (action.lamp[0] || action.lamp[1])
          assert.ok(
            state.on >= 0 && !action.walk && !action.jump,
            `${plan.id}: two things at once`,
          );
        state = tick(scene, state, inputFor(action, state, i));
      }
    return state;
  };
  for (const random of RANDOM) {
    const { id, level } = random;
    const { plan, way } = readRandom(random);
    assert.equal(encode(plan), random.code, id);
    const end = walk(plan, way);
    assert.ok(end.solved, `${id}: its way does not lead to the door`);
    assert.ok(!end.star, `${id}: the star hangs on the usual way`);
    const withStar = walk(plan, readWay(STAR_WAYS[id] ?? '.1'));
    assert.ok(withStar.solved && withStar.star, `${id}: the star cannot be reached`);
    assert.equal(solve(plan, false), null, `${id}: can be solved without the lamp`);
    const { parts, moves } = LEVELS[level];
    const between = (n: number, [low, high]: readonly [number, number]) => n >= low && n <= high;
    assert.ok(between(partsOf(plan).length, parts), `${id}: does not fit its level`);
    assert.ok(between(lampMoves(way), moves), `${id}: does not fit its level`);
    /* The prompter stops where the figure stands safely */
    const start = startOf(way);
    const shown = walk(plan, start);
    assert.ok(start.length && shown.on >= 0 && !shown.lost && !shown.solved, `${id}: the prompter`);
    for (const texts of Object.values(LANGUAGES))
      for (const text of [hintFor(plan, way, texts), tipFor(plan, way, texts)])
        assert.doesNotMatch(text, /undefined|NaN| {2}/, id);
  }
  assert.equal(Object.keys(STAR_WAYS).length, RANDOM.length);
  for (const level of LEVEL_NAMES) assert.ok(scenesOf(level).length >= 10, `${level}: too few`);
}

/* ---------- Music ---------- */
{
  assert.equal(MUSIC.beats, MUSIC.bars * 3, 'melody and chords have the same length');
  assert.equal(MUSIC.bars, 32);
  for (const { note } of MUSIC.notes) assert.ok(noteToHertz(note) > 100, note);
  assert.equal(noteToHertz('A4'), 440);
}

/* ---------- Languages ---------- */
{
  assert.equal(preferredLanguage(['fr-FR', 'de-AT', 'en']), 'de');
  assert.equal(preferredLanguage(['fr']), 'en');
  assert.equal(preferredLanguage([]), 'en');
  for (const [k, texts] of Object.entries(LANGUAGES)) {
    const manifest = JSON.parse(read(`public/manifest.${k}.webmanifest`)) as Record<
      string,
      unknown
    >;
    assert.equal(manifest.lang, k);
    assert.equal(texts.acts.length, SCENES.length / ACT, `${k}: every act has a topic`);
    assert.equal(POSTERS.length, SCENES.length / ACT, 'every act has a picture');
    assert.equal(manifest.name, texts.title, `${k}: the app is called like the game`);
    /* Browsers resolve it against the domain, so all games on GitHub Pages would be the same app */
    assert.ok(!('id' in manifest), `${k}: the manifest must not have an id`);
  }
  const files = readdirSync(new URL('public', root)).filter((f) => f.endsWith('.webmanifest'));
  assert.equal(files.length, Object.keys(LANGUAGES).length, 'one manifest per language');
}

/* ---------- Names that have to match in several files ---------- */
{
  const name = (JSON.parse(read('package.json')) as { name: string }).name;
  const { host } = new URL(ADDRESS);
  const expected = {
    'src/store.ts': `'${name}.'`,
    'src/pwa.ts': `'${name}-files-'`,
    'src/service-worker.ts': `'${name}-files-'`,
    'src/move/service-worker.ts': `'${name}-files-'`,
    'src/move/index.html': `https://${host}/`,
    'deploy/setup.sh': `DOMAIN=${host}\n`,
    'deploy/deploy.sh': `/var/www/${name}}`,
    '.github/workflows/ci.yml': `https://${host}/version.txt`,
  };
  for (const [file, text] of Object.entries(expected))
    assert.ok(read(file).includes(text), `${file}: "${text.trim()}" is missing`);
}

/* ---------- Changelog: "What's new?" shows both files, so they have to match ---------- */
{
  const FILES = {
    'CHANGELOG.md': ['Added', 'Changed', 'Fixed'],
    'CHANGELOG.de.md': ['Neu', 'Geändert', 'Behoben'],
  };
  const outlines = Object.entries(FILES).map(([file, names]) => {
    const text = read(file);
    const lines = text.split('\n');
    /* Whatever the game would silently leave out is an error */
    for (const [i, line] of lines.entries()) {
      if (i < lines.findIndex((x) => x.startsWith('## '))) continue;
      /* Only in the English file, below a heading */
      if (line === HIGHLIGHT && names.includes('Added') && lines[i - 2]!.startsWith('## '))
        continue;
      if (line.startsWith('## '))
        assert.match(
          line,
          HEADING,
          `${file}: has to be "## [0.1.2] - 2026-12-28 14:05 UTC - Title"`,
        );
      else if (line.startsWith('### '))
        assert.ok(names.includes(line.slice(4)), `${file}: unknown group "${line}"`);
      else assert.match(line, /^(- \S.*)?$/, `${file}: neither a heading nor an entry`);
    }

    const versions = parseChangelog(text);
    assert.equal(versions.at(-1)!.version, '0.1.0', `${file}: the first version`);
    /* A little later than now is fine, because clocks differ */
    let before = Date.now() + 10 * 60 * 1000;
    versions.forEach(({ version, time, groups }, i) => {
      const at = Date.parse(time);
      assert.equal(new Date(at).toISOString().slice(0, 16) + 'Z', time, `${file}: no such time`);
      assert.ok(
        at <= before,
        `${file}: ${version} is later than the version above it, or than now`,
      );
      before = at;
      if (i) {
        const [major, minor, patch] = version.split('.').map(Number) as [number, number, number];
        const next = [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`];
        const above = versions[i - 1]!.version;
        assert.ok(next.includes(above), `${file}: ${above} does not follow ${version}`);
      }
      const order = groups.map((g) => names.indexOf(g.name));
      assert.ok(order.length, `${file}: ${version} is empty`);
      assert.deepEqual(order, [...new Set(order)].sort(), `${file}: order of groups in ${version}`);
      for (const { name, entries } of groups)
        assert.ok(entries.length, `${file}: ${name} in ${version} is empty`);
    });
    return versions.map(
      ({ version, time, groups }) =>
        `${version} ${time} ${groups.map((g) => `${g.kind}: ${g.entries.length}`).join(', ')}`,
    );
  });
  assert.deepEqual(outlines[1], outlines[0], 'CHANGELOG.de.md does not match CHANGELOG.md');
  assert.deepEqual(Object.keys(KINDS), Object.values(FILES).flat());

  const [example] = parseChangelog(
    '# Title\n- Not an entry\n## [0.1.2] - 2026-12-25 18:00 UTC - A & B\n\n### Added\n\n' +
      '- **New** <img src=x onerror="x()"> & `code`. ([#1](https://example.org/1), [#2](https://example.org/2))\n',
  );
  assert.deepEqual(example, {
    version: '0.1.2',
    time: '2026-12-25T18:00Z',
    title: 'A & B',
    groups: [
      {
        kind: 'added',
        name: 'Added',
        entries: ['**New** <img src=x onerror="x()"> & `code`.'],
      },
    ],
  });
  assert.equal(
    entryHtml(example.groups[0]!.entries[0]!),
    '<b>New</b> &lt;img src=x onerror=&quot;x()&quot;&gt; &amp; code.',
  );
  assert.equal(entryHtml('See [this](javascript:x) <b>'), 'See this &lt;b&gt;');

  assert.ok(newer('0.1.10', '0.1.9') && newer('0.2.0', '0.1.99'));
  assert.ok(!newer('0.1.9', '0.1.10') && !newer('0.1.9', '0.1.9'));
}

/* What softcapgames.com shows: the marked versions, in both languages */
{
  const [en, de] = [read('CHANGELOG.md'), read('CHANGELOG.de.md')];
  const shown = highlights(en, de);
  assert.ok(shown.length > 0 && shown.length <= 3);
  assert.deepEqual(
    shown.map(({ time }) => time),
    highlights(en, en).map(({ time }) => time),
  );
  const release = (n: number, mark = '') =>
    `## [0.1.${n}] - 2026-12-24 09:3${n} UTC - V${n}\n${mark}\n### Added\n\n- **A** [b](c) ${n}\n\n`;
  const marked = `# Changelog\n\n${release(3)}${release(2, `\n${HIGHLIGHT}\n`)}${release(1)}`;
  assert.deepEqual(highlights(marked, marked), [
    { time: '2026-12-24T09:32Z', title: 'V2', text: 'A b 2' },
  ]);
}

/* The reminder about these texts in pull requests */
{
  const release = (version: string, ...entries: string[]) =>
    `## [${version}] - 2026-12-24 09:30 UTC - V\n\n${entries.join('\n')}\n\n`;
  const old = release('0.1.1', '### Added', '- Stars', '- Sounds', '### Fixed', '- Door');
  const link = '([#9](https://example.org/9))';
  const added = release('0.1.2', '### Added', `- A pendulum ${link}`) + old;
  const line = 'Website texts: not affected, because';
  const check = (after: string, description = '', textsChanged = false) =>
    reminder({ before: old, after, textsChanged, description });

  /* Nothing new under "Added" */
  assert.equal(check(old), null);
  assert.equal(check(release('0.1.2', '### Changed', '- Lamp', '### Fixed', '- Silk') + old), null);
  assert.equal(check(old.replace('Stars', 'Golden stars')), null, 'better words are not new');
  assert.equal(check(old.replace('- Sounds\n', '')), null);

  /* New, with changed texts or with a reason */
  assert.equal(check(added, '', true), null);
  assert.equal(check(added, `Adds it.\r\n\r\n${line} the texts name no things.\r\nBye`), null);

  /* New, and nobody has thought of the texts */
  const message = check(added) ?? '';
  assert.ok(message.includes('0.1.2: A pendulum\n'), 'names the entry');
  assert.ok(message.includes(TEXTS) && message.includes(`\n${line} <reason>\n`));
  assert.ok(check(added, message), 'copying the message is not enough');
  assert.deepEqual(newEntries(old, old.replace('- Sounds', '- Sounds\n- Music')), ['0.1.1: Music']);
  for (const reason of ['', ' ', ' <reason>', ' <your reason here>', ' ...', ' n/a', ' TODO'])
    assert.ok(!hasReason(line + reason), `no real reason: "${reason}"`);
  assert.ok(!hasReason(`We could write "${line} nothing has changed"`), 'a line of its own');
  assert.ok(!hasReason(`<!--\n${line} nothing has changed\n-->`), 'hidden');

  assert.ok(read(TEXTS).includes('export const texts'), `${TEXTS} is where the texts are`);
}

/* ---------- The end of a scene ---------- */
for (const finale of ['solved', 'act'] as const)
  for (const side of buildFinale(finale)) {
    const highest = side.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    assert(highest > 0.3 && highest <= 0.61, `${finale}: loud enough, but never distorted`);
    const end = side.subarray(-FINALE_RATE / 100);
    assert(
      end.every((value) => Math.abs(value) < 0.002),
      `${finale}: fades out`,
    );
  }

console.log('Rules and texts are fine.');
