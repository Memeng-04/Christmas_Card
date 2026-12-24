const test = require('node:test');
const assert = require('node:assert');
require('../js/flowers.js');
const { plant } = globalThis.Card;

const at = (type) => ({ type, x: 200, y: 300, scale: 1, rot: 0, rootX: 200, rootY: 800, curve: 20 });
const points = (shapes) => shapes.flatMap((s) => [...s.spine, ...s.left, ...s.right]);
const width = (shapes) => {
  const xs = points(shapes).map((p) => p[0]);
  return Math.max(...xs) - Math.min(...xs);
};
const roles = (shapes, list) => shapes.filter((s) => list.includes(s.role));

test('nothing is drawn before a plant grows', () => {
  assert.deepStrictEqual(plant(at('tulip'), 0, 0), []);
});

test('an open tulip has five petals and an open lily has six', () => {
  assert.strictEqual(roles(plant(at('tulip'), 1, 1), ['tb', 'ts', 'tf']).length, 5);
  assert.strictEqual(roles(plant(at('lily'), 1, 1), ['lb', 'lf']).length, 6);
});

test('a closed lily is much narrower than an open one', () => {
  const closed = width(roles(plant(at('lily'), 1, 0), ['lb', 'lf']));
  const open = width(roles(plant(at('lily'), 1, 1), ['lb', 'lf']));
  assert.ok(closed < open * 0.4, `${closed} vs ${open}`);
});

test('the stem rises as the plant grows', () => {
  const top = (grow) => Math.min(...points(roles(plant(at('tulip'), grow, 0), ['stem'])).map((p) => p[1]));
  assert.ok(top(0.5) > top(1) + 50);
});

test('every coordinate is a real number at every stage', () => {
  const steps = [0, 0.25, 0.5, 0.75, 1];
  for (const type of ['tulip', 'lily', 'bud'])
    for (const grow of steps)
      for (const open of steps)
        for (const p of points(plant(at(type), grow, open))) assert.ok(p.every(Number.isFinite), `${type} ${grow} ${open}`);
});
