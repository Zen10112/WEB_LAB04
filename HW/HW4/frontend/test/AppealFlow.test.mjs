import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { act, createElement } from 'react';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';

let vite;
let dom;
let createRoot;
let Portal;
const players = { himass: 'Himass', tanvuu: 'TanVuu' };

before(async () => {
  dom = new JSDOM();
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  ({ createRoot } = await import('react-dom/client'));
  vite = await createServer({ optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false } });
  ({ default: Portal } = await vite.ssrLoadModule('/src/App.tsx'));
});

after(async () => {
  await vite?.close();
  dom?.window.close();
  for (const name of ['window', 'document', 'HTMLElement', 'IS_REACT_ACT_ENVIRONMENT']) delete globalThis[name];
});

const mockCase = (playerID, now = Date.now(), deadline = now + 60_000) => ({
  dossier: {
    playerID, displayName: players[playerID], reference: 'TEST-' + playerID, topic: 'Workflow',
    summary: 'Illustrative classroom API case.', deadlineAt: new Date(deadline).toISOString(),
    comparisons: [{ policyReference: 'API sample ' + playerID, recommendedPenaltyDays: 3, imposedPenaltyDays: playerID === 'himass' ? 5 : 3 }],
  },
  serverNow: new Date(now).toISOString(),
});

async function mount(t, path, override) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const pathname = new URL(url).pathname;
    const call = { pathname, ...options };
    calls.push(call);
    const response = override?.(call);
    if (response) return response;
    if (pathname === '/api/dossiers') {
      throw new Error('Unexpected dossier index request');
    }
    const playerID = pathname.split('/').at(-1);
    if (Object.hasOwn(players, playerID)) return Response.json(mockCase(playerID));
    return Response.json({ error: { message: 'Dossier not found.' } }, { status: 404 });
  });
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  let mounted = true;
  async function unmount() {
    if (!mounted) return;
    mounted = false;
    await act(() => root.unmount());
    container.remove();
  }
  t.after(unmount);
  await act(() => root.render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(Portal))));
  return { container, calls, unmount };
}

const click = (container, selector) => act(() => { container.querySelector(selector).click(); });
const title = (container) => container.querySelector('main h1')?.textContent;
const submit = (container) => {
  container.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
};

