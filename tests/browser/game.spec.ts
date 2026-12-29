/* The example game: playing a round, the record and the languages. */
import { expect, type Page, test } from '@playwright/test';
import { LANGUAGES } from '../../src/lang/index.ts';
import { SECONDS } from '../../src/rules.ts';
import { expectToFit, watchErrors } from './helpers.ts';

const { de, en } = LANGUAGES;
const points = (page: Page) => page.locator('#points');

test.beforeEach(({ page }) => {
  watchErrors(page);
});

test('a round counts hits and misses and remembers the record', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await expectToFit(page);
  await page.locator('#play').click();
  await expect(page.locator('#start')).toBeHidden();
  await expect(points(page)).toHaveText(de.game.points(0));
  for (let i = 0; i < 3; i++) await page.locator('#fields .lit').click();
  await expect(points(page)).toHaveText(de.game.points(3));
  await page.locator('#fields button:not(.lit)').first().click();
  await expect(points(page)).toHaveText(de.game.points(2));
  await expectToFit(page);

  await page.clock.runFor(SECONDS * 1000 + 200);
  await expect(page.locator('#result')).toHaveText(de.game.points(2));
  await expect(page.locator('#record')).toHaveText(de.end.record);
  await expect(page.locator('#again')).toBeFocused();
  await expectToFit(page);

  await page.locator('#again').click();
  await page.clock.runFor(SECONDS * 1000 + 200);
  await expect(page.locator('#record')).toHaveText(de.end.best(2));
  await page.reload();
  await expect(page.locator('#best')).toHaveText(de.end.best(2));
});

test('starts in the language of the browser and remembers another one', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText(de.title);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#language').selectOption('en');
  await expect(page.locator('h1')).toHaveText(en.title);
  await page.reload();
  await expect(page.locator('h1')).toHaveText(en.title);
  await expect(page).toHaveTitle(en.title);
});

test.describe('without a translation', () => {
  test.use({ locale: 'fr-FR' });
  test('starts in English', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('h1')).toHaveText(en.title);
  });
});
