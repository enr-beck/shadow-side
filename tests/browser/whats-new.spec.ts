/* "What's new?", made from the same files as the game. */
import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { parseChangelog } from '../../src/changelog.ts';
import { LANGUAGES } from '../../src/lang/index.ts';
import { expectToFit, KEY, watchErrors } from './helpers.ts';

const read = (file: string) =>
  parseChangelog(readFileSync(new URL('../../' + file, import.meta.url), 'utf8'));
const versions = { de: read('CHANGELOG.de.md'), en: read('CHANGELOG.md') };
const PAGES = Math.ceil(versions.de.length / 10);

const open = async (page: Page) => {
  await page.locator('#whats-new').click();
  await expect(page.locator('#changelog')).toBeVisible();
};

test.beforeEach(({ page }) => {
  watchErrors(page);
});

test('shows all versions page by page in the chosen language', async ({ page }) => {
  await page.goto('./');
  for (const language of ['de', 'en'] as const) {
    await page.locator('#language').selectOption(language);
    await open(page);
    await expect(page.locator('#versions details[open]')).toHaveCount(1);
    const titles: string[] = [];
    for (let n = 1; n <= PAGES; n++) {
      if (PAGES > 1)
        await expect(page.locator('#page')).toHaveText(
          LANGUAGES[language].changelog.page(n, PAGES),
        );
      titles.push(...(await page.locator('#versions h4').allTextContents()));
      await expectToFit(page);
      if (n < PAGES) await page.locator('#older').click();
    }
    expect(titles).toEqual(versions[language].map((v) => v.title));
    await expect(page.locator('#versions')).not.toContainText('github.com');
    await page.keyboard.press('Escape');
    await expect(page.locator('#start')).toBeVisible();
    await expect(page.locator('#whats-new')).toBeFocused();
  }
});

test('counts unread versions, but none on the very first visit', async ({ page }) => {
  await page.goto('./');
  const count = page.locator('#unread');
  await expect(count).toBeHidden();
  await page.evaluate((key) => localStorage.setItem(key, '"0.0.1"'), KEY + 'seen-version');
  await page.reload();
  await expect(count).toHaveText(LANGUAGES.de.changelog.unreadCount(versions.de.length));
  await open(page);
  await expect(page.locator('#versions .fresh')).toHaveCount(Math.min(10, versions.de.length));
  await page.locator('#changelog-back').click();
  await expect(count).toBeHidden();
  await page.reload();
  await expect(count).toBeHidden();
});
