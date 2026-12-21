import { randomBytes } from 'node:crypto';
import { rename, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { validPortfolio } from './src/data/validatePortfolio';

const local = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const maxBytes = 8 * 1024 * 1024;

export function adminServer(): Plugin {
  return {
    name: 'local-portfolio-admin',
    apply: 'serve',
    configureServer(server) {
      let code = '';
      let deadline = 0;
      let session = '';
      let expires = 0;
      let saving = false;
      const file = resolve(server.config.root, 'src/data/published.json');

      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        if (path !== '/admin' && !path?.startsWith('/__portfolio/')) return next();
        res.setHeader('Cache-Control', 'no-store');
        const reply = (status: number, body = {}) => {
          res.writeHead(status, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(body));
        };
        const host = req.headers.host ?? '';
        if (!local.has(req.socket.remoteAddress ?? '') ||
            !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return reply(403);
        if (path === '/admin') {
          if (req.method === 'GET') {
            if (Date.now() >= deadline) {
              code = randomBytes(12).toString('hex');
              deadline = Date.now() + 5 * 60_000;
            }
            server.config.logger.info('Portfolio admin sign-in code (single use, 5 min): ' + code);
          }
          return next();
        }
        if (req.method !== 'POST' || req.headers.origin !== 'http://' + host ||
            req.headers['content-type'] !== 'application/json') return reply(403);

        const login = path === '/__portfolio/login';
        if (!login && (!session || Date.now() >= expires ||
            req.headers.authorization !== 'Bearer ' + session)) return reply(401);
        if (path === '/__portfolio/session') return reply(200, { expires });
        if (path === '/__portfolio/logout') {
          session = '';
          return reply(200);
        }
        if (!login && path !== '/__portfolio/save') return reply(404);
        let body;
        try {
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > (login ? 1024 : maxBytes)) return reply(413);
            chunks.push(chunk);
          }
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch { return reply(400); }
        if (login) {
          if (!code || Date.now() >= deadline || body?.code !== code) return reply(401);
          code = '';
          deadline = 0;
          session = randomBytes(32).toString('hex');
          expires = Date.now() + 2 * 60 * 60_000;
          return reply(200, { session, expires });
        }

        if (!session || Date.now() >= expires || req.headers.authorization !== 'Bearer ' + session) return reply(401);
        if (!validPortfolio(body)) return reply(400);
        if (saving) return reply(409);
        saving = true;
        const temp = file + '.' + randomBytes(8).toString('hex') + '.tmp';
        try {
          await writeFile(temp, JSON.stringify(body, null, 2) + '\n', { flag: 'wx' });
          await rename(temp, file);
          reply(200);
        } catch {
          await unlink(temp).catch(() => {});
          reply(500);
        } finally {
          saving = false;
        }
      });
    },
  };
}
