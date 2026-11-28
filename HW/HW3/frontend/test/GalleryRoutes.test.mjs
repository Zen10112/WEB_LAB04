import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';

let vite;

before(async () => {
  vite = await createServer({ optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false } });
});

after(() => vite?.close());

async function renderRoute(path) {
  const { default: GalleryApp } = await vite.ssrLoadModule('/src/GalleryApp.jsx');
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(GalleryApp)));
}

test('the overview links to both collections and marks itself current', async () => {
  const html = await renderRoute('/');
  assert.match(html, /<nav\b[^>]*aria-label="Collections"/);
  assert.match(html, /<main\b[^>]*id="main-content"/);
  assert.match(html, /href="\/gallery"/);
  assert.match(html, /href="\/evidence"/);
  assert.match(html, /<a\b[^>]*aria-current="page"[^>]*>Overview<\/a>/);
});

for (const [path, title, exampleId, otherId] of [
  ['/gallery', 'Photos', 'ridge-at-first-light', 'trail-marker'],
  ['/evidence', 'Evidence', 'trail-marker', 'ridge-at-first-light'],
]) {
  test(`${path} shows its own captioned photos and current navigation`, async () => {
    const html = await renderRoute(path);
    assert.match(html, new RegExp(`<h1[^>]*>${title}</h1>`));
    assert.match(html, new RegExp(`<a\\b[^>]*aria-current="page"[^>]*>${title}</a>`));
    const figures = [...html.matchAll(/<figure\b[\s\S]*?<\/figure>/g)].map(([figure]) => figure);
    assert.equal(figures.length, 3);
    assert.ok(figures.some((figure) => figure.includes(`/media/${exampleId}.webp`)));
    assert.ok(figures.every((figure) => !figure.includes(`/media/${otherId}.webp`)));
    for (const figure of figures) {
      assert.match(figure, /<img\b[^>]*alt="[^\"]+"/);
      assert.match(figure, /\bwidth="\d+"[^>]*\bheight="\d+"/);
      assert.match(figure, /<figcaption>/);
    }
  });
}

test('an unmatched route renders 404 with a return link', async () => {
  const html = await renderRoute('/gallery/unknown');
  assert.match(html, /<h1>404 · Page not found<\/h1>/);
  assert.match(html, /<a\b[^>]*href="\/"[^>]*>Back to overview<\/a>/);
  assert.doesNotMatch(html, /aria-current="page"/);
});
