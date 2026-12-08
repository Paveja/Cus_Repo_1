import test from 'node:test';
import assert from 'node:assert/strict';
import { products, filterProducts, normalizeBag, addItem, changeQuantity, removeItem, bagSummary } from '../src/store.js';

test('filters products by category and case-insensitive search', () => {
  assert.equal(filterProducts(products, 'Running').length, 3);
  assert.deepEqual(filterProducts(products, 'Lifestyle', 'court').map((item) => item.id), ['everyday-court']);
  assert.deepEqual(filterProducts(products, 'All', '  CRIMSON  ').map((item) => item.id), ['velocity-one']);
  assert.deepEqual(filterProducts(products, 'Training', 'court'), []);
});

test('adds the same size twice but keeps another size separate', () => {
  const once = addItem([], 'velocity-one', '9');
  const twice = addItem(once, 'velocity-one', '9');
  const withAnotherSize = addItem(twice, 'velocity-one', '10');
  assert.deepEqual(withAnotherSize, [{ id: 'velocity-one', size: '9', quantity: 2 }, { id: 'velocity-one', size: '10', quantity: 1 }]);
  assert.deepEqual(bagSummary(withAnotherSize), { count: 3, subtotal: 435 });
});

test('decreasing to zero removes one size; removal leaves other pairs alone', () => {
  const bag = [
    { id: 'velocity-one', size: '9', quantity: 1 },
    { id: 'velocity-one', size: '10', quantity: 2 },
    { id: 'everyday-court', size: '9', quantity: 1 }
  ];
  assert.deepEqual(changeQuantity(bag, 'velocity-one', '9', -1), bag.slice(1));
  assert.deepEqual(removeItem(bag, 'velocity-one', '10'), [bag[0], bag[2]]);
  assert.deepEqual(bagSummary(bag), { count: 4, subtotal: 545 });
});

test('rejects malformed stored items and unknown products or sizes', () => {
  assert.deepEqual(normalizeBag(null), []);
  assert.deepEqual(normalizeBag([{ id: 'velocity-one', size: '9', quantity: 2 }, { id: 'missing', size: '9', quantity: 1 }, { id: 'velocity-one', size: '9', quantity: -2 }, { id: 'velocity-one', size: '99', quantity: 1 }]), [{ id: 'velocity-one', size: '9', quantity: 2 }]);
  assert.deepEqual(addItem([], 'missing', '9'), []);
  assert.deepEqual(addItem([], 'velocity-one', '99'), []);
});
