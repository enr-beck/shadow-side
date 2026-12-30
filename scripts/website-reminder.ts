/* Reminds of the texts for softcapgames.com when a pull request adds something to the changelog. Whether the texts
   are right is for people to judge. .github/workflows/website-texts.yml runs this on the merge commit of every pull
   request. An earlier merge can be tried with: node scripts/website-reminder.ts <commit> */
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { parseChangelog } from '../src/changelog.ts';

const CHANGELOG = 'CHANGELOG.md';
export const TEXTS = 'scripts/website-texts.ts';
const ANSWER = 'Website texts: not affected, because';

interface Change {
  /* The changelog on the target branch and with the pull request */
  before: string;
  after: string;
  textsChanged: boolean;
  /* The description of the pull request. Anyone can write it, so it is only ever read. */
  description: string;
}

const addedIn = (changelog: string) =>
  parseChangelog(changelog).map(({ version, groups }) => ({
    version,
    entries: groups.filter(({ kind }) => kind === 'added').flatMap(({ entries }) => entries),
  }));

/* Only a version that has more entries than before counts, so better words for old entries do not. If it also has
   such better words, they are listed too, because nothing tells them apart from a new entry. */
export function newEntries(before: string, after: string) {
  const old = new Map(addedIn(before).map(({ version, entries }) => [version, entries]));
  return addedIn(after).flatMap(({ version, entries }) => {
    const known = old.get(version) ?? [];
    if (entries.length <= known.length) return [];
    const unknown = entries.filter((entry) => !known.includes(entry));
    return (unknown.length ? unknown : entries).map((entry) => `${version}: ${entry}`);
  });
}

/* A reason has at least two real words. The placeholder "<reason>" and hidden comments are none. */
export function hasReason(description: string) {
  return description
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith(ANSWER))
    .some((line) => {
      const reason = line.slice(ANSWER.length).replace(/<[^>]*>/g, '');
      return (reason.match(/\p{L}{3,}/gu) ?? []).length >= 2;
    });
}

/* What is missing, or null if all is well */
export function reminder({ before, after, textsChanged, description }: Change) {
  const entries = newEntries(before, after);
  if (!entries.length || textsChanged || hasReason(description)) return null;
  return `New under "Added" in ${CHANGELOG}, but ${TEXTS} is unchanged:

${entries.map((entry) => `  - ${entry}`).join('\n')}

Read the texts in ${TEXTS} first. They are what softcapgames.com says about the game.

If they are now wrong or lack something, change them in this pull request, in both languages.
If they still fit, add this line to the description of the pull request, with your reason:

${ANSWER} <reason>

Saving the description starts this check again.`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const commit = process.argv[2] ?? 'HEAD';
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' });
  const message = reminder({
    before: git('show', `${commit}^1:${CHANGELOG}`),
    after: git('show', `${commit}:${CHANGELOG}`),
    textsChanged: git('diff', '--name-only', `${commit}^1`, commit, '--', TEXTS) !== '',
    description: process.env.DESCRIPTION ?? '',
  });
  if (message) {
    console.error(message);
    process.exitCode = 1;
  } else console.log('No reminder about the texts for the website needed.');
}
