const test = require('node:test');
const assert = require('node:assert');
require('../js/flowers.js');
require('../js/stitch.js');
const { THREADS, nearestThread, cellState } = globalThis.Card;

test('there are 14 threads and each one maps to itself', () => {
  assert.strictEqual(THREADS.length, 14);
  THREADS.forEach((hex, i) => {
    const [r, g, b] = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16));
    assert.strictEqual(nearestThread(r, g, b), i);
  });
});

test('a new stitch is a pattern symbol first, then thread', () => {
  assert.strictEqual(cellState(0), 'symbol');
  assert.strictEqual(cellState(259), 'symbol');
  assert.strictEqual(cellState(260), 'thread');
});
