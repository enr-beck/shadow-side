/* Puts everything softcapgames.com shows about the game into dist/website, after npm run build: texts, pictures and
   highlights from the changelogs. It is published with the game, and the website fetches it every night. The format is
   described in the README of softcapgames-website. The service worker does not know these files, players never load them. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';
import { highlights, parseChangelog } from '../src/changelog.ts';
import { type LanguageId, LANGUAGES } from '../src/lang/index.ts';
import { SCENES, type SceneId } from '../src/scenes.ts';
import { open, openScene, pass, replay } from '../tests/browser/play.ts';
import { solve } from '../tests/solver.ts';
import { texts } from './website-texts.ts';

const OUT = 'dist/website';
const DESKTOP = { width: 1160, height: 900 };
const PHONE = { width: 390, height: 780 };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const server = await preview({ logLevel: 'warn' });
const address = server.resolvedUrls!.local[0]!;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const converter = await browser.newPage();

interface Shot {
  language: LanguageId;
  viewport?: typeof PHONE;
  /* What the browser remembers from earlier */
  saved?: Record<string, unknown>;
  /* What happens before the picture is taken */
  act?: (page: Page) => Promise<void>;
  /* Selector of the only element to show */
  part?: string;
}

/* The browser turns the pictures into WebP, which is much smaller. */
async function take(file: string, { language, viewport = PHONE, saved = {}, act, part }: Shot) {
  const page = await browser.newPage({
    viewport,
    hasTouch: viewport === PHONE,
    isMobile: viewport === PHONE,
    deviceScaleFactor: 2,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of Object.entries(entries))
        localStorage.setItem(`shadow-side.${key}`, JSON.stringify(value));
    },
    { ...saved, language },
  );
  await open(page, address);
  await act?.(page);
  /* No frame around whatever has the focus */
  await page.addStyleTag({ content: '* { outline: none !important }' });
  await page.evaluate(() => document.fonts.ready);
  const png = (await (part ? page.locator(part) : page).screenshot()).toString('base64');
  await page.close();
  const { url, width, height } = await converter.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return {
      url: canvas.toDataURL('image/webp', 0.85),
      width: image.width,
      height: image.height,
    };
  }, png);
  const name = `${file}-${language}.webp`;
  writeFileSync(`${OUT}/${name}`, Buffer.from(url.split(',')[1]!, 'base64'));
  return { file: name, width, height };
}

/* Plays this share of the solution, so that the picture shows the scene in progress. */
const playPart = (id: SceneId, share: number) => async (page: Page) => {
  const turns = solve(
    SCENES.find((scene) => scene.id === id)!,
    true,
  )!;
  await openScene(page, id);
  await replay(page, id, turns.slice(0, Math.round(turns.length * share)));
  await pass(page, share === 1 ? 200 : 1);
};

async function pageOf(language: LanguageId, changelog: string) {
  const { alt, screens, gallery, ...rest } = texts[language];
  const phone = async (name: keyof typeof screens, shot: Omit<Shot, 'language'>) => ({
    ...(await take(name, { language, ...shot })),
    alt: screens[name],
    caption: screens[name],
  });
  const stage = (file: string, id: SceneId, share: number) =>
    take(file, { language, viewport: DESKTOP, part: '#stage', act: playPart(id, share) });
  const scene = async (id: SceneId, share: number) => {
    const { name } = LANGUAGES[language].scenes[id];
    return { ...(await stage(`scene-${id}`, id, share)), alt: name, caption: name };
  };
  return {
    ...rest,
    picture: { ...(await stage('game', 'sparks', 0.5)), alt },
    screens: [
      await phone('phone', { act: playPart('lift', 0.6) }),
      await phone('solved', { act: playPart('push', 1) }),
      await phone('scenes', {
        saved: { solved: SCENES.slice(0, 4).map(({ id }) => id) },
        act: (page) => page.locator('#programme').evaluate((e) => e.scrollIntoView()),
      }),
    ],
    gallery: {
      ...gallery,
      pictures: [
        await scene('tempo', 0.6),
        await scene('thorns', 0.5),
        await scene('keyhole', 0.4),
        await scene('finale', 0.7),
      ],
    },
    highlights: highlights(english, changelog),
  };
}

const english = readFileSync('CHANGELOG.md', 'utf8');
const page = {
  format: 1,
  updated: parseChangelog(english)[0]!.time,
  languages: Object.keys(LANGUAGES),
  de: await pageOf('de', readFileSync('CHANGELOG.de.md', 'utf8')),
  en: await pageOf('en', english),
};
writeFileSync(`${OUT}/page.json`, JSON.stringify(page, null, 2) + '\n');
await browser.close();
await server.close();
console.log(`${OUT}: texts, pictures and ${page.en.highlights.length} highlights`);
