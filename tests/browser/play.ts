/* Plays on the page. The time of the page stands still and only passes here, so that a slow computer does
   not change what happens. */
import { expect, type Page } from '@playwright/test';
import { ACTION } from '../../src/prompter.ts';
import { begin, FIGURE_WIDTH, HEIGHT, readScene, STEP } from '../../src/rules.ts';
import { ACT, type Plan, type SceneId, SCENES } from '../../src/scenes.ts';
import type { Turn } from '../solver.ts';

/* A picture of the page, in milliseconds. Playwright's clock always uses this value. */
const PICTURE = 16;
const START = Date.parse('2027-01-01T12:00:00Z');

/* Opens the page and stops its time */
export async function open(page: Page, url = './') {
  await page.clock.install({ time: START });
  await page.goto(url);
  await page.clock.pauseAt(START + 60_000);
}
export const pass = (page: Page, pictures: number) => page.clock.runFor(pictures * PICTURE);

export async function openScene(page: Page, id: SceneId) {
  const i = SCENES.findIndex((s) => s.id === id);
  await page
    .locator('#acts button')
    .nth(Math.floor(i / ACT))
    .click();
  await page
    .locator('#scenes button')
    .nth(i % ACT)
    .click();
}

/* Where the figure (its left edge and feet) and the lamp are drawn */
export async function look(page: Page) {
  const [figure, lamp] = await page.evaluate(() =>
    ['figure', 'lamp'].map((part) => {
      const transform =
        document.querySelector(`#picture .${part}`)?.getAttribute('transform') ?? '';
      return (transform.match(/-?[\d.]+/g) ?? []).map(Number);
    }),
  );
  return { x: figure![0]! - FIGURE_WIDTH / 2, y: figure![1]!, lampX: lamp![0]!, lampY: lamp![1]! };
}
type Look = Awaited<ReturnType<typeof look>>;

/* Lets the time pass until the figure or the lamp is where it should be */
export async function until(page: Page, what: string, reached: (now: Look) => boolean) {
  for (let i = 0; i < 400; i++) {
    if (reached(await look(page))) return;
    await pass(page, 1);
  }
  throw new Error(`Never happened: ${what}. ${JSON.stringify(await look(page))}`);
}

/* Drags the lamp with the mouse by this much, in units of the stage. Starts at the lamp. */
export async function dragLamp(page: Page, x: number, y = 0) {
  const lamp = (await page.locator('#picture .lamp .glow').boundingBox())!;
  const size = (await page.locator('#picture svg').boundingBox())!.height / HEIGHT;
  const [fromX, fromY] = [lamp.x + lamp.width / 2, lamp.y + lamp.height / 2];
  await page.mouse.move(fromX, fromY);
  await page.mouse.down();
  await page.mouse.move(fromX + x * size, fromY + y * size, { steps: 4 });
  await page.mouse.up();
}

/* The first scene: onto the shadow, push it to the right with the lamp, and on to the door */
export async function playFirstScene(page: Page) {
  await expect(page.locator('#game')).toBeVisible();
  await page.keyboard.down('d');
  await until(page, 'at the edge', ({ x }) => x > 220);
  await page.keyboard.press('Space');
  await until(page, 'on the shadow', ({ x, y }) => x > 400 && y === 410);
  await page.keyboard.up('d');
  await dragLamp(page, -220);
  await until(page, 'lamp on the left', ({ lampX }) => lampX < 261);
  await page.keyboard.down('d');
  await until(page, 'at the edge of the shadow', ({ x }) => x > 640);
  await page.keyboard.press('Space');
  await until(page, 'at the door', ({ x }) => x > 842);
  await page.keyboard.up('d');
  await expect(page.locator('#game')).toHaveClass(/solved/);
}

/* Plays what the solver has found, with the keyboard. After every action, the figure on the page has to
   be exactly where the rules put it. */
export async function replay(
  page: Page,
  scene: SceneId | Plan,
  turns: Turn[],
  check?: (turn: Turn) => Promise<void>,
) {
  const plan = typeof scene === 'string' ? SCENES.find((s) => s.id === scene)! : scene;
  const { id } = plan;
  const start = begin(readScene(plan));
  expect(await look(page)).toMatchObject({ x: start.x, y: start.y });
  let held: string[] = [];
  /* The first picture only starts the time */
  let pictures = 1;
  await pass(page, 1);
  for (const [i, turn] of turns.entries()) {
    const { walk, jump, lamp } = turn.action;
    const keys = [
      walk < 0 ? 'a' : walk > 0 ? 'd' : '',
      lamp[0] < 0 ? 'ArrowLeft' : lamp[0] > 0 ? 'ArrowRight' : '',
      lamp[1] < 0 ? 'ArrowUp' : lamp[1] > 0 ? 'ArrowDown' : '',
    ].filter(Boolean);
    for (const key of held) if (!keys.includes(key)) await page.keyboard.up(key);
    for (const key of keys) if (!held.includes(key)) await page.keyboard.down(key);
    held = keys;
    if (jump) await page.keyboard.press('Space');
    const due = 1 + Math.ceil(((i + 1) * ACTION * STEP * 1000) / PICTURE - 1e-3);
    await pass(page, due - pictures);
    pictures = due;
    const now = await look(page);
    for (const key of ['x', 'y', 'lampX', 'lampY'] as const)
      expect(Math.abs(now[key] - turn.state[key]), `${id}, action ${i}: ${key}`).toBeLessThan(0.02);
    await check?.(turn);
  }
  for (const key of held) await page.keyboard.up(key);
}
