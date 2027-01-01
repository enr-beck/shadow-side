/* The music box: on the start screen and in all views, after the first input, and while the player is elsewhere. */
import { expect, type Page, test } from '@playwright/test';
import { KEY, watchErrors } from './helpers.ts';

/* The computer that runs the tests may need some seconds to calculate the music */
const CALCULATED = { timeout: 15_000 };

/* The page tells what its music does. It writes that to the console, because whenever Playwright asks the page
   something itself, the browser takes that for an input and allows sound. */
async function listen(page: Page) {
  const heard: string[] = [];
  page.on('console', (message) => {
    const [, what] = /^music: (.+)/.exec(message.text()) ?? [];
    if (what) heard.push(what);
  });
  await page.addInitScript(() => {
    const tell = (what: string) => console.log(`music: ${what}`);
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor() {
        super();
        tell('prepared');
        this.addEventListener('statechange', () => tell(this.state));
        Object.assign(window, { heardContext: this });
      }
    };
    const start = Reflect.get(AudioBufferSourceNode.prototype, 'start') as (
      ...when: (number | undefined)[]
    ) => void;
    AudioBufferSourceNode.prototype.start = function (...when) {
      if (this.loop) tell('tune');
      start.apply(this, when);
    };
  });
  return heard;
}

/* How many seconds have been heard since the music was prepared */
const position = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { heardContext?: AudioContext }).heardContext?.currentTime ?? 0,
  );
const runs = async (page: Page) => {
  const before = await position(page);
  await page.waitForTimeout(300);
  return (await position(page)) > before;
};
const expectMusic = (page: Page, plays: boolean) =>
  expect.poll(() => runs(page), CALCULATED).toBe(plays);

/* Playwright's pages always have the focus and are never covered, so both are only pretended */
const WAYS = {
  'in another tab': async (page: Page, away: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, away),
  'in another window': async (page: Page, away: boolean) =>
    page.evaluate((type) => dispatchEvent(new Event(type)), away ? 'blur' : 'focus'),
};

test.beforeEach(({ page }) => {
  watchErrors(page);
});

test('starts on the start screen without any input where the browser allows it', async ({
  browser,
  baseURL,
}) => {
  const generous = await browser.browserType().launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--autoplay-policy=no-user-gesture-required'],
  });
  const page = await generous.newPage({ baseURL });
  const heard = await listen(page);
  await page.goto('./');
  await expect.poll(() => heard, CALCULATED).toEqual(['prepared', 'running', 'tune']);
  await generous.close();
});

for (const input of ['click', 'tap', 'key'] as const)
  test(`starts with the first ${input} anywhere if the browser blocks it`, async ({
    page,
    hasTouch,
  }) => {
    test.skip(input === 'tap' && !hasTouch, 'No touch screen');
    const heard = await listen(page);
    await page.goto('./');
    await expect.poll(() => heard, CALCULATED).toEqual(['prepared', 'tune']);
    await page.waitForTimeout(500);
    expect(heard, 'blocked').toEqual(['prepared', 'tune']);
    /* At the edge, where there is nothing to press */
    if (input === 'click') await page.mouse.click(3, 300);
    else if (input === 'tap') await page.touchscreen.tap(3, 300);
    else await page.keyboard.press('x');
    await expect.poll(() => heard).toEqual(['prepared', 'tune', 'running']);
  });

test('goes on in all views without starting again', async ({ page }) => {
  const heard = await listen(page);
  await page.goto('./');
  await expect.poll(() => heard, CALCULATED).toContain('tune');
  await page.locator('#whats-new').click();
  await expectMusic(page, true);
  await page.locator('#changelog-back').click();
  await page.locator('#play').click();
  await expectMusic(page, true);
  await page.locator('#home').click();
  await page.locator('#language').selectOption('en');
  await expectMusic(page, true);
  expect(heard.toSorted()).toEqual(['prepared', 'running', 'tune']);
});

for (const [where, go] of Object.entries(WAYS))
  test(`is silent while the player is ${where}, and then goes on from there`, async ({ page }) => {
    const heard = await listen(page);
    await page.goto('./');
    await expect(page.locator('#background')).not.toBeChecked();
    await expect.poll(() => heard, CALCULATED).toContain('tune');
    for (const view of ['#start', '#game']) {
      if (view === '#game') await page.locator('#play').click();
      await expect(page.locator(view)).toBeVisible();
      await expectMusic(page, true);
      await go(page, true);
      await expectMusic(page, false);
      const left = await position(page);
      await page.waitForTimeout(300);
      expect(await position(page)).toBe(left);
      await go(page, false);
      await expectMusic(page, true);
    }
    expect(heard.filter((what) => what === 'tune')).toHaveLength(1);
  });

test('goes on in the background if that is switched on, also after a reload', async ({ page }) => {
  await page.goto('./');
  await page.locator('#background').check();
  const heard = await listen(page);
  await page.reload();
  await expect(page.locator('#background')).toBeChecked();
  await expect.poll(() => heard, CALCULATED).toContain('tune');
  for (const go of Object.values(WAYS)) {
    await go(page, true);
    await expectMusic(page, true);
    await go(page, false);
  }
  await page.locator('#background').uncheck();
  await WAYS['in another tab'](page, true);
  await expectMusic(page, false);
});

test('stays off everywhere once it is switched off', async ({ page }) => {
  const heard = await listen(page);
  await page.goto('./');
  await page.locator('#start-music').uncheck();
  await expectMusic(page, false);
  await page.locator('#play').click();
  const button = page.locator('#music');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await page.locator('#home').click();
  await expect(page.locator('#start-music')).toBeChecked();
  await expectMusic(page, true);

  await page.evaluate((key) => localStorage.setItem(key, 'false'), KEY + 'music');
  heard.length = 0;
  await page.reload();
  await expect(page.locator('#start-music')).not.toBeChecked();
  await page.locator('#whats-new').click();
  await page.waitForTimeout(300);
  expect(heard).toEqual([]);
});
