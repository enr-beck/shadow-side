/* The game: solving the scenes, falls, thorns, sparks, the lamp, saved progress and the languages. */
import { expect, type Page, test } from '@playwright/test';
import { LANGUAGES } from '../../src/lang/index.ts';
import { ACTION, inputFor } from '../../src/prompter.ts';
import {
  LEVEL_NAMES,
  RANDOM,
  type RandomScene,
  readRandom,
  scenesOf,
  startOf,
} from '../../src/random.ts';
import { begin, hasSpark, readScene, tick, WIDTH } from '../../src/rules.ts';
import { ACT, SCENES } from '../../src/scenes.ts';
import { solve } from '../solver.ts';
import { expectToFit, KEY, watchErrors } from './helpers.ts';
import { dragLamp, look, open, openScene, pass, playFirstScene, replay, until } from './play.ts';

const { de, en } = LANGUAGES;
const message = (page: Page) => page.locator('#message');
const [first] = SCENES;

test.beforeEach(({ page }) => {
  watchErrors(page);
});

test('the first scene can be solved and stays solved', async ({ page }) => {
  await open(page);
  await expectToFit(page);
  await expect(page.locator('#progress')).toHaveText(de.start.progress(0, SCENES.length));
  await page.locator('#play').click();
  await expect(page.locator('#scene')).toHaveText(de.game.scene(1, de.scenes.push.name));
  await expect(page.locator('#next')).toBeHidden();
  await expectToFit(page);
  await playFirstScene(page);
  await expect(message(page)).toHaveText(de.game.solved);
  await expect(page.locator('#next')).toBeFocused();
  await expectToFit(page);

  await page.reload();
  await expect(page.locator('#progress')).toContainText(de.start.progress(1, SCENES.length));
  await expect(page.locator('#scenes .done')).toHaveCount(1);
  await page.locator('#play').click();
  await expect(page.locator('#scene')).toHaveText(de.game.scene(2, de.scenes.lift.name));

  await page.evaluate((key) => localStorage.setItem(key, '{"x":1}'), KEY + 'solved');
  await page.reload();
  await expect(page.locator('#progress')).toHaveText(de.start.progress(0, SCENES.length));
});

for (let from = 0; from < SCENES.length; from += ACT) {
  const act = from / ACT + 1;
  test(`act ${act} can be solved one scene after the other`, async ({ page }) => {
    /* The solver alone needs up to a minute for all scenes of an act on GitHub */
    test.setTimeout(180_000);
    await page.addInitScript(
      ([key, ids]) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, ids);
      },
      [KEY + 'solved', JSON.stringify(SCENES.slice(0, from).map(({ id }) => id))] as const,
    );
    await open(page);
    await page.locator('#play').click();
    for (const [offset, plan] of SCENES.slice(from, from + ACT).entries()) {
      const i = from + offset;
      await expect(page.locator('#scene')).toHaveText(
        de.game.scene(i + 1, de.scenes[plan.id].name),
      );
      await replay(page, plan.id, solve(plan, true)!);
      const last = i === SCENES.length - 1;
      const endsAct = offset === ACT - 1;
      await expect(message(page)).toHaveText(
        last ? de.game.allSolved : endsAct ? de.game.actSolved(act) : de.game.solved,
      );
      await expect(page.locator('#next')).toBeFocused();
      if (endsAct) await page.locator('#home').click();
      else await page.keyboard.press('Enter');
    }
    await expect(page.locator('#progress')).toContainText(
      de.start.progress(from + ACT, SCENES.length),
    );
  });
}

test('the door is only open while there is a shadow on the lock', async ({ page }) => {
  await open(page);
  await openScene(page, 'keyhole');
  const door = page.locator('#picture .door');
  const lock = page.locator('#picture .keyhole');
  const status = page.locator('#status');
  await pass(page, 2);
  await expect(door).toHaveClass(/locked/);
  await expect(status).toHaveText(de.game.locks(0, 1));
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowDown');
  for (let i = 0; i < 60 && (await status.textContent()) !== de.game.locks(1, 1); i++)
    await pass(page, 2);
  await expect(status).toHaveText(de.game.locks(1, 1));
  await expect(lock).toHaveClass(/dark/);
  await expect(door).not.toHaveClass(/locked/);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowLeft');
  await pass(page, 60);
  await page.keyboard.up('ArrowLeft');
  await expect(lock).not.toHaveClass(/dark/);
  await expect(door).toHaveClass(/locked/);
});

