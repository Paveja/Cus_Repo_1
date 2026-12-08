const test = require('node:test');
const assert = require('node:assert/strict');
const { getVisibleProducts, nextBagCount } = require('../script.js');

const products = [
  { category: 'running', name: 'Velocity 01' },
  { category: 'lifestyle', name: 'Drift Low' },
  { category: 'training', name: 'Form Trainer' },
  { category: 'running', name: 'Pace Runner' },
];

test('all styles retains every product and specific filters only include matching styles', () => {
  assert.deepEqual(getVisibleProducts(products, 'all'), products);
  assert.deepEqual(getVisibleProducts(products, 'running').map((item) => item.name), ['Velocity 01', 'Pace Runner']);
  assert.deepEqual(getVisibleProducts(products, 'training').map((item) => item.name), ['Form Trainer']);
  assert.deepEqual(getVisibleProducts(products, 'lifestyle').map((item) => item.name), ['Drift Low']);
  assert.deepEqual(getVisibleProducts(products, 'unknown'), []);
});

test('adding to the demo bag increments its displayed count', () => {
  assert.equal(nextBagCount(0), 1);
  assert.equal(nextBagCount(nextBagCount(1)), 3);
});
