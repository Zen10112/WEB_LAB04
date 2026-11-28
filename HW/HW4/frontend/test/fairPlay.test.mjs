import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';
import { computeMatrix } from '../src/dossiers.js';

test('matrix derives signed day differences without mutating its inputs', () => {
  const row = Object.freeze({ policyReference: 'Example', recommendedPenaltyDays: 5, imposedPenaltyDays: 3 });
  const dossier = Object.freeze({ comparisons: Object.freeze([row]) });
  assert.deepEqual(computeMatrix(dossier), [{ ...row, differenceDays: -2 }]);
  assert.deepEqual(computeMatrix({ comparisons: [] }), []);
});

test('shared routes show the correct player, accessible matrix, or fallback', async () => {
  const vite = await createServer({ server: { middlewareMode: true, ws: false } });
  after(() => vite.close());
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const render = (path) => renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)));
  for (const [id, name, rule, delta] of [['himass', 'Himass', 'A', '+2'], ['tanvuu', 'TanVuu', 'B', '0']]) {
    const html = render('/dossier/' + id);
    assert.ok(html.includes(`<h1 id="dossier-title">${name} dossier</h1>`));
    assert.match(html, /<caption>Disproportionality Derived Matrix<\/caption>/);
    assert.ok(html.includes(`<th scope="row">Sample rule ${rule}</th>`));
    assert.ok(html.includes(`<td>${delta}</td>`));
    assert.match(html, /aria-current="page"/);
  }
  assert.match(render('/dossier/unknown'), /<h1>Page not found<\/h1>/);
  assert.match(render('/swipe'), /Hẹn hò nhưng không yêu/);
});
