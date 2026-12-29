/* Sets up a game in a temporary copy of the template and checks the result: npm run test:setup */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.join(import.meta.dirname, '../..');
const copy = mkdtempSync(path.join(tmpdir(), 'game-setup-'));
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const run = (...args: string[]) =>
  spawnSync(process.execPath, args, { cwd: copy, encoding: 'utf8' });
const modules = path.join(copy, 'node_modules');

try {
  const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard');
  for (const file of files) cpSync(path.join(root, file), path.join(copy, file));
  symlinkSync(path.join(root, 'node_modules'), modules, 'junction');

  const setup = 'scripts/setup/setup.ts';
  for (const wrong of [
    [],
    ['My Game', 'My Game', 'Mein Spiel'],
    ['a'.repeat(26), 'My Game', 'Mein Spiel'],
    ['my-game', "Don't", 'Mein Spiel'],
    ['my-game', 'My Game'],
  ])
    assert.notEqual(run(setup, ...wrong).status, 0, wrong.join(' '));
  assert.ok(existsSync(path.join(copy, setup)), 'a wrong name changes nothing');

  const title = 'A Game With Quite a Long Title, So That Lines Break Elsewhere';
  const { status, stderr } = run(setup, 'my-game', title, 'Ein Spiel für alle');
  assert.equal(status, 0, stderr);
  assert.ok(!existsSync(path.join(copy, 'scripts/setup')));
  for (const file of files) {
    if (!existsSync(path.join(copy, file)) || file.endsWith('.png')) continue;
    const text = readFileSync(path.join(copy, file), 'utf8');
    assert.doesNotMatch(
      text,
      /browser-game-template|Browser Game Template|Browserspiel-Vorlage|template-only|test:setup/,
      file,
    );
  }
  for (const args of [
    ['tests/check.ts'],
    ['node_modules/prettier/bin/prettier.cjs', '--check', '.'],
  ]) {
    const { status, stdout, stderr } = run(...args);
    assert.equal(status, 0, stdout + stderr);
  }
  console.log('Setting up a new game works.');
} finally {
  /* The link first, so that nobody ever deletes the real folder through it */
  rmSync(modules, { force: true });
  rmSync(copy, { recursive: true, force: true });
}
