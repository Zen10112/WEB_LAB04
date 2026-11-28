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

test('a filtered direct URL shows matching cards and preserves unrelated query values on links', async () => {
  const html = await renderRoute('/gallery?category=coast&source=class&tag=one&tag=two');
  assert.match(html, /<nav\b[^>]*aria-label="Photo categories"/);
  assert.match(html, /aria-current="true"[^>]*>Coast<\/a>/);
  assert.match(html, /id="tidal-inlet"/);
  assert.doesNotMatch(html, /id="cedar-canopy"/);
  assert.match(html, /href="\/gallery\?category=coast&amp;source=class&amp;tag=one&amp;tag=two&amp;photoId=tidal-inlet"/);
  assert.match(html, /href="\/gallery\?category=forest&amp;source=class&amp;tag=one&amp;tag=two"/);
});

test('a valid photo deep link renders a named native dialog with its photo and dismissal control', async () => {
  const html = await renderRoute('/evidence?category=water&photoId=stream-gauge');
  const dialog = html.match(/<dialog\b[\s\S]*?<\/dialog>/)?.[0] ?? '';
  assert.match(dialog, /<dialog\b[^>]*aria-labelledby="selected-photo-title"[^>]*aria-describedby="selected-photo-caption"/);
  assert.match(dialog, /<h2 id="selected-photo-title">Stream gauge<\/h2>/);
  assert.match(dialog, /<p id="selected-photo-caption">Sample record of a water-level reference\.<\/p>/);
  assert.match(dialog, /<img\b[^>]*src="\/media\/stream-gauge\.webp"[^>]*alt="[^"]+"/);
  assert.match(dialog, /<form method="dialog">/);
  assert.match(html, /<button\b[^>]*>Close photo<\/button>/);
  assert.doesNotMatch(html, /id="soil-layers"/);
});

test('changing filters only retains a photo while it is visible', async () => {
  const html = await renderRoute('/gallery?category=coast&photoId=tidal-inlet&source=class');
  assert.match(html, /href="\/gallery\?photoId=tidal-inlet&amp;source=class"/);
  assert.match(html, /href="\/gallery\?category=forest&amp;source=class"/);
});

test('invalid and duplicated parameters leave the gallery usable and suppress invalid selection', async () => {
  for (const [query, count] of [
    ['category=wrong&category=coast&photoId=tidal-inlet&photoId=cedar-canopy', 3],
    ['category=coast&photoId=cedar-canopy', 1],
    ['category=&photoId=trail-marker', 3],
  ]) {
    const html = await renderRoute(`/gallery?${query}`);
    assert.equal([...html.matchAll(/<figure\b/g)].length, count);
    assert.doesNotMatch(html, /selected-photo-title/);
  }
});