test('a star counts once it is taken through the door, and stays won', async ({ page }) => {
  await open(page);
  await openScene(page, 'push');
  const star = page.locator('#picture .gold-star');
  await expect(star).not.toHaveClass(/owned/);
  await replay(page, 'push', solve({ ...first, sparks: [first.star] }, true)!);
  await expect(star).toHaveClass(/collected/);
  await expect(message(page)).toHaveText(`${de.game.solved} ${de.game.withStar}`);
  await page.locator('#next').click();
  await replay(page, 'lift', solve(SCENES[1], true)!);
  await expect(message(page)).toHaveText(de.game.solved);

  await page.reload();
  await expect(page.locator('#progress')).toContainText(de.start.stars(1, SCENES.length));
  await expect(page.locator('#scenes .done i')).toHaveCount(2);
  await expect(page.locator('#scenes .starred')).toHaveCount(1);
  await openScene(page, 'push');
  await expect(star).toHaveClass(/owned/);
  await replay(page, 'push', solve(first, true)!);
  await page.locator('#home').click();
  await expect(page.locator('#scenes .starred')).toHaveCount(1);
});

/* The computer that runs the tests may need some seconds to calculate music and applause */
const CALCULATED = { timeout: 15_000 };
test('a scene has sounds, and sounds and music can be switched off', async ({ page }) => {
  await page.addInitScript(() => {
    const count = (what: string) => {
      const { dataset } = document.documentElement;
      dataset[what] = String(Number(dataset[what] ?? 0) + 1);
    };
    const start = Reflect.get(AudioBufferSourceNode.prototype, 'start') as (
      ...when: (number | undefined)[]
    ) => void;
    AudioBufferSourceNode.prototype.start = function (...when) {
      /* Only the sound at the end of a scene is for both ears */
      const { numberOfChannels = 1 } = this.buffer ?? {};
      count(this.loop ? 'tunes' : numberOfChannels > 1 ? 'finales' : 'noises');
      start.apply(this, when);
    };
  });
  const heard = (what: 'tunes' | 'noises' | 'finales') =>
    page.evaluate((key) => Number(document.documentElement.dataset[key] ?? 0), what);
  const jump = async () => {
    const before = await heard('noises');
    await page.keyboard.press('Space');
    await until(page, 'in the air', ({ y }) => y < 380);
    await until(page, 'landed', ({ y }) => y === 410);
    return (await heard('noises')) - before;
  };
  await open(page);
  expect(await heard('noises')).toBe(0);
  await openScene(page, 'push');
  await expect.poll(() => heard('tunes'), CALCULATED).toBe(1);
  expect(await jump()).toBeGreaterThan(0);
  expect(await heard('finales')).toBe(0);
  await page.locator('#restart').click();
  await playFirstScene(page);
  await expect.poll(() => heard('finales'), CALCULATED).toBe(1);
  await page.locator('#home').click();
  await openScene(page, 'push');

  for (const id of ['sound', 'music']) {
    const button = page.locator(`#${id}`);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'false');
  }
  expect(await jump()).toBe(0);
  await page.reload();
  await openScene(page, 'push');
  await expect(page.locator('#music')).toHaveAttribute('aria-pressed', 'false');
  expect(await jump()).toBe(0);
  expect(await heard('tunes')).toBe(0);
  await page.locator('#music').click();
  await expect.poll(() => heard('tunes'), CALCULATED).toBe(1);
});

test('silk tears under the figure and is whole again after a while', async ({ page }) => {
  await open(page);
  await openScene(page, 'embers');
  const torn = page.locator('#picture .thing.torn');
  await page.keyboard.down('a');
  await until(page, 'at the edge', ({ x }) => x < 345);
  await page.keyboard.press('Space');
  await until(page, 'on the silk', ({ x, y }) => x < 300 && y === 430);
  await page.keyboard.up('a');
  await expect(torn).toHaveCount(0);
  await until(page, 'falling', ({ y }) => y > 440);
  await expect(torn).toHaveCount(1);
  await until(page, 'back at the start', ({ y }) => y === 460);
  await expect(message(page)).toHaveText(de.game.fall);
  await expect(torn).toHaveCount(0);
});

test('a pendulum swings by itself and carries the figure', async ({ page }) => {
  await open(page);
  await openScene(page, 'pendulum');
  const hanging = page.locator('#picture .thing');
  const side = async () =>
    Number(/[\d.]+/.exec((await hanging.getAttribute('transform')) ?? '')?.[0]);
  const middle = await side();
  await pass(page, 60);
  expect(await side()).toBeGreaterThan(middle + 20);
  /* The upper ends of the strings stay where they are */
  const slope = /M(-?[\d.]+) \S+L(-?[\d.]+)/.exec(
    (await page.locator('#picture .string').getAttribute('d')) ?? '',
  );
  expect(Number(slope?.[1])).toBeLessThan(Number(slope?.[2]) - 20);
  await page.keyboard.down('d');
  await until(page, 'at the edge', ({ x }) => x > 110);
  await page.keyboard.up('d');
  for (let i = 0; i < 200 && (await side()) > middle - 48; i++) await pass(page, 1);
  await page.keyboard.down('d');
  await page.keyboard.press('Space');
  await until(page, 'on the pendulum', ({ x }) => x > 320);
  await page.keyboard.up('d');
  await pass(page, 20);
  const [before, x] = [await side(), (await look(page)).x];
  await pass(page, 40);
  const moved = (await look(page)).x - x;
  expect(moved).toBeGreaterThan(40);
  /* The shadow is larger than the crate by this factor, and so is its way */
  expect(moved / ((await side()) - before)).toBeCloseTo(1.6, 1);
});

