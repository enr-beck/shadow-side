/* Draws the app icons from scripts/icon.svg: npm run icons. Needs the browser of Playwright. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

/* part: how much of the icon the drawing takes up. Systems may crop a maskable icon to a circle of 80 %,
   so it is smaller there. iPhones round the corners themselves. */
const ICONS = [
  { file: 'icon-192.png', size: 192, part: 0.7, radius: 0.2 },
  { file: 'icon-512.png', size: 512, part: 0.7, radius: 0.2 },
  { file: 'icon-maskable-512.png', size: 512, part: 0.52, radius: 0 },
  { file: 'apple-touch-icon.png', size: 180, part: 0.7, radius: 0 },
];
const drawing = readFileSync(path.join(import.meta.dirname, 'icon.svg'), 'utf8');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
for (const { file, size, part, radius } of ICONS) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<!doctype html><style>
    html { background: none; }
    body { margin: 0; height: 100vh; display: grid; place-items: center;
      background: #1d2440; border-radius: ${radius * 100}%; }
    svg { width: ${part * 100}%; }
  </style>${drawing}`);
  const target = path.join(import.meta.dirname, '../public/icons', file);
  await page.locator('body').screenshot({ path: target, omitBackground: true });
  await page.close();
}
await browser.close();
