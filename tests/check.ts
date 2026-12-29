/* Checks rules and texts without a browser: npm test. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ADDRESS } from '../src/address.ts';
import { entryHtml, HEADING, KINDS, newer, parseChangelog } from '../src/changelog.ts';
import { preferredLanguage } from '../src/i18n.ts';
import { LANGUAGES } from '../src/lang/index.ts';
import { FIELDS, newRound, points, tap } from '../src/rules.ts';

const root = new URL('../', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, root), 'utf8');

/* ---------- Rules ---------- */
{
  let round = newRound(Math.random);
  for (let i = 0; i < 1000; i++) {
    const before = round.lit;
    round = tap(round, before, Math.random);
    assert.notEqual(round.lit, before, 'the light always moves on');
    assert.ok(round.lit >= 0 && round.lit < FIELDS);
  }
  assert.equal(points(round), 1000);
  const missed = tap(round, (round.lit + 1) % FIELDS, Math.random);
  assert.equal(missed.lit, round.lit, 'after a miss the same field stays lit');
  assert.equal(points(missed), 999);
  assert.equal(points({ lit: 0, hits: 1, misses: 5 }), 0);
}

/* ---------- Languages ---------- */
{
  assert.equal(preferredLanguage(['fr-FR', 'de-AT', 'en']), 'de');
  assert.equal(preferredLanguage(['fr']), 'en');
  assert.equal(preferredLanguage([]), 'en');
  for (const [k, texts] of Object.entries(LANGUAGES)) {
    const manifest = JSON.parse(read(`public/manifest.${k}.webmanifest`)) as Record<
      string,
      unknown
    >;
    assert.equal(manifest.lang, k);
    assert.equal(manifest.name, texts.title, `${k}: the app is called like the game`);
    /* Browsers resolve it against the domain, so all games on GitHub Pages would be the same app */
    assert.ok(!('id' in manifest), `${k}: the manifest must not have an id`);
  }
  const files = readdirSync(new URL('public', root)).filter((f) => f.endsWith('.webmanifest'));
  assert.equal(files.length, Object.keys(LANGUAGES).length, 'one manifest per language');
}

/* ---------- Names that have to match in several files ---------- */
{
  const name = (JSON.parse(read('package.json')) as { name: string }).name;
  const { host } = new URL(ADDRESS);
  const expected = {
    'src/store.ts': `'${name}.'`,
    'src/pwa.ts': `'${name}-files-'`,
    'src/service-worker.ts': `'${name}-files-'`,
    'deploy/setup.sh': `DOMAIN=${host}\n`,
    'deploy/deploy.sh': `/var/www/${name}}`,
    '.github/workflows/ci.yml': `https://${host}/version.txt`,
  };
  for (const [file, text] of Object.entries(expected))
    assert.ok(read(file).includes(text), `${file}: "${text.trim()}" is missing`);
}

/* ---------- Changelog: "What's new?" shows both files, so they have to match ---------- */
{
  const FILES = {
    'CHANGELOG.md': ['Added', 'Changed', 'Fixed'],
    'CHANGELOG.de.md': ['Neu', 'Geändert', 'Behoben'],
  };
  const outlines = Object.entries(FILES).map(([file, names]) => {
    const text = read(file);
    const lines = text.split('\n');
    /* Whatever the game would silently leave out is an error */
    for (const line of lines.slice(lines.findIndex((x) => x.startsWith('## '))))
      if (line.startsWith('## '))
        assert.match(
          line,
          HEADING,
          `${file}: has to be "## [0.1.2] - 2026-12-28 14:05 UTC - Title"`,
        );
      else if (line.startsWith('### '))
        assert.ok(names.includes(line.slice(4)), `${file}: unknown group "${line}"`);
      else assert.match(line, /^(- \S.*)?$/, `${file}: neither a heading nor an entry`);

    const versions = parseChangelog(text);
    assert.equal(versions.at(-1)!.version, '0.1.0', `${file}: the first version`);
    /* A little later than now is fine, because clocks differ */
    let before = Date.now() + 10 * 60 * 1000;
    versions.forEach(({ version, time, groups }, i) => {
      const at = Date.parse(time);
      assert.equal(new Date(at).toISOString().slice(0, 16) + 'Z', time, `${file}: no such time`);
      assert.ok(
        at <= before,
        `${file}: ${version} is later than the version above it, or than now`,
      );
      before = at;
      if (i) {
        const [major, minor, patch] = version.split('.').map(Number) as [number, number, number];
        const next = [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`];
        const above = versions[i - 1]!.version;
        assert.ok(next.includes(above), `${file}: ${above} does not follow ${version}`);
      }
      const order = groups.map((g) => names.indexOf(g.name));
      assert.ok(order.length, `${file}: ${version} is empty`);
      assert.deepEqual(order, [...new Set(order)].sort(), `${file}: order of groups in ${version}`);
      for (const { name, entries } of groups)
        assert.ok(entries.length, `${file}: ${name} in ${version} is empty`);
    });
    return versions.map(
      ({ version, time, groups }) =>
        `${version} ${time} ${groups.map((g) => `${g.kind}: ${g.entries.length}`).join(', ')}`,
    );
  });
  assert.deepEqual(outlines[1], outlines[0], 'CHANGELOG.de.md does not match CHANGELOG.md');
  assert.deepEqual(Object.keys(KINDS), Object.values(FILES).flat());

  const [example] = parseChangelog(
    '# Title\n- Not an entry\n## [0.1.2] - 2026-12-25 18:00 UTC - A & B\n\n### Added\n\n' +
      '- **New** <img src=x onerror="x()"> & `code`. ([#1](https://example.org/1), [#2](https://example.org/2))\n',
  );
  assert.deepEqual(example, {
    version: '0.1.2',
    time: '2026-12-25T18:00Z',
    title: 'A & B',
    groups: [
      {
        kind: 'added',
        name: 'Added',
        entries: ['**New** <img src=x onerror="x()"> & `code`.'],
      },
    ],
  });
  assert.equal(
    entryHtml(example.groups[0]!.entries[0]!),
    '<b>New</b> &lt;img src=x onerror=&quot;x()&quot;&gt; &amp; code.',
  );
  assert.equal(entryHtml('See [this](javascript:x) <b>'), 'See this &lt;b&gt;');

  assert.ok(newer('0.1.10', '0.1.9') && newer('0.2.0', '0.1.99'));
  assert.ok(!newer('0.1.9', '0.1.10') && !newer('0.1.9', '0.1.9'));
}

console.log('Rules and texts are fine.');