test('the lamp in the mirror casts a second shadow that moves the other way', async ({ page }) => {
  await open(page);
  await openScene(page, 'mirror');
  const xOf = async (selector: string) =>
    Number(/[\d.]+/.exec((await page.locator(selector).getAttribute('transform')) ?? '')?.[0]);
  const casts = page.locator('#picture .cast');
  await expect(casts).toHaveCount(2);
  await expect(page.locator('#picture .thing')).toHaveCount(1);
  const all = async () => [
    await xOf('#picture .cast >> nth=0'),
    await xOf('#picture .cast >> nth=1'),
    await xOf('#picture .lamp'),
    await xOf('#picture .twin'),
  ];
  await pass(page, 2);
  const [first1, second1, lamp1, twin1] = await all();
  await page.keyboard.down('ArrowRight');
  await pass(page, 30);
  await page.keyboard.up('ArrowRight');
  const [first2, second2, lamp2, twin2] = await all();
  expect(first2!).toBeLessThan(first1! - 50);
  expect(second2! - second1!).toBeCloseTo(first1! - first2!, 1);
  expect(lamp2!).toBeGreaterThan(lamp1! + 50);
  expect(twin1! - twin2!).toBeCloseTo(lamp2! - lamp1!, 1);
});

test('a shadow leaves a print on glowing paint, which fades', async ({ page }) => {
  await open(page);
  await openScene(page, 'reminder');
  const prints = page.locator('#picture .print:not(:empty)');
  await pass(page, 30);
  await expect(prints).toHaveCount(0);
  await page.keyboard.down('ArrowRight');
  await pass(page, 10);
  await page.keyboard.up('ArrowRight');
  await expect(prints).toHaveCount(1);
  const strength = async () => Number(await prints.getAttribute('opacity'));
  const before = await strength();
  await pass(page, 60);
  expect(await strength()).toBeLessThan(before - 0.2);
  await pass(page, 130);
  await expect(prints).toHaveCount(0);
});

test('counterweights sink under the figure and stay there without it', async ({ page }) => {
  await open(page);
  await openScene(page, 'weights');
  const heights = () =>
    page
      .locator('#picture .cast')
      .evaluateAll((casts) =>
        casts.map((cast) =>
          Number(/ (-?[\d.]+)\)/.exec(cast.getAttribute('transform') ?? '')?.[1]),
        ),
      );
  await expect(page.locator('#picture .wheel')).toHaveCount(2);
  await pass(page, 20);
  expect(await heights()).toEqual([420, 420]);
  await page.keyboard.down('d');
  await until(page, 'at the edge', ({ x }) => x > 100);
  await page.keyboard.press('Space');
  await until(page, 'on the book', ({ x, y }) => x > 200 && y > 420);
  await page.keyboard.up('d');
  await pass(page, 30);
  const [book, crate] = await heights();
  expect(book).toBeGreaterThan(440);
  expect(book! - 420).toBeCloseTo(420 - crate!, 1);
  expect((await look(page)).y).toBeCloseTo(book!, 1);
  await pass(page, 120);
  expect(await heights()).toEqual([510, 330]);
});

test('the lamp moves a shadow into candlelight, and there it does not carry', async ({ page }) => {
  await open(page);
  await openScene(page, 'candles');
  await expect(page.locator('#picture .candle')).toHaveCount(4);
  await page.keyboard.down('d');
  await until(page, 'on the crate', ({ x }) => x > 300);
  await page.keyboard.up('d');
  await pass(page, 20);
  expect((await look(page)).y).toBe(440);
  await dragLamp(page, -200);
  await until(page, 'falling through the hole', ({ y }) => y > 500);
  await pass(page, 20);
  await expect(message(page)).toHaveText(de.game.fall);
});

test('a step on a plate brings the crate closer to the lamp, and its shadow grows', async ({
  page,
}) => {
  await open(page);
  await openScene(page, 'rails');
  const width = async () => (await page.locator('#picture .cast .shadow').boundingBox())!.width;
  const small = await width();
  await page.keyboard.down('d');
  await until(page, 'on the plate', ({ x }) => x > 120);
  await page.keyboard.up('d');
  await expect(page.locator('#picture .plate')).toHaveClass(/pressed/);
  await pass(page, 100);
  expect((await width()) / small).toBeCloseTo(2, 1);
});

