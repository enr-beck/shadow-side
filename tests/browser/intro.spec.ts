/* The intro of Soft Cap Games: runs once before the game and keeps all input to itself. */
import { expect, type Page, test } from '@playwright/test';
import { watchErrors } from './helpers.ts';

const intro = (page: Page) => page.locator('#softcap-splash');

/* Time only passes with runFor, so that a slow computer does not miss the intro */
test.beforeEach(async ({ page }) => {
  watchErrors(page);
  /* The intro stays away from controlled browsers, so this one pretends not to be one */
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  );
  const now = Date.now();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(now + 1000);
  await page.goto('./');
  await expect(intro(page)).toBeVisible();
});

test('ends by itself and does not come back after a reload', async ({ page }) => {
  await page.clock.runFor(2000);
  await expect(intro(page)).toBeVisible();
  await page.clock.runFor(2000);
  await expect(intro(page)).toHaveCount(0);
  await expect(page.locator('#start')).toBeVisible();
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await expect(intro(page)).toHaveCount(0);
});

for (const input of ['click', 'key'])
  test(`a ${input} that skips it does not reach the game`, async ({ page }) => {
    /* The intro ignores input in the first moment */
    await page.clock.runFor(500);
    const play = page.locator('#play');
    await play.focus();
    const box = (await play.boundingBox())!;
    const act = () =>
      input === 'key'
        ? page.keyboard.press('Enter')
        : page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await act();
    await page.clock.runFor(500);
    await expect(intro(page)).toHaveCount(0);
    await expect(page.locator('#start')).toBeVisible();
    await expect(page.locator('#game')).toBeHidden();
    /* Without the intro, the same input starts the game */
    await act();
    await expect(page.locator('#game')).toBeVisible();
  });
