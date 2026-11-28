import assert from 'node:assert/strict';
import test from 'node:test';
import { profiles, updateHistory, getDeck } from '../src/swipeState.js';

test('swipes consume the queue, calculate score and undo in reverse order', () => {
  let history = [];
  for (const [index, kind, score] of [[0, 'LIKE', 10], [1, 'PASS', 5], [2, 'SKIP', 0]]) {
    history = updateHistory(history, { expected: history, kind });
    assert.deepEqual(history.at(-1), { profileId: profiles[index].id, kind });
    assert.deepEqual(getDeck(history), { queue: profiles.slice(index + 1), score });
  }
  assert.equal(updateHistory(history, { expected: history, kind: 'LIKE' }), history);
  for (const [index, score] of [[2, 5], [1, 10], [0, 0]]) {
    history = updateHistory(history, { expected: history, kind: 'UNDO' });
    assert.deepEqual(getDeck(history), { queue: profiles.slice(index), score });
  }
  assert.equal(updateHistory(history, { expected: history, kind: 'UNDO' }), history);
});

test('two actions for the same rendered history cannot consume two cards', () => {
  const empty = [];
  const history = updateHistory(empty, { expected: empty, kind: 'PASS' });
  assert.equal(updateHistory(history, { expected: empty, kind: 'LIKE' }), history);
  assert.equal(getDeck(history).score, -5);
});