test('after a fall, the figure is back at the start', async ({ page }) => {
  await open(page);
  await openScene(page, 'push');
  await dragLamp(page, -100);
  await page.keyboard.down('d');
  await until(page, 'falling', ({ y }) => y > 500);
  await page.keyboard.up('d');
  await until(page, 'back at the start', ({ x }) => x === first.start[0]);
  await expect(message(page)).toHaveText(de.game.fall);
  expect(await look(page)).toMatchObject({ y: 410, lampX: 480, lampY: 110 });
  await expect(page.locator('#game')).not.toHaveClass(/solved/);
  await page.keyboard.down('d');
  await pass(page, 5);
  await expect(message(page)).toBeHidden();
});

/* Walks off the first ledge until the figure is back at the start */
async function fall(page: Page) {
  await page.keyboard.down('d');
  await until(page, 'falling', ({ y }) => y > 500);
  await page.keyboard.up('d');
  await until(page, 'back at the start', ({ x }) => x === first.start[0]);
}

test('after several failed attempts, the prompter has a clearer hint and shows the start', async ({
  page,
  isMobile,
}) => {
  await open(page);
  await openScene(page, 'push');
  const prompter = page.locator('#prompter');
  const button = page.locator('#show-way');
  const pale = page.locator('#picture.pale');
  await fall(page);
  /* Starting over without having tried anything does not count, but giving up does */
  await page.keyboard.press('r');
  await dragLamp(page, -50);
  await pass(page, 10);
  await page.keyboard.press('r');
  await expect(prompter).toBeHidden();
  await expect(page.locator('#hint')).toHaveText(de.scenes.push.hint);
  await fall(page);
  await expect(message(page)).toHaveText(`${de.game.fall} ${de.prompter.offer}`);
  await expect(page.locator('#tip')).toHaveText(de.scenes.push.tip);
  await expect(page.locator('#hint')).toBeVisible();
  await expectToFit(page);
  if (isMobile)
    for (const id of ['show-way', 'picture', 'figure-pad', 'lamp-pad'])
      await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 1 });

  await button.click();
  await expect(pale).toHaveCount(1);
  await expect(message(page)).toHaveText(de.prompter.showing);
  await expect(button).toHaveText(de.prompter.stop);
  await expect(button).toBeVisible({ visible: !isMobile });
  await until(page, 'carried by the shadow', ({ x, lampX }) => x > 600 && lampX === 260);
  await until(page, 'back at the start', ({ x }) => x === first.start[0]);
  await expect(message(page)).toHaveText(de.prompter.yourTurn);
  await expect(pale).toHaveCount(0);
  await expect(button).toHaveText(de.prompter.show);
  expect(await look(page)).toMatchObject({ y: 410, lampX: 480, lampY: 110 });

  /* Whoever starts to play takes over at once, from the start */
  await button.click();
  await until(page, 'on its way', ({ x }) => x > 150);
  await page.keyboard.down('a');
  await pass(page, 5);
  await page.keyboard.up('a');
  await expect(pale).toHaveCount(0);
  expect((await look(page)).x).toBeLessThan(first.start[0]);

  /* It stays until the scene is solved */
  await page.locator('#home').click();
  await openScene(page, 'lift');
  await expect(prompter).toBeHidden();
  await page.locator('#home').click();
  await openScene(page, 'push');
  await expect(prompter).toBeVisible();
  await playFirstScene(page);
  await page.locator('#home').click();
  await openScene(page, 'push');
  await expect(prompter).toBeHidden();
});

test('the shadow of thorns is deadly', async ({ page }) => {
  await open(page);
  await openScene(page, 'thorns');
  await page.keyboard.down('d');
  await until(page, 'at the edge', ({ x }) => x > 196);
  await page.keyboard.press('Space');
  await until(page, 'in the thorns', ({ x }) => x === 50);
  await page.keyboard.up('d');
  await expect(message(page)).toHaveText(de.game.thorns);
});

test('the door stays locked until all sparks are collected', async ({ page }) => {
  await open(page);
  await openScene(page, 'sparks');
  const door = page.locator('#picture .door');
  const status = page.locator('#status');
  await page.keyboard.down('d');
  await until(page, 'in front of the door', ({ x }) => x > 528);
  await page.keyboard.up('d');
  await pass(page, 20);
  await expect(door).toHaveClass(/locked/);
  await expect(status).toHaveText(de.game.sparks(0, 3));
  await expect(page.locator('#game')).not.toHaveClass(/solved/);

  await page.locator('#home').click();
  await openScene(page, 'sparks');
  await replay(page, 'sparks', solve(SCENES[4], true)!, async ({ state }) => {
    const found = [0, 1, 2].filter((i) => hasSpark(state, i)).length;
    expect(await status.textContent()).toBe(de.game.sparks(found, 3));
    expect(await page.locator('#picture .spark.collected').count()).toBe(found);
    expect((await door.getAttribute('class'))?.includes('locked')).toBe(found < 3);
  });
  await expect(message(page)).toHaveText(de.game.solved);
});

