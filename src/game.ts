/* The game itself: shows a round, takes the input and keeps the time. The rules are in src/rules.ts.
   This is only an example, so that everything around it has something to do. Replace it. */
import { texts } from './i18n.ts';
import { FIELDS, newRound, points, type Round, SECONDS, tap } from './rules.ts';
import { load, save } from './store.ts';
import { $, show } from './view.ts';

let round: Round;
let end = 0;
let timer = 0;

export function best() {
  const value = load('best');
  return typeof value === 'number' ? value : 0;
}

function draw() {
  [...$('fields').children].forEach((field, i) => {
    field.classList.toggle('lit', i === round.lit);
    field.setAttribute('aria-label', texts.game.field(i + 1, i === round.lit));
  });
  $('points').textContent = texts.game.points(points(round));
  const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
  $('time').textContent = texts.game.seconds(left);
}

function finish() {
  clearInterval(timer);
  const result = points(round);
  const record = result > best();
  if (record) save('best', result);
  $('result').textContent = texts.game.points(result);
  $('record').textContent = record ? texts.end.record : texts.end.best(best());
  show('end');
  $('again').focus({ preventScroll: true });
}

export function startRound() {
  round = newRound(Math.random);
  end = performance.now() + SECONDS * 1000;
  show('game');
  draw();
  clearInterval(timer);
  timer = window.setInterval(() => {
    if (performance.now() >= end) finish();
    else draw();
  }, 100);
}

export function prepareGame() {
  for (let i = 0; i < FIELDS; i++) {
    const field = document.createElement('button');
    field.type = 'button';
    field.onclick = () => {
      round = tap(round, i, Math.random);
      draw();
    };
    $('fields').append(field);
  }
}
