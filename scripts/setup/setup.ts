/* Turns the template into a game, once: npm run setup -- my-game "My Game" "Mein Spiel"
   Gives it its names in all files, starts the changelog and removes everything only the template needs. */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '../..');
const at = (file: string) => path.join(root, file);
const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const [slug = '', english = '', german = ''] = process.argv.slice(2);
/* The user on the server is called deploy-<short name>, and Linux allows 32 characters. */
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug) || slug.length > 25)
  fail(
    'Usage: npm run setup -- my-game "My Game" "Mein Spiel"\nShort name: a-z, 0-9 and -, at most 25',
  );
/* The titles end up in TypeScript, JSON and HTML. */
for (const title of [english, german])
  if (!title.trim() || /[<>&"'`\\$]/.test(title))
    fail('Both titles are needed, without < > & " \' ` \\ and $. The apostrophe ’ is fine.');
const prettier = at('node_modules/prettier/bin/prettier.cjs');
if (!existsSync(prettier)) fail('Run "npm install" first.');

/* The README of the game replaces that of the template. */
renameSync(at('scripts/setup/README.md'), at('README.md'));
rmSync(at('scripts/setup'), { recursive: true });

const IGNORED = new Set(['.git', 'node_modules', 'dist', 'test-results', 'playwright-report']);
const TEXT = /\.(ts|js|json|html|css|md|sh|yml|webmanifest)$/;
const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

function rename(folder: string) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (IGNORED.has(entry.name)) continue;
    if (entry.isDirectory()) rename(file);
    else if (TEXT.test(entry.name)) {
      const before = readFileSync(file, 'utf8');
      const after = before
        .replace(/^ *# template-only\n[\s\S]*?^ *# end template-only\n/gm, '')
        .replaceAll('browser-game-template', slug)
        .replaceAll('Browser Game Template', english)
        .replaceAll('Browserspiel-Vorlage', german)
        .replace(/^(## \[0\.1\.0\] - )[\d-]+ [\d:]+( UTC)/m, `$1${now}$2`);
      if (after !== before) writeFileSync(file, after);
    }
  }
}
rename(root);

const manifest = JSON.parse(readFileSync(at('package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};
delete manifest.scripts.setup;
delete manifest.scripts['test:setup'];
writeFileSync(at('package.json'), JSON.stringify(manifest, null, 2) + '\n');
/* Other names, other line breaks */
execFileSync(process.execPath, [prettier, '--write', '--log-level', 'warn', '.'], {
  cwd: root,
  stdio: 'inherit',
});

console.log(
  `This is now "${english}". Next: switch on GitHub Pages, see "Publishing" in README.md.`,
);