test('the lamp follows mouse and arrow keys, at its own speed and within its area', async ({
  page,
}) => {
  await open(page);
  await openScene(page, 'push');
  await dragLamp(page, 60, 20);
  await pass(page, 5);
  const soon = await look(page);
  expect(soon.lampX).toBeGreaterThan(480);
  expect(soon.lampX).toBeLessThan(510);
  await until(page, 'lamp at the pointer', ({ lampX }) => Math.abs(lampX - 540) < 1);
  await pass(page, 20);
  expect(Math.abs((await look(page)).lampY - 130)).toBeLessThan(1);
  await dragLamp(page, 0, 200);
  await pass(page, 60);
  expect((await look(page)).lampY).toBe(first.area[3]);

  await page.keyboard.down('ArrowLeft');
  await until(page, 'lamp at the left border', ({ lampX }) => lampX === first.area[0]);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('r');
  expect(await look(page)).toMatchObject({ lampX: 480, lampY: 110 });
});

test('the time stands still while the page is covered and after leaving the scene', async ({
  page,
}) => {
  await open(page);
  await openScene(page, 'push');
  const cover = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const jump = async () => {
    await page.keyboard.press('Space');
    await until(page, 'in the air', ({ y }) => y < 380);
    return look(page);
  };
  const covered = await jump();
  await page.keyboard.down('d');
  await cover(true);
  await pass(page, 200);
  expect(await look(page)).toEqual(covered);
  await cover(false);
  await until(page, 'landed', ({ y }) => y === 410);
  expect((await look(page)).x, 'the key counts as released').toBe(covered.x);
  await page.keyboard.up('d');

  const left = await jump();
  await page.locator('#home').click();
  await pass(page, 200);
  expect(await look(page)).toEqual(left);
  await openScene(page, 'push');
  await pass(page, 10);
  expect(await look(page)).toMatchObject({ x: 60, y: 410 });
});

test('the time only starts after the intro', async ({ page }) => {
  /* The intro stays away from controlled browsers, so this one pretends not to be one */
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  );
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('./');
  await expect(page.locator('#softcap-splash')).toBeVisible();
  /* Nobody can click during the intro, so the page does it */
  await page.evaluate(() => {
    document.getElementById('play')?.click();
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      document.body.dataset.pictures = String(Number(document.body.dataset.pictures ?? 0) + 1);
      return original(callback);
    };
  });
  const pictures = () => page.evaluate(() => Number(document.body.dataset.pictures ?? 0));
  await pass(page, 60);
  await expect(page.locator('#softcap-splash')).toBeVisible();
  expect(await pictures()).toBe(0);
  await page.clock.runFor(4000);
  await expect(page.locator('#softcap-splash')).toHaveCount(0);
  await pass(page, 10);
  expect(await pictures()).toBeGreaterThan(5);
});

test('holding the space bar on arrival does not skip the message', async ({ page }) => {
  await open(page);
  await page.locator('#play').click();
  await playFirstScene(page);
  /* The second "down" without an "up" is a repetition. Its first target was the stage. */
  await page.locator('#picture').focus();
  await page.keyboard.down('Space');
  await page.locator('#next').focus();
  await page.keyboard.down('Space');
  await page.keyboard.up('Space');
  await expect(page.locator('#scene')).toHaveText(de.game.scene(1, de.scenes.push.name));
});

test.describe('with animations', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('the curtain opens, closes on success and never keeps anyone waiting', async ({ page }) => {
    await open(page);
    await page.locator('#play').click();
    const sign = page.locator('#sign');
    /* How much of the picture the two halves cover */
    const covered = () =>
      page.evaluate(() => {
        const { left, right, width } = document.getElementById('picture')!.getBoundingClientRect();
        const halves = [...document.querySelectorAll('#drapes div')].map((half) => {
          const box = half.getBoundingClientRect();
          return Math.max(0, Math.min(box.right, right) - Math.max(box.left, left));
        });
        return Math.round((halves.reduce((a, b) => a + b) / width) * 100);
      });
    /* Before the scene, the sign names it. Then the curtain opens by itself. */
    await expect(sign).toBeInViewport({ ratio: 1 });
    await expect(sign).toContainText(de.game.place(1, 1));
    await expect(sign).toContainText(de.scenes.push.name);
    expect(await covered()).toBe(100);
    await page.clock.runFor(1500);
    await expect.poll(covered).toBe(0);
    await expect(sign).not.toBeInViewport();
    await playFirstScene(page);
    await expect(page.locator('#confetti i')).not.toHaveCount(0);
    await expect.poll(covered).toBe(100);
    await expect(sign).toBeHidden();
    await page.locator('#next').click();
    await expect(page.locator('#scene')).toHaveText(de.game.scene(2, de.scenes.lift.name));
    await expect(page.locator('#confetti i')).toHaveCount(0);
    /* Whoever starts to play opens it at once */
    await expect(sign).toContainText(de.scenes.lift.name);
    expect(await covered()).toBe(100);
    await page.keyboard.down('d');
    await expect.poll(covered).toBe(0);
    await page.keyboard.up('d');
  });

  test('the figure gives way when it lands', async ({ page }) => {
    await open(page);
    await openScene(page, 'push');
    const height = () =>
      page.evaluate(() => {
        const transform = document.querySelector('#picture .body')?.getAttribute('transform');
        return Number(transform?.match(/[\d.]+(?=\))/)?.[0]);
      });
    await page.keyboard.press('Space');
    await until(page, 'in the air', ({ y }) => y < 380);
    expect(await height()).toBe(1);
    await until(page, 'landed', ({ y }) => y === 410);
    expect(await height()).toBeLessThan(0.9);
    await pass(page, 20);
    expect(await height()).toBe(1);
  });
});

