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

const actOf = (i: number) => Math.floor(i / ACT);
/* The first unsolved scene, or the first one if all are solved */
function nextScene() {
  const solved = solvedScenes();
  return Math.max(
    0,
    SCENES.findIndex(({ id }) => !solved.includes(id)),
  );
}

/* The start screen only shows the scenes of this act. After a scene, it is the act of that scene. */
let shownAct = actOf(nextScene());

function startScene(i: number) {
  shownAct = actOf(i);
  openScene(i);
}

const STAR = `<svg viewBox="-13 -13 26 25" aria-hidden="true">${goldStar(11)}</svg>`;

function drawActs() {
  const solved = solvedScenes();
  const starred = starredScenes();
  const buttons = Array.from({ length: SCENES.length / ACT }, (_, act) => {
    const scenes = SCENES.slice(act * ACT, (act + 1) * ACT);
    const done = scenes.filter(({ id }) => solved.includes(id)).length;
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.toggle('done', done === ACT);
    const stars = scenes.filter(({ id }) => starred.includes(id)).length;
    const topic = document.createElement('span');
    topic.textContent = texts.acts[act] ?? '';
    const count = document.createElement('small');
    count.innerHTML = `<span>✓ ${done}</span><span>${STAR}${stars}</span>`;
    button.append(texts.start.act(act + 1), topic, count);
    button.setAttribute(
      'aria-label',
      `${texts.start.act(act + 1)}, ${topic.textContent}: ` +
        `${texts.start.progress(done, ACT)}, ${texts.start.stars(stars, ACT)}`,
    );
    button.setAttribute('aria-pressed', String(act === shownAct));
    button.onclick = () => {
      shownAct = act;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      drawScenes();
    };
    return button;
  });
  $('acts').replaceChildren(...buttons);
}

function drawScenes() {
  const solved = solvedScenes();
  const starred = starredScenes();
  const from = shownAct * ACT;
  const buttons = SCENES.slice(from, from + ACT).map((plan, offset) => {
    const i = from + offset;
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
      mark.innerHTML = STAR;
      button.append(mark);
    }
    button.setAttribute('aria-label', texts.start.scene(i + 1, texts.scenes[id].name, done, star));
    button.onclick = () => startScene(i);
    return button;
  });
  $('scenes').replaceChildren(...buttons);
}

function drawProgress() {
  const solved = solvedScenes().length;
  const progress = [texts.start.progress(solved, SCENES.length)];
  if (solved) progress.push(texts.start.stars(starredScenes().length, SCENES.length));
  $('progress').textContent = progress.join(' · ');
}

function drawStart() {
  $('language', HTMLSelectElement).value = language;
  $('version').textContent = version && texts.start.version(version.slice(0, 4));
  drawProgress();
  drawActs();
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
$('play').onclick = () => startScene(nextScene());
$('home').onclick = goHome;
$('next').onclick = () => {
  const next = sceneAfter();
  if (next === null) goHome();
  else startScene(next);
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro, as the time in src/game.ts does. See the README of soft-cap-brand. */
