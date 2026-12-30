import { load, save } from './store.ts';

/* Reads CHANGELOG.md and CHANGELOG.de.md for "What's new?" and knows which versions are unread.
   The view is in src/whats-new.ts. */

export const HEADING = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC - (\S.*)$/;
/* The groups in both languages, in the order in which they have to appear */
export type Kind = 'added' | 'changed' | 'fixed';
export const KINDS: Partial<Record<string, Kind>> = {
  Added: 'added',
  Changed: 'changed',
  Fixed: 'fixed',
  Neu: 'added',
  Geändert: 'changed',
  Behoben: 'fixed',
};
/* Links to pull requests at the end of an entry are left out in the game */
const PULL_REQUESTS = /\s*\(\[#\d+\]\([^)]*\)(?:, \[#\d+\]\([^)]*\))*\)$/;

export interface Version {
  version: string;
  time: string;
  title: string;
  groups: { kind: Kind; name: string; entries: string[] }[];
}

/* All versions in the order of the file, which is newest first */
export function parseChangelog(markdown: string) {
  const versions: Version[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const [, version, date, time, title = ''] = line.match(HEADING) ?? [];
    const groups = versions.at(-1)?.groups;
    if (version) versions.push({ version, time: `${date}T${time}Z`, title, groups: [] });
    else if (groups && line.startsWith('### ')) {
      const name = line.slice(4).trim();
      groups.push({ kind: KINDS[name] ?? 'changed', name, entries: [] });
    } else if (line.startsWith('- '))
      groups?.at(-1)?.entries.push(line.slice(2).trim().replace(PULL_REQUESTS, ''));
  }
  return versions;
}

/* For softcapgames.com: the newest versions that are marked as a highlight in the English changelog, with the
   words of the given one. The game itself ignores the mark. */
export const HIGHLIGHT = '<!-- highlight -->';
export function highlights(english: string, changelog: string, count = 3) {
  const marked = english
    .split(/^(?=## )/m)
    .filter((part) => part.split(/\r?\n/).includes(HIGHLIGHT))
    .map((part) => parseChangelog(part)[0]?.version);
  return parseChangelog(changelog)
    .filter(({ version }) => marked.includes(version))
    .slice(0, count)
    .map(({ time, title, groups }) => ({
      time,
      title,
      text: (groups[0]?.entries[0] ?? '')
        .replace(/\*\*|`/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'),
    }));
}

/* Bold text from Markdown becomes HTML, of code and links only the text stays. All else is escaped. */
export const entryHtml = (entry: string) =>
  entry
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/* Is version a newer than version b? */
export function newer(a: string, b: string) {
  return a.localeCompare(b, 'en', { numeric: true }) > 0;
}

/* The newest version when "What's new?" was last open, or null */
export function seenVersion() {
  const seen = load('seen-version');
  return typeof seen === 'string' && /^\d+\.\d+\.\d+$/.test(seen) ? seen : null;
}

export function markRead([latest]: Version[]) {
  if (latest) save('seen-version', latest.version);
}

/* On the very first visit everything is new, so nothing is worth pointing out */
export function unread(versions: Version[]) {
  const seen = seenVersion();
  return seen ? versions.filter((v) => newer(v.version, seen)) : [];
}