test('the start screen shows one act, and the buttons switch between them', async ({ page }) => {
  const ids = SCENES.slice(0, ACT + 3).map(({ id }) => id);
  await page.addInitScript(
    ([prefix, solved, stars]) => {
      localStorage.setItem(`${prefix}solved`, solved);
      localStorage.setItem(`${prefix}stars`, stars);
    },
    [KEY, JSON.stringify(ids), JSON.stringify(ids.slice(ACT - 1))] as const,
  );
  await open(page);
  const acts = page.locator('#acts button');
  const chosen = page.locator(':is(#acts, #chance) [aria-pressed="true"]');
  const scenes = page.locator('#scenes button');
  const label = (act: number, done: number, stars = 0) =>
    `${de.start.act(act)}, ${de.acts[act - 1]}: ${de.start.progress(done, ACT)}, ${de.start.stars(stars, ACT)}`;
  await expect(acts).toHaveCount(SCENES.length / ACT);
  await expectToFit(page);

  /* The act with the next scene */
  await expect(chosen).toHaveAccessibleName(label(2, 3, 3));
  const upcoming = SCENES[ACT + 3]!;
  await expect(page.locator('#play')).toHaveAccessibleName(
    de.start.playScene(ACT + 4, de.scenes[upcoming.id].name),
  );
  await expect(page.locator('#scenes .upcoming')).toContainText(de.scenes[upcoming.id].name);
  await expect(page.locator('#acts').getByText(de.start.played)).toHaveCount(1);
  await expect(scenes).toHaveCount(ACT);
  await expect(page.locator('#scenes .done')).toHaveCount(3);

  await acts.first().click();
  await expect(chosen).toHaveAccessibleName(label(1, ACT, 1));
  await expect(chosen).toBeFocused();
  await expect(page.locator('#scenes .done')).toHaveCount(ACT);

  /* After a scene, its act is still there */
  await acts.last().click();
  await scenes.last().click();
  const last = SCENES.at(-1)!;
  await expect(page.locator('#scene')).toHaveText(
    de.game.scene(SCENES.length, de.scenes[last.id].name),
  );
  await page.locator('#home').click();
  await expect(chosen).toHaveAccessibleName(label(SCENES.length / ACT, 0));
});

/* The way of a random scene, with where the rules put the figure after every action */
function turnsOf(random: RandomScene) {
  const { plan, way } = readRandom(random);
  const scene = readScene(plan);
  let state = begin(scene);
  return way.map((action) => {
    for (let i = 0; i < ACTION && !state.solved; i++)
      state = tick(scene, state, inputFor(action, state, i));
    return { action, state };
  });
}
/* The random scene on the page */
async function rolled(page: Page) {
  const heading = await page.locator('#scene').textContent();
  const found = RANDOM.find(
    ({ level, number }) => de.random.scene(de.random.levels[level], number) === heading,
  );
  if (!found) throw new Error(`No random scene: ${heading}`);
  return found;
}

test('random scenes of every level can be solved', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const random = page.locator('#chance button');
  const levels = page.locator('#levels button');
  await expect(page.locator('#random')).toBeHidden();
  await random.click();
  await expect(page.locator('#scenes')).toBeHidden();
  await expect(levels).toHaveCount(LEVEL_NAMES.length);
  await expectToFit(page);
  for (const [i, level] of LEVEL_NAMES.entries()) {
    await levels.nth(i).click();
    const scene = await rolled(page);
    expect(scene.level).toBe(level);
    await expectToFit(page);
    await replay(page, readRandom(scene).plan, turnsOf(scene));
    await expect(message(page)).toHaveText(de.game.solved);
    if (i === 0) {
      /* On to another one of the same level */
      await page.locator('#next').click();
      const after = await rolled(page);
      expect(after.level).toBe(level);
      expect(after.id).not.toBe(scene.id);
    }
    await page.locator('#home').click();
    await expect(random).toHaveAttribute('aria-pressed', 'true');
    await expect(levels.nth(i)).toHaveAccessibleName(
      new RegExp(de.start.progress(1, scenesOf(level).length)),
    );
  }
  /* The acts are counted on their own */
  await expect(page.locator('#progress')).toHaveText(de.start.progress(0, SCENES.length));
  await page.reload();
  await expect(random).toHaveAccessibleName(
    new RegExp(de.start.progress(LEVEL_NAMES.length, RANDOM.length)),
  );
});

