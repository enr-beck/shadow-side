import './arrival.ts';
import {
  leaveScene,
  openRandom,
  openScene,
  prepareGame,
  sceneAfter,
  solvedScenes,
  starredScenes,
} from './game.ts';
import { prepareHero } from './hero.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { arrange, buildPicture, calm, goldStar } from './picture.ts';
import { die, drawPoster } from './posters.ts';
import { startServiceWorker, version } from './pwa.ts';
import {
  LEVEL_NAMES,
  LEVELS,
  pickScene,
  RANDOM,
  type RandomScene,
  scenesOf,
  solvedRandom,
  starredRandom,
} from './random.ts';
import { begin, readScene } from './rules.ts';
import { ACT, SCENES } from './scenes.ts';
import { isOn, prepareSound, toggle } from './sound.ts';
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

/* The start screen only shows the scenes of this act, or the levels of the random scenes. After a scene, it is
   where that scene belongs. */
let shownAct: number | 'random' = actOf(nextScene());

function startScene(i: number) {
  shownAct = actOf(i);
  openScene(i);
}

function startRandom(scene: RandomScene) {
  shownAct = 'random';
  openRandom(scene);
}

const STAR = `<svg viewBox="-13 -13 26 25" aria-hidden="true">${goldStar(11)}</svg>`;

interface Group {
  name: string;
  about: string;
  done: number;
  stars: number;
  all: number;
  /* Acts all have the same number of scenes, so only the levels show theirs */
  showsAll?: boolean;
}
/* For an act or a level, with its solved scenes and stars */
function groupButton({ name, about, done, stars, all, showsAll }: Group) {
  const of = showsAll ? `/${all}` : '';
  const button = document.createElement('button');
  button.type = 'button';
  button.classList.toggle('done', done === all);
  const topic = document.createElement('span');
  topic.textContent = about;
  const count = document.createElement('small');
  count.innerHTML = `<span>✓ ${done}${of}</span><span>${STAR}${stars}</span>`;
  const text = document.createElement('div');
  text.append(name, topic, count);
  button.append(text);
  button.setAttribute(
    'aria-label',
    `${name}, ${about}: ${texts.start.progress(done, all)}, ${texts.start.stars(stars, all)}`,
  );
  return button;
}

function drawActs() {
  const solved = solvedScenes();
  const starred = starredScenes();
  const acts = Array.from({ length: SCENES.length / ACT }, (_, act) => {
    const scenes = SCENES.slice(act * ACT, (act + 1) * ACT);
    const button = groupButton({
      name: texts.start.act(act + 1),
      about: texts.acts[act] ?? '',
      done: scenes.filter(({ id }) => solved.includes(id)).length,
      stars: scenes.filter(({ id }) => starred.includes(id)).length,
      all: ACT,
    });
    const poster = document.createElement('div');
    poster.className = 'poster';
    drawPoster(poster, act);
    button.prepend(poster);
    if (button.classList.contains('done')) {
      const stamp = document.createElement('i');
      stamp.textContent = texts.start.played;
      button.append(stamp);
    }
    return { button, act };
  });
  const random = groupButton({
    name: texts.random.title,
    about: texts.random.about(LEVEL_NAMES.length),
    done: solvedRandom().size,
    stars: starredRandom().size,
    all: RANDOM.length,
  });
  random.insertAdjacentHTML('afterbegin', die(5));
  const buttons = [...acts, { button: random, act: 'random' as const }];
  for (const { button, act } of buttons) {
    button.setAttribute('aria-pressed', String(act === shownAct));
    button.onclick = () => {
      shownAct = act;
      for (const other of buttons)
        other.button.setAttribute('aria-pressed', String(other.button === button));
      drawChosen();
    };
  }
  $('acts').replaceChildren(...acts.map(({ button }) => button));
  $('chance').replaceChildren(random);
}

/* What belongs to the chosen button */
function drawChosen() {
  $('programme').hidden = shownAct === 'random';
  $('random').hidden = shownAct !== 'random';
  if (shownAct === 'random') drawLevels();
  else drawScenes(shownAct);
}

/* Each one starts a random scene */
function drawLevels() {
  const solved = solvedRandom();
  const starred = starredRandom();
  const buttons = LEVEL_NAMES.map((level, i) => {
    const scenes = scenesOf(level);
    const { parts, moves } = LEVELS[level];
    const button = groupButton({
      name: texts.random.levels[level],
      about: texts.random.level(parts, moves),
      done: scenes.filter(({ id }) => solved.has(id)).length,
      stars: scenes.filter(({ id }) => starred.has(id)).length,
      all: scenes.length,
      showsAll: true,
    });
    button.insertAdjacentHTML('afterbegin', die(i + 1));
    button.onclick = () => {
      const scene = pickScene(level);
      if (scene) startRandom(scene);
    };
    return button;
  });
  $('levels').replaceChildren(...buttons);
}

function drawScenes(act: number) {
  const solved = solvedScenes();
  const starred = starredScenes();
  const from = act * ACT;
  $('programme-act').textContent = `${texts.start.act(act + 1)}: ${texts.acts[act] ?? ''}`;
  const upcoming = nextScene();
  const buttons = SCENES.slice(from, from + ACT).map((plan, offset) => {
    const i = from + offset;
    const { id } = plan;
    const button = document.createElement('button');
    const done = solved.includes(id);
    button.type = 'button';
    const star = starred.includes(id);
    button.classList.toggle('done', done);
    button.classList.toggle('starred', star);
    button.classList.toggle('upcoming', i === upcoming);
    const scene = readScene(plan);
    arrange(buildPicture(button, scene, id), scene, begin(scene), calm());
    const number = document.createElement('span');
    number.className = 'number';
    number.textContent = String(i + 1);
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = texts.scenes[id].name;
    button.append(number, name);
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
  $('progress').textContent = progress.join('\u00a0· ');
}

/* The ticket is for the scene that comes next */
function drawTicket() {
  const i = nextScene();
  const plan = SCENES[i];
  if (!plan) return;
  const { name } = texts.scenes[plan.id];
  $('ticket-name').textContent = name;
  $('ticket-act').textContent = texts.start.act(actOf(i) + 1);
  $('ticket-number').textContent = String(i + 1);
  $('play').setAttribute('aria-label', texts.start.playScene(i + 1, name));
}

/* The music can be switched in every scene, too */
const SETTINGS = [
  ['music', 'start-music'],
  ['background', 'background'],
] as const;
function drawSettings() {
  for (const [which, id] of SETTINGS) $(id, HTMLInputElement).checked = isOn(which);
}

function drawStart() {
  $('language', HTMLSelectElement).value = language;
  drawSettings();
  $('version').textContent = version && texts.start.version(version.slice(0, 4));
  drawTicket();
  drawProgress();
  drawActs();
  drawChosen();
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
for (const [which, id] of SETTINGS) $(id, HTMLInputElement).onchange = () => toggle(which);
$('play').onclick = () => startScene(nextScene());
$('home').onclick = goHome;
$('next').onclick = () => {
  const next = sceneAfter();
  if (next === null) goHome();
  else if (typeof next === 'number') startScene(next);
  else startRandom(next);
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
void softCapSplash.done.then(prepareSound);
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro, as the time in src/game.ts does. See the README of soft-cap-brand. */