async function fill(container) {
  await act(() => {
    const select = container.querySelector('select');
    select.value = 'PROCEDURAL_ERROR';
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    const textarea = container.querySelector('textarea');
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(textarea, 'A sufficiently detailed classroom appeal.');
    textarea.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}

test('a rapid route change aborts the first dossier read and ignores its late result', async (t) => {
  let finishHimass;
  const { container, calls } = await mount(t, '/dossier/himass', ({ pathname }) => {
    if (pathname === '/api/dossiers/himass') return new Promise((resolve) => { finishHimass = resolve; });
  });
  assert.match(container.querySelector('main').textContent, /Syncing appeal deadline/);
  const old = calls.find(({ pathname }) => pathname === '/api/dossiers/himass');
  await click(container, 'nav a[href="/dossier/tanvuu"]');
  assert.equal(old.signal.aborted, true);
  assert.equal(title(container), 'TanVuu dossier');
  await act(() => { finishHimass(Response.json(mockCase('himass'))); });
  assert.equal(title(container), 'TanVuu dossier');
});

test('a failed dossier read offers a retry without losing route identity', async (t) => {
  let firstRead = true;
  const { container, calls } = await mount(t, '/dossier/himass', ({ pathname }) => {
    if (pathname === '/api/dossiers/himass' && firstRead) {
      firstRead = false;
      return Promise.reject(new TypeError('Connection ended'));
    }
  });
  assert.equal(title(container), 'Himass dossier');
  assert.equal(container.querySelector('[role=alert]').textContent, 'The dossier or appeal deadline could not be verified. Retry to sync.');
  container.querySelector('main button').focus();
  await click(container, 'main button');
  assert.equal(title(container), 'Himass dossier');
  assert.equal(document.activeElement.id, 'appeal-window');
  assert.equal(calls.filter(({ pathname }) => pathname === '/api/dossiers/himass').length, 2);
});

test('unmount aborts a dossier read that is still pending', async (t) => {
  let finish;
  const { container, calls, unmount } = await mount(t, '/dossier/himass', ({ pathname }) => {
    if (pathname === '/api/dossiers/himass') return new Promise((resolve) => { finish = resolve; });
  });
  const read = calls.find(({ pathname }) => pathname === '/api/dossiers/himass');
  assert.equal(read.signal.aborted, false);
  await unmount();
  assert.equal(read.signal.aborted, true);
  await act(() => { finish(Response.json(mockCase('himass'))); });
  assert.equal(container.textContent, '');
});

test('a direct appeal renders accessible fields and validates before sending only one request', async (t) => {
  let finishSubmission;
  const { container, calls } = await mount(t, '/dossier/tanvuu', ({ method }) => {
    if (method === 'POST') return new Promise((resolve) => { finishSubmission = resolve; });
  });
  assert.equal(title(container), 'TanVuu dossier');
  assert.equal(container.querySelector('tbody th[scope=row]').textContent, 'API sample tanvuu');
  assert.equal(container.querySelector('tbody td:last-child').textContent, '0');
  assert.equal(container.querySelector('[aria-labelledby="appeal-title"] h3').id, 'appeal-title');
  for (const control of container.querySelectorAll('input, textarea, select')) assert.equal(control.labels.length, 1);
  assert.equal(container.querySelector('pre'), null);
  await act(() => submit(container));
  assert.equal(calls.filter(({ method }) => method === 'POST').length, 0);
  assert.equal(document.activeElement.name, 'ground');
  const ground = container.querySelector('select');
  assert.equal(ground.getAttribute('aria-invalid'), 'true');
  assert.match(document.getElementById(ground.getAttribute('aria-describedby')).textContent, /Choose an appeal ground/);
  await fill(container);
  assert.ok(container.querySelector('pre').textContent.includes('A sufficiently detailed classroom appeal.'));
  await act(() => { submit(container); submit(container); });
  assert.equal(calls.filter(({ method }) => method === 'POST').length, 1);
  await act(() => { finishSubmission(Response.json({ id: 'test-receipt', playerID: 'tanvuu', submittedAt: new Date().toISOString() }, { status: 201 })); });
  assert.match(container.querySelector('.appeal-status').textContent, /test-receipt/);
});

test('an uncertain save preserves the draft and retries the same operation ID', async (t) => {
  let attempts = 0;
  const { container, calls } = await mount(t, '/dossier/himass', ({ method }) => {
    if (method !== 'POST') return;
    if (++attempts === 1) return Promise.reject(new TypeError('Connection ended'));
    return Response.json({ id: 'recovered', playerID: 'himass', submittedAt: new Date().toISOString() });
  });
  await fill(container);
  await act(() => submit(container));
  assert.match(container.querySelector('[role=alert]').textContent, /Retry/);
  assert.ok(container.querySelector('textarea').value.includes('classroom appeal'));
  await act(() => submit(container));
  const writes = calls.filter(({ method }) => method === 'POST');
  assert.equal(writes.length, 2);
  assert.equal(writes[0].body, writes[1].body);
  assert.match(container.querySelector('.appeal-status').textContent, /recovered/);
});

test('the timer uses server time and blocks a new appeal at the backend deadline', async (t) => {
  const serverTime = Date.parse('2030-01-01T00:00:00.000Z');
  const { container, calls } = await mount(t, '/dossier/himass', ({ pathname }) => {
    if (pathname === '/api/dossiers/himass') return Response.json(mockCase('himass', serverTime, serverTime));
  });
  await fill(container);
  assert.match(container.querySelector('.appeal-sla').textContent, /Appeal window closed/);
  assert.equal(container.querySelector('button[type=submit]').disabled, true);
  await act(() => submit(container));
  assert.equal(calls.filter(({ method }) => method === 'POST').length, 0);
});

test('returning to a visible tab reloads the clock and preserves the draft', async (t) => {
  let reads = 0;
  const { container, calls, unmount } = await mount(t, '/dossier/himass', () => {
    const now = Date.now();
    return Response.json(mockCase('himass', now, ++reads === 1 ? now + 60_000 : now));
  });
  await fill(container);
  let visibility = 'hidden';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
  t.after(() => { delete document.visibilityState; });
  const signalVisibility = () => act(() => { document.dispatchEvent(new window.Event('visibilitychange')); });
  await signalVisibility();
  assert.equal(calls.length, 1);
  visibility = 'visible';
  await signalVisibility();
  assert.equal(calls.length, 2);
  assert.match(container.querySelector('.appeal-sla').textContent, /Appeal window closed/);
  assert.match(container.querySelector('textarea').value, /classroom appeal/);
  await unmount();
  await signalVisibility();
  assert.equal(calls.length, 2);
});

test('a player switch aborts submission and ignores a deferred receipt', async (t) => {
  let finish;
  const { container, calls } = await mount(t, '/dossier/himass', ({ method }) => {
    if (method === 'POST') return new Promise((resolve) => { finish = resolve; });
  });
  await fill(container);
  await act(() => submit(container));
  const post = calls.find(({ method }) => method === 'POST');
  await click(container, 'nav a[href="/dossier/tanvuu"]');
  assert.equal(post.signal.aborted, true);
  await act(() => { finish(Response.json({ id: 'old-receipt' }, { status: 201 })); });
  assert.equal(container.querySelector('textarea').value, '');
  assert.doesNotMatch(container.textContent, /old-receipt/);
});