test('a level of random scenes ends with applause and can be played again', async ({ page }) => {
  const scenes = scenesOf('easy');
  const last = scenes.at(-1)!;
  const others = scenes.slice(0, -1).map(({ id }) => id);
  await page.addInitScript(([key, ids]) => localStorage.setItem(key, ids), [
    KEY + 'random-solved',
    JSON.stringify([...others, 'unknown']),
  ] as const);
  await open(page);
  await page.locator('#chance button').click();
  const easy = page.locator('#levels button').first();
  await easy.click();
  expect((await rolled(page)).id).toBe(last.id);
  await replay(page, readRandom(last).plan, turnsOf(last));
  await expect(message(page)).toHaveText(de.random.levelSolved(de.random.levels.easy));
  await page.locator('#next').click();
  await expect(easy).toHaveClass(/done/);
  await easy.click();
  expect((await rolled(page)).level).toBe('easy');
});

test('the prompter also knows random scenes', async ({ page }) => {
  await open(page);
  await page.locator('#chance button').click();
  await page.locator('#levels button').first().click();
  for (let i = 0; i < 3; i++) {
    /* Not the lamp, which may already be at the border of its area */
    await page.keyboard.down('a');
    await pass(page, 5);
    await page.keyboard.up('a');
    await page.keyboard.press('r');
  }
  await expect(page.locator('#tip')).toContainText(de.random.tip);
  await page.locator('#show-way').click();
  await expect(message(page)).toHaveText(de.prompter.showing);
  /* Long enough for the longest way at half speed, and the pause after it */
  const longest = Math.max(...RANDOM.map((scene) => startOf(readRandom(scene).way).length));
  for (
    let i = 0;
    i < longest + 8 && (await message(page).textContent()) !== de.prompter.yourTurn;
    i++
  )
    await pass(page, 2 * ACTION + 2);
  await expect(message(page)).toHaveText(de.prompter.yourTurn);
});

test('the lamp on the start screen follows the pointer', async ({ page }) => {
  await open(page);
  const lamp = page.locator('#hero .lamp');
  const before = await lamp.getAttribute('transform');
  const box = (await page.locator('#hero-picture').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3);
  expect(await lamp.getAttribute('transform')).not.toBe(before);
});

