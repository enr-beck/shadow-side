import { best, prepareGame, startRound } from './game.ts';
import { chosenLanguage, fillLanguageMenu, language, texts, useLanguage } from './i18n.ts';
import { startServiceWorker, version } from './pwa.ts';
import { $, show } from './view.ts';
import { drawUnread } from './whats-new.ts';

function drawStart() {
  $('language', HTMLSelectElement).value = language;
  $('best').textContent = best() ? texts.end.best(best()) : '';
  $('version').textContent = version && texts.start.version(version.slice(0, 4));
  drawUnread();
}

fillLanguageMenu($('language', HTMLSelectElement), drawStart);
prepareGame();
$('play').onclick = startRound;
$('again').onclick = startRound;
$('home').onclick = () => {
  drawStart();
  show('start');
  $('play').focus({ preventScroll: true });
};

useLanguage(chosenLanguage());
drawStart();
startServiceWorker();
/* Anything that opens by itself, makes sounds or runs against the clock at the start has to wait for the
   intro: softCapSplash.done.then(…). See the README of soft-cap-brand. */
