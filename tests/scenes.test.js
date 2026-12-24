const test = require('node:test');
const assert = require('node:assert');
require('../js/flowers.js');
require('../js/stitch.js');
require('../js/scenes.js');
const { greetingDelays, Snow, SNOW, clearing } = globalThis.Card;

test('old flowers are unpicked before the words are sewn over them', () => {
  const words = Int8Array.from([-1, 12, 12, 12, 12, -1]);
  const { leave, arrive } = greetingDelays(words, 6);
  words.forEach((v, i) => { if (v >= 0) assert.ok(leave[i] < 0.7 && arrive[i] >= 0.7); });
  assert.ok(arrive[4] > arrive[1], 'sewn left to right');
});

test('snow never lands on flowers, or on or beside the words', () => {
  const cols = 40, rows = 40;
  const words = new Int8Array(cols * rows).fill(-1);
  words[20 * cols + 20] = 12;
  const clear = clearing(words, cols);
  const snow = new Snow(cols, rows);
  for (let n = 0; n < 400; n++) {
    snow.fall(0.1);
    const grid = words.slice();
    grid[5] = 6;
    snow.settle(grid, clear);
    assert.strictEqual(grid[5], 6);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) assert.notStrictEqual(grid[(20 + dy) * cols + 20 + dx], SNOW);
  }
});
