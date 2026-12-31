import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { createServer, loadConfigFromFile } from 'vite';

test('only a local authenticated admin can save a public snapshot', async t => {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'src/data'), { recursive: true });
  const file = join(root, 'src/data/published.json');
  const vite = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { defaultPortfolio } = await vite.ssrLoadModule('/src/data/defaultPortfolio.ts');
  const { config } = await loadConfigFromFile({ command: 'serve', mode: 'development' });
  const plugin = config.plugins.find(item => item.name === 'local-portfolio-admin');
  let code, middleware;
  plugin.configureServer({
    config: { root, logger: { info(line) { code = line.split(' ').at(-1); } } },
    middlewares: { use(fn) { middleware = fn; } },
  });

  const host = '127.0.0.1:5173';
  async function send(action, body = {}, token = '', origin = 'http://' + host, ip = '127.0.0.1') {
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]), {
      url: action === 'admin' ? '/admin' : '/__portfolio/' + action,
      method: action === 'admin' ? 'GET' : 'POST',
      headers: { host, origin, 'content-type': 'application/json', authorization: 'Bearer ' + token },
      socket: { remoteAddress: ip },
    });
    const res = {
      setHeader() {}, writeHead(status) { this.status = status; },
      end(json) { this.body = JSON.parse(json); },
    };
    await middleware(req, res, () => { res.status = 200; });
    return res;
  }

  assert.equal((await send('admin', {}, '', undefined, '192.0.2.1')).status, 403);
  assert.equal((await send('save', defaultPortfolio)).status, 401);
  await send('admin');
  assert.ok(code);
  assert.equal((await send('login', { code: 'wrong' })).status, 401);
  assert.equal((await send('login', { code }, '', 'https://other.example')).status, 403);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 301_000);
  assert.equal((await send('login', { code })).status, 401);
  await send('admin');
  const login = await send('login', { code });
  assert.equal(login.status, 200);
  const { session, expires } = login.body;
  assert.equal((await send('login', { code })).status, 401);
  assert.equal((await send('session', {}, session)).status, 200);
  assert.equal((await send('save', defaultPortfolio, session, 'https://other.example')).status, 403);
  assert.equal((await send('save', { ...defaultPortfolio, skills: [null] }, session)).status, 400);
  const withBurn = paperBurn => ({
    ...defaultPortfolio, hero: { ...defaultPortfolio.hero, layout: 'editorial', paperBurn },
  });
  assert.equal((await send('save', withBurn('off'), session)).status, 400);
  assert.equal((await send('save', { ...defaultPortfolio, liquidGlass: 'false' }, session)).status, 400);
  const withCaption = caption => [{ ...defaultPortfolio.projects[0], caption }];
  assert.equal((await send('save', { ...defaultPortfolio, projects: withCaption(42) }, session)).status, 400);
  await assert.rejects(readFile(file), { code: 'ENOENT' });
  assert.equal((await send('save', withBurn(true), session)).status, 200);
  const data = {
    ...withBurn(false), liquidGlass: false, experienceMotion: false,
    skillsTitle: 'Updated', projects: withCaption('A short introduction'),
  };
  assert.equal((await send('save', data, session)).status, 200);
  assert.equal((await send('logout', {}, session)).status, 200);
  assert.equal((await send('save', defaultPortfolio, session)).status, 401);
  await send('admin');
  const second = await send('login', { code });
  assert.equal(second.status, 200);
  Date.now.mock.mockImplementation(() => expires + 1);
  assert.equal((await send('save', defaultPortfolio, second.body.session)).status, 401);
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), data);
});
