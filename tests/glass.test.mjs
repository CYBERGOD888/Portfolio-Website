import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('the editorial layout can switch glass off without hiding the portrait or navigation', async t => {
  const vite = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true }, esbuild: { jsx: 'automatic' },
  });
  t.after(() => vite.close());
  const { defaultPortfolio } = await vite.ssrLoadModule('/src/data/defaultPortfolio.ts');
  const { Navbar } = await vite.ssrLoadModule('/src/components/Navbar.tsx');
  const { Hero } = await vite.ssrLoadModule('/src/components/Hero.tsx');
  for (const liquidGlass of [undefined, true, false]) {
    const hero = { ...defaultPortfolio.hero, layout: 'editorial', glassmorphism: false };
    const data = { ...defaultPortfolio, hero, liquidGlass };
    const props = { data, previewMode: true };
    const cover = renderToStaticMarkup(createElement(Hero, props));
    const nav = renderToStaticMarkup(createElement(Navbar, props));
    assert.equal(cover.includes('glass-orbit'), liquidGlass !== false);
    assert.equal(cover.includes('portrait-pencil'), liquidGlass === false);
    assert.equal(nav.includes('nav-lens'), liquidGlass !== false);
    assert.doesNotMatch(cover, /hero-glass-surface/);
    assert.match(cover, /<canvas/);
    assert.match(nav, /href="#top"/);
  }
});
