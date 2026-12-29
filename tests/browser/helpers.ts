import { expect, type Page } from '@playwright/test';

export const KEY = 'browser-game-template.';

/* Fails the test on any error in the page */
export function watchErrors(page: Page) {
  page.on('pageerror', (e) => {
    throw e;
  });
}

/* Nothing may stick out at the side, on the phone texts stop fitting first */
export async function expectToFit(page: Page) {
  const [content, screen] = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return [scrollWidth, clientWidth] as const;
  });
  expect(content).toBeLessThanOrEqual(screen);
}