test.describe('on a phone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile);
  });

  const view = (page: Page) =>
    page.evaluate(() =>
      (document.querySelector('#picture svg')?.getAttribute('viewBox') ?? '')
        .split(' ')
        .map(Number),
    );

  test('two thumbs walk, jump and move the lamp at the same time', async ({ page }) => {
    await open(page);
    await openScene(page, 'push');
    const cdp = await page.context().newCDPSession(page);
    const middle = async (selector: string, id: number) => {
      const box = (await page.locator(selector).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
    };
    const left = await middle('#figure-pad', 1);
    const right = await middle('#lamp-pad', 2);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: object[]) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: touchPoints as { x: number; y: number }[],
      });
    /* The browser reports a movement a little later, so every step waits until the pad shows it */
    const pad = page.locator('#figure-pad');
    await touch('touchStart', left);
    await touch('touchStart', left, right);
    const walking = { ...left, x: left.x + 20 };
    const moved = { ...right, x: right.x - 60 };
    await touch('touchMove', walking, moved);
    await expect(pad).toHaveClass(/right/);
    await pass(page, 4);
    expect((await look(page)).y, 'walking alone does not jump').toBe(410);
    const jumping = { ...walking, y: left.y - 40 };
    await touch('touchMove', jumping, moved);
    await expect(pad).toHaveClass(/up/);
    await pass(page, 12);
    const now = await look(page);
    expect(now.x).toBeGreaterThan(90);
    expect(now.y).toBeLessThan(380);
    expect(now.lampX).toBeLessThan(440);
    /* A finger that is missing from the list has been lifted. The other one goes on. */
    await touch('touchMove', jumping);
    await pass(page, 6);
    expect((await look(page)).x).toBeGreaterThan(now.x);
    /* Still up there after landing: only a new swipe jumps again */
    await until(page, 'landed', ({ y }) => y === 410);
    await touch('touchMove', { ...jumping, x: jumping.x - 60, y: jumping.y - 30 });
    await expect(pad).toHaveClass(/left/);
    await pass(page, 3);
    const back = await look(page);
    expect(back.y).toBe(410);
    await pass(page, 3);
    expect((await look(page)).x, 'turns around').toBeLessThan(back.x);
    await touch('touchMove', { ...jumping, y: jumping.y + 20 });
    await expect(pad).not.toHaveClass(/up/);
    await touch('touchMove', { ...jumping, y: jumping.y - 20 });
    await expect(pad).toHaveClass(/up/);
    await pass(page, 4);
    expect((await look(page)).y, 'jumps again').toBeLessThan(400);
    await touch('touchEnd');
    await pass(page, 5);
    const { x } = await look(page);
    await pass(page, 5);
    expect((await look(page)).x).toBe(x);
    expect(await page.evaluate(() => [scrollX, visualViewport?.scale])).toEqual([0, 1]);
  });

  test('the camera follows the figure, and the lamp also obeys from outside', async ({ page }) => {
    await open(page);
    await openScene(page, 'finale');
    const stage = (await page.locator('#picture').boundingBox())!;
    expect(stage.height).toBeGreaterThan(280);
    const [x0, , width] = await view(page);
    expect(x0).toBe(0);
    expect(width).toBeLessThan(WIDTH * 0.7);
    await expect(page.locator('.to-door')).toHaveClass(/shown/);

    /* As far to the right as it goes */
    await dragLamp(page, 300);
    await until(page, 'lamp on the right', ({ lampX }) => lampX === 680);
    await expect(page.locator('.to-lamp')).toHaveClass(/shown/);
    const x = stage.x + stage.width / 2;
    const y = stage.y + stage.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 100, y);
    await page.mouse.up();
    await pass(page, 60);
    expect((await look(page)).lampX).toBeLessThan(520);
    await expect(page.locator('.to-lamp')).not.toHaveClass(/shown/);

    await page.locator('#home').click();
    await openScene(page, 'sparks');
    const [before] = await view(page);
    await page.keyboard.down('d');
    await until(page, 'on the right', ({ x }) => x > 540);
    await page.keyboard.up('d');
    await pass(page, 60);
    expect((await view(page))[0]).toBeGreaterThan(before! + 40);
  });

  test('nothing else can be hit or selected by mistake while playing', async ({ page }) => {
    for (const [width, height] of [
      [360, 740],
      [740, 360],
    ] as const) {
      await page.setViewportSize({ width, height });
      await open(page);
      await openScene(page, 'sparks');
      await expectToFit(page);
      const pad = (await page.locator('#figure-pad').boundingBox())!;
      const help = (await page.locator('#help').boundingBox())!;
      const restart = (await page.locator('#restart').boundingBox())!;
      const stage = (await page.locator('#stage').boundingBox())!;
      expect(restart.y + restart.height).toBeLessThan(stage.y);
      expect(help.y - pad.y - pad.height).toBeGreaterThan(60);
      /* As if a finger had been held on every text */
      const selected = await page.evaluate(() => {
        getSelection()?.selectAllChildren(document.getElementById('game')!);
        return getSelection()?.toString().trim();
      });
      expect(selected).toBe('');
    }
    await page.locator('#restart').click();
    expect(await look(page)).toMatchObject({ x: SCENES[4].start[0] });
  });

  test('in landscape format, stage and pads fit on the screen together', async ({ page }) => {
    await page.setViewportSize({ width: 740, height: 360 });
    await open(page);
    await openScene(page, 'push');
    for (const id of ['picture', 'figure-pad', 'lamp-pad'])
      await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 1 });
    expect((await view(page))[2]).toBeCloseTo(WIDTH, -1);
    /* The stage takes all the room between the pads */
    expect((await page.locator('#stage').boundingBox())!.width).toBeGreaterThan(500);
    await expectToFit(page);

    /* The prompter lies on the stage and gives way once the figure walks */
    for (let i = 0; i < 3; i++) await fall(page);
    await expect(page.locator('#show-way')).toBeInViewport({ ratio: 1 });
    for (const id of ['picture', 'figure-pad', 'lamp-pad'])
      await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 1 });
    await page.locator('#show-way').tap();
    await expect(page.locator('#picture.pale')).toHaveCount(1);
    await expect(page.locator('#prompter')).toBeHidden();
    await page.locator('#figure-pad').tap();
    await expect(page.locator('#picture.pale')).toHaveCount(0);
    await expect(page.locator('#prompter')).toBeVisible();
  });
});

test('starts in the language of the browser and remembers another one', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText(de.title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#language').selectOption('en');
  await expect(page.locator('h1')).toHaveText(en.title);
  await expect(page.locator('#progress')).toHaveText(en.start.progress(0, SCENES.length));
  await page.reload();
  await expect(page.locator('h1')).toHaveText(en.title);
  await expect(page).toHaveTitle(en.title);
  await page.locator('#play').click();
  await expect(page.locator('#hint')).toHaveText(en.scenes.push.hint);
  await expectToFit(page);
});

test.describe('without a translation', () => {
  test.use({ locale: 'fr-FR' });
  test('starts in English', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('h1')).toHaveText(en.title);
  });
});
