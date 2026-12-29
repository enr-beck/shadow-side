import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, transformWithOxc, type Plugin } from 'vite';

/* Puts licenses.txt into the build: the licenses of all dependencies, which are the fonts, and our own if
   there is a file LICENSE. Fonts may only be passed on together with their copyright and license. */
const licenses: Plugin = {
  name: 'licenses',
  apply: 'build',
  generateBundle() {
    const read = (file: string) =>
      readFileSync(path.join(import.meta.dirname, file), 'utf8').trim();
    /* Fonts under the same license share its text, only the copyright at the top differs */
    const groups = new Map<string, string[]>();
    const { dependencies = {} } = JSON.parse(read('package.json')) as {
      dependencies?: Record<string, string>;
    };
    for (const name of Object.keys(dependencies)) {
      const [copyright = '', ...rest] = read(`node_modules/${name}/LICENSE`).split('\n\n');
      const text = rest.join('\n\n');
      groups.set(text, [...(groups.get(text) ?? []), `${name}\n${copyright}`]);
    }
    const line = `\n\n${'='.repeat(80)}\n\n`;
    const parts = [...groups].map(([text, names]) => [...names, text].join('\n\n'));
    const own = existsSync(path.join(import.meta.dirname, 'LICENSE'))
      ? `\n\n${read('LICENSE')}`
      : '';
    const source = [`Browser Game Template${own}`, ...parts].join(line) + '\n';
    this.emitFile({ type: 'asset', fileName: 'licenses.txt', source });
  },
};

/* Puts the service worker into the build, with the list of all files and a version made from their content.
   The same version is in the page, so that it notices when it is outdated (src/pwa.ts). */
const serviceWorker: Plugin = {
  name: 'service-worker',
  apply: 'build',
  async writeBundle({ dir }) {
    if (!dir) throw new Error('The build has no folder');
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
      .map((file) => file.split(path.sep).join('/'))
      .sort();
    const script = path.join(import.meta.dirname, 'src/service-worker.ts');
    const { code: source } = await transformWithOxc(readFileSync(script, 'utf8'), script);
    const hash = createHash('sha256').update(source);
    for (const file of files) hash.update(file).update(readFileSync(path.join(dir, file)));
    const version = hash.digest('hex').slice(0, 12);
    const page = path.join(dir, 'index.html');
    const html = readFileSync(page, 'utf8');
    const marked = html.replace('name="version" content=""', `name="version" content="${version}"`);
    if (marked === html) throw new Error('index.html: the place for the version is missing');
    writeFileSync(page, marked);
    writeFileSync(
      path.join(dir, 'service-worker.js'),
      `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${source}`,
    );
  },
};

export default defineConfig({
  /* The page is src/index.html. The other folders are relative to this one. */
  root: 'src',
  publicDir: '../public',
  build: { outDir: '../dist', emptyOutDir: true },
  /* Relative paths, so that the build also runs in a subfolder (GitHub Pages: /browser-game-template/). */
  base: './',
  plugins: [licenses, serviceWorker],
});
