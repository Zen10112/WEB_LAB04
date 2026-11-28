import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/database.js';
import { initModels } from '../src/models.js';

const allowedOrigin = 'http://127.0.0.1:5176';
let server;
let base;
let now = Date.now();

before(async () => {
  await connectDatabase();
  await initModels();
  server = createApp({ deckId: `test-${randomUUID()}`, now: () => now }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await mongoose.disconnect();
});

async function request(path, { status = 200, body, headers, method } = {}) {
  const response = await fetch(base + path, {
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal(response.status, status, `${path} expected HTTP ${status}`);
  return { data: status === 204 ? undefined : await response.json(), headers: response.headers };
}

test('profiles, strict writes, concurrent retries, history and LIFO undo', async () => {
  const { data: profiles } = await request('/api/profiles');
  assert.ok(profiles.length >= 3);
  assert.deepEqual(Object.keys(profiles[0]).sort(), ['age', 'bio', 'id', 'imageUrl', 'name']);
  assert.deepEqual((await request('/api/swipes')).data, { revision: 0, history: [] });
  const first = { profileId: profiles[0].id, kind: 'LIKE', expectedRevision: 0, operationId: randomUUID() };
  await request('/api/swipe', { body: { ...first, undoOf: profiles[0].id }, status: 400 });
  await request('/api/swipe', { body: { ...first, profileId: 'invalid' }, status: 400 });
  await request('/api/swipe', { body: { ...first, kind: 'UNDO' }, status: 400 });
  await request('/api/swipe', { body: { ...first, profileId: '000000000000000000000000' }, status: 404 });
  const replayed = await Promise.all(Array.from({ length: 2 }, () => fetch(base + '/api/swipe', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(first),
  })));
  assert.deepEqual(replayed.map(({ status }) => status).sort(), [200, 201]);
  const [firstRecord] = (await request('/api/swipes')).data.history;
  const second = { ...first, profileId: profiles[1].id, kind: 'SKIP', expectedRevision: 1, operationId: randomUUID() };
  await request('/api/swipe', { body: { ...second, expectedRevision: 0 }, status: 409 });
  const { data: latest } = await request('/api/swipe', { body: second, status: 201 });
  await request(`/api/swipe/${firstRecord.id}/undo`, { body: { expectedRevision: 2, operationId: randomUUID() }, status: 409 });
  const undo = { expectedRevision: 2, operationId: randomUUID() };
  const path = `/api/swipe/${latest.history[1].id}/undo`;
  assert.deepEqual((await request(path, { body: undo })).data, { revision: 3, history: [firstRecord] });
  assert.equal((await request(path, { body: undo })).data.revision, 3);
  await request('/api/swipe', { body: { ...first, kind: 'PASS' }, status: 409 });
  const { data: cleared } = await request(`/api/swipe/${firstRecord.id}/undo`, { body: { expectedRevision: 3, operationId: randomUUID() } });
  assert.deepEqual(cleared, { revision: 4, history: [] });
  assert.deepEqual((await request('/api/swipes')).data, cleared);
});

test('dossiers expose SLA and appeal validation, persistence, replay and expiry', async () => {
  assert.deepEqual((await request('/api/dossiers')).data.dossiers.map(({ playerID }) => playerID), ['himass', 'tanvuu']);
  const { data, headers } = await request('/api/dossiers/himass');
  assert.equal(headers.get('cache-control'), 'no-store');
  assert.equal(data.dossier.playerID, 'himass');
  assert.ok(data.dossier.comparisons.length);
  assert.ok(Number.isFinite(Date.parse(data.serverNow)));
  await request('/api/dossiers/unknown', { status: 404 });
  const deadline = Date.parse(data.dossier.deadlineAt);
  now = deadline - 1000;
  const path = '/api/dossiers/himass/appeals';
  const draft = { ground: 'PROCEDURAL_ERROR', statement: 'Classroom API verification statement.', operationId: randomUUID() };
  await request(path, { body: { ...draft, playerID: 'tanvuu' }, status: 400 });
  await request(path, { body: { ...draft, ground: 'NEW_EVIDENCE' }, status: 400 });
  const { data: receipt } = await request(path, { body: draft, status: 201 });
  now = deadline;
  assert.deepEqual((await request(path, { body: draft })).data, receipt);
  await request(path, { body: { ...draft, operationId: randomUUID() }, status: 409 });
  await request(path, { body: { ...draft, statement: 'A different classroom verification statement.' }, status: 409 });
});

test('CORS preflight and JSON-only write policy', async () => {
  const { headers } = await request('/api/swipe', { method: 'OPTIONS', headers: { Origin: allowedOrigin }, status: 204 });
  assert.equal(headers.get('Access-Control-Allow-Origin'), allowedOrigin);
  await request('/api/profiles', { headers: { Origin: 'http://127.0.0.1:5173' }, status: 403 });
  const bad = await fetch(base + '/api/swipe', { method: 'POST', body: 'hello' });
  assert.equal(bad.status, 415);
  const malformed = await fetch(base + '/api/swipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
});
