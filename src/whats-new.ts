/* "What's new?": the versions from the changelog, page by page and grouped by day. */
import german from '../CHANGELOG.de.md?raw';
import english from '../CHANGELOG.md?raw';
import {
  entryHtml,
  type Kind,
  markRead,
  parseChangelog,
  seenVersion,
  unread,
  type Version,
} from './changelog.ts';
import { language, texts } from './i18n.ts';
import { $, show } from './view.ts';

const PER_PAGE = 10;
/* All other languages show the English file */
const CHANGELOGS = { en: parseChangelog(english), de: parseChangelog(german) };
const ICONS: Record<Kind, string> = {
  added: '<path d="M8 2v12M2 8h12"/>',
  changed: '<path d="M2 6h11M9.5 2.5 13 6M14 10H3M6.5 13.5 3 10"/>',
  fixed: '<path d="M2 8.5l4 4L14 3.5"/>',
};

const source = () => (Object.hasOwn(CHANGELOGS, language) ? language : 'en');
const versions = () => CHANGELOGS[source()];

let page = 0;
/* What was unread when the view opened. It stays marked until the view is opened again. */
let fresh = new Set<string>();

if (!seenVersion()) markRead(CHANGELOGS.en);

/* The button on the start screen */
export function drawUnread() {
  const count = unread(versions()).length;
  $('unread').hidden = !count;
  $('unread').textContent = count ? texts.changelog.unreadCount(count) : '';
}

function dayName(date: Date) {
  const day = new Date();
  if (date.toDateString() === day.toDateString()) return texts.changelog.today;
  day.setDate(day.getDate() - 1);
  if (date.toDateString() === day.toDateString()) return texts.changelog.yesterday;
  return date.toLocaleDateString(texts.locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

const timeOf = (date: Date) =>
  date.toLocaleTimeString(texts.locale, { hour: '2-digit', minute: '2-digit' });

/* When closed, the icons are all there is to see, so there they have a name */
const icon = (kind: Kind, name = '') =>
  `<span class="kind ${kind}" ${name ? `role="img" aria-label="${name}"` : 'aria-hidden="true"'}><svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[kind]}</svg></span>`;

function versionHtml({ version, time, title, groups }: Version, open: boolean) {
  const isFresh = fresh.has(version);
  const icons = groups.map(({ kind, name }) => icon(kind, name)).join('');
  const lists = groups.map(
    ({ kind, name, entries }) =>
      `<h5 class="${kind}">${icon(kind)}${name}</h5><ul>${entries.map((x) => `<li>${entryHtml(x)}</li>`).join('')}</ul>`,
  );
  return (
    `<details lang="${source()}" class="${isFresh ? 'fresh' : ''}" ${open ? 'open' : ''}>` +
    `<summary><div><h4>${entryHtml(title)}</h4><p>` +
    (isFresh ? `<b lang="${language}">${texts.changelog.unread}</b>` : '') +
    `<time datetime="${time}">${timeOf(new Date(time))}</time><span>${version}</span><span class="kinds">${icons}</span></p></div></summary>` +
    `<div>${lists.join('')}</div></details>`
  );
}

function draw() {
  const all = versions();
  const pages = Math.ceil(all.length / PER_PAGE);
  const start = page * PER_PAGE;
  /* By the day where the player is, not the one in UTC */
  const days: { name: string; list: string }[] = [];
  all.slice(start, start + PER_PAGE).forEach((v, i) => {
    const name = dayName(new Date(v.time));
    let day = days.at(-1);
    if (day?.name !== name) days.push((day = { name, list: '' }));
    day.list += versionHtml(v, start + i === 0);
  });
  $('versions').innerHTML = days
    .map(({ name, list }) => `<section><h3>${name}</h3>${list}</section>`)
    .join('');
  $('pages').hidden = pages < 2;
  $('page').textContent = texts.changelog.page(page + 1, pages);
  $('newer', HTMLButtonElement).disabled = page === 0;
  $('older', HTMLButtonElement).disabled = page === pages - 1;
  scrollTo(0, 0);
}

function turn(by: number) {
  page += by;
  draw();
  /* A disabled button would lose the focus */
  if ($('newer', HTMLButtonElement).disabled) $('older').focus({ preventScroll: true });
  if ($('older', HTMLButtonElement).disabled) $('newer').focus({ preventScroll: true });
}

function close() {
  show('start');
  drawUnread();
  $('whats-new').focus({ preventScroll: true });
}

$('whats-new').onclick = () => {
  fresh = new Set(unread(versions()).map((v) => v.version));
  page = 0;
  markRead(versions());
  show('changelog');
  draw();
  $('changelog-back').focus({ preventScroll: true });
};
$('newer').onclick = () => turn(-1);
$('older').onclick = () => turn(1);
$('changelog-back').onclick = close;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('changelog').hidden) close();
});
