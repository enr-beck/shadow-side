import './arrival.ts';
import {
  leaveScene,
  openScene,
  prepareGame,
  sceneAfter,
  solvedScenes,
  starredScenes,
} from './game.ts';
import { prepareHero } from './hero.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { arrange, buildPicture, calm, goldStar } from './picture.ts';
import { startServiceWorker, version } from './pwa.ts';
import { begin, readScene } from './rules.ts';
import { ACT, SCENES } from './scenes.ts';
import { $ } from './view.ts';
import { drawUnread } from './whats-new.ts';

function drawScenes() {
  const solved = solvedScenes();
  const starred = starredScenes();
  const progress = [texts.start.progress(solved.length, SCENES.length)];
  if (solved.length) progress.push(texts.start.stars(starred.length, SCENES.length));
  $('progress').textContent = progress.join(' · ');
  const buttons = SCENES.map((plan, i) => {
    const { id } = plan;
    const button = document.createElement('button');
    const done = solved.includes(id);
    button.type = 'button';
    const star = starred.includes(id);
    button.className = `${done ? 'done' : ''} ${star ? 'starred' : ''}`;
    const scene = readScene(plan);
    arrange(buildPicture(button, scene, id), scene, begin(scene), calm());
    const number = document.createElement('span');
    number.textContent = String(i + 1);
    button.append(number);
    if (done) {
      const mark = document.createElement('i');
      mark.innerHTML = `<svg viewBox="-13 -13 26 25">${goldStar(11)}</svg>`;
      button.append(mark);
    }
    button.setAttribute('aria-label', texts.start.scene(i + 1, texts.scenes[id].name, done, star));
    button.onclick = () => openScene(i);
    return button;
  });
  $('scenes').replaceChildren();
  for (let i = 0; i < buttons.length; i += ACT) {
    const title = document.createElement('h2');
    title.textContent = texts.start.act(i / ACT + 1);
    const act = document.createElement('div');
    act.className = 'act';
    act.append(...buttons.slice(i, i + ACT));
    $('scenes').append(title, act);
  }
}

function drawStart() {
  $('language', HTMLSelectElement).value = language;
  $('version').textContent = version && texts.start.version(version.slice(0, 4));
  drawScenes();
  drawUnread();
}

function goHome() {
  drawStart();
  leaveScene();
  $('play').focus({ preventScroll: true });
}

fillLanguageMenu($('language', HTMLSelectElement), drawStart);
prepareGame();
prepareHero();
/* The first unsolved scene, or the first one if all are solved */
$('play').onclick = () => {
  const solved = solvedScenes();
  const unsolved = SCENES.findIndex(({ id }) => !solved.includes(id));
  openScene(Math.max(0, unsolved));
};
$('home').onclick = goHome;
$('next').onclick = () => {
  const next = sceneAfter();
  if (next === null) goHome();
  else openScene(next);
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro, as the time in src/game.ts does. See the README of soft-cap-brand. */
