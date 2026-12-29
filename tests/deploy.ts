/* Checks publishing on the server: deploy/deploy.sh in a temporary folder, and the site from
   deploy/setup.sh with a real Caddy, if there is one: CADDY=<path>. Needs bash, so not on plain Windows. */
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { ADDRESS } from '../src/address.ts';

const script = (name: string) => path.join(import.meta.dirname, '../deploy', name);
const work = mkdtempSync(path.join(tmpdir(), 'game-deploy-'));
const web = path.join(work, 'web');
const env = { ...process.env, TEST_WEB_DIR: web };
const PORT = 18082;

const version = (n: number) => String(n).repeat(40);
function deploy(n: number, { name = version(n), without = '' } = {}) {
  const build = mkdtempSync(path.join(work, 'build-'));
  mkdirSync(path.join(build, 'assets'));
  const files = {
    'version.txt': name,
    'index.html': `game ${n}`,
    'service-worker.js': 'x',
    'licenses.txt': 'x',
    'assets/a.js': 'x',
  };
  for (const [file, text] of Object.entries(files))
    if (file !== without) writeFileSync(path.join(build, file), text);
  const archive = `${build}.tgz`;
  execFileSync('tar', ['-czf', archive, '-C', build, '.']);
  return spawnSync('bash', [script('deploy.sh'), version(n), archive], { env, encoding: 'utf8' });
}
const live = () => readFileSync(path.join(web, 'current/index.html'), 'utf8');

async function checkCaddy(caddy: string) {
  const site = execFileSync('bash', [script('setup.sh')], {
    env: { ...env, PRINT: 'site' },
    encoding: 'utf8',
  });
  const host = new URL(ADDRESS).host;
  assert.ok(site.startsWith(`${host} {`), 'server and game agree on the address');
  const file = path.join(work, 'Caddyfile');
  const local = site.replace(host, `http://localhost:${PORT}`);
  writeFileSync(file, `{\n\tadmin off\n\tauto_https off\n}\n${local}`);
  const server = spawn(caddy, ['run', '--config', file, '--adapter', 'caddyfile'], {
    stdio: 'ignore',
  });
  try {
    const get = (name: string) => fetch(`http://localhost:${PORT}/${name}`);
    for (let i = 0; i < 50 && !(await get('').catch(() => null)); i++) await wait(100);
    const page = await get('');
    assert.equal(await page.text(), 'game 4');
    assert.equal(page.headers.get('cache-control'), 'no-cache');
    assert.match(page.headers.get('content-security-policy')!, /script-src 'self';/);
    assert.equal((await get('service-worker.js')).headers.get('cache-control'), 'no-cache');
    assert.match((await get('assets/a.js')).headers.get('cache-control')!, /immutable/);
  } finally {
    server.kill();
  }
}

try {
  mkdirSync(path.join(web, 'releases'), { recursive: true });
  for (const n of [1, 2, 3, 4]) {
    const { status, stderr } = deploy(n);
    assert.equal(status, 0, stderr);
    assert.equal(live(), `game ${n}`);
  }
  const kept = () => readdirSync(path.join(web, 'releases')).length;
  assert.equal(kept(), 3, 'only the newest versions stay');
  for (const broken of [{ name: version(9) }, { without: 'service-worker.js' }]) {
    assert.notEqual(deploy(5, broken).status, 0);
    assert.equal(live(), 'game 4', 'a broken archive changes nothing');
    assert.equal(kept(), 3);
  }
  const { CADDY } = process.env;
  if (CADDY) await checkCaddy(CADDY);
  console.log(`Publishing works${CADDY ? ', also with Caddy' : ''}.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
