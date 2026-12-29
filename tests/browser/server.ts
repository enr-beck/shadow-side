import { readFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { test as base } from '@playwright/test';

export const DIST = path.join(import.meta.dirname, '../../dist');
export const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

/* A server that can go offline and switch to another build */
interface Server {
  root: string;
  online: boolean;
  url: string;
}
export const test = base.extend<{ server: Server }>({
  server: async ({}, use) => {
    const state: Server = { root: DIST, online: true, url: '' };
    const answer = async (request: http.IncomingMessage, response: http.ServerResponse) => {
      if (!state.online) return void request.socket.destroy();
      const name = new URL(request.url!, 'http://localhost').pathname.replace(/\/$/, '/index.html');
      try {
        const body = await readFile(path.join(state.root, name));
        response.writeHead(200, { 'content-type': TYPES[path.extname(name)] ?? 'text/plain' });
        response.end(body);
      } catch {
        response.writeHead(404).end();
      }
    };
    const server = http.createServer((request, response) => void answer(request, response));
    await new Promise<void>((done) => server.listen(0, 'localhost', done));
    state.url = `http://localhost:${(server.address() as AddressInfo).port}/`;
    await use(state);
    server.closeAllConnections();
    server.close();
  },
});
