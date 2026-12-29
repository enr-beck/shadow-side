/* Installed app: starting without a network, switching to a new version, and the manifest. */
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { LANGUAGES } from '../../src/lang/index.ts';
import { SECONDS } from '../../src/rules.ts';
import { DIST, test } from './server.ts';

const waitForWorker = (page: Page) =>
  page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');

/* Copy of the build that differs only in its version */
async function buildNewVersion(folder: string) {
  await cp(DIST, folder, { recursive: true });
  const replace = async (name: string, search: RegExp, replacement: string) => {
    const file = path.join(folder, name);
    const source = await readFile(file, 'utf8');
    expect(source).toMatch(search);
    await writeFile(file, source.replace(search, replacement));
  };
  await replace('index.html', /name="version" content="\w+"/, 'name="version" content="newer"');
  await replace('service-worker.js', /^const VERSION = .*;/, 'const VERSION = "newer";');
}

test('starts and plays without a network', async ({ page, server }) => {
  await page.goto(server.url);
  await waitForWorker(page);
  server.online = false;
  await page.reload();
  await expect(page.locator('h1')).toHaveText(LANGUAGES.de.title);
  /* The intro and the font are part of the offline copy */
  expect(await page.evaluate(() => typeof softCapSplash)).toBe('object');
  expect(
    await page.evaluate(() => document.fonts.load('600 20px Fredoka').then((f) => f.length)),
  ).toBe(1);
  await page.locator('#play').click();
  await page.locator('#fields .lit').click();
  await expect(page.locator('#points')).toHaveText(LANGUAGES.de.game.points(1));
});

test('points out a new version, but not during a round', async ({ page, server }, testInfo) => {
  await page.clock.install();
  await page.goto(server.url);
  await waitForWorker(page);
  const notice = page.locator('#update');
  await expect(notice).toBeHidden();
  await page.locator('#play').click();

  const folder = testInfo.outputPath('new-version');
  await buildNewVersion(folder);
  server.root = folder;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(notice).not.toHaveAttribute('hidden');
  await expect(notice).toBeHidden();

  await page.clock.runFor(SECONDS * 1000 + 200);
  await expect(notice).toBeVisible();
  await page.locator('#reload').click();
  await expect(page.locator('#version')).toHaveText(LANGUAGES.de.start.version('newe'));
  await expect(notice).toBeHidden();
});

test('can be installed, in the chosen language', async ({ page, server }) => {
  await page.goto(server.url);
  const manifest = async () => {
    const href = await page.locator('#manifest').evaluate((e: HTMLLinkElement) => e.href);
    const response = await page.request.get(href);
    return { href, ...((await response.json()) as { name: string; icons: { src: string }[] }) };
  };
  const german = await manifest();
  expect(german.name).toBe(LANGUAGES.de.title);
  for (const { src } of german.icons)
    expect((await page.request.get(new URL(src, german.href).href)).status(), src).toBe(200);
  await page.locator('#language').selectOption('en');
  expect((await manifest()).name).toBe(LANGUAGES.en.title);
  /* Chromium's own check */
  await waitForWorker(page);
  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  expect(installabilityErrors.filter((e) => e.errorId !== 'in-incognito')).toEqual([]);
});
