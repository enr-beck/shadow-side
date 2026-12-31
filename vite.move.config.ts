/* Builds the page for the old address into dist-move, see src/move */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin, transformWithOxc } from 'vite';
import { licenses } from './vite.config.ts';

const serviceWorker: Plugin = {
  name: 'service-worker',
  async generateBundle() {
    const script = path.join(import.meta.dirname, 'src/move/service-worker.ts');
    const { code: source } = await transformWithOxc(readFileSync(script, 'utf8'), script);
    this.emitFile({ type: 'asset', fileName: 'service-worker.js', source });
  },
};

export default defineConfig({
  root: 'src/move',
  publicDir: '../../public',
  build: { outDir: '../../dist-move', emptyOutDir: true },
  base: './',
  plugins: [licenses, serviceWorker],
});
