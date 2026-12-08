import test from 'node:test';
import assert from 'node:assert/strict';
import { watches, filterWatches, toggleSaved, parseSaved } from './catalog.js';

test('filters the collection by category', () => {
  assert.equal(filterWatches(watches, 'all').length, 4);
  assert.deepEqual(filterWatches(watches, 'classic').map(w => w.id), ['datejust', 'day-date']);
  assert.deepEqual(filterWatches(watches, 'professional').map(w => w.id), ['submariner', 'explorer']);
});

test('saved filter returns only selected watches in collection order', () => {
  assert.deepEqual(filterWatches(watches, 'saved', ['explorer', 'datejust']).map(w => w.id), ['datejust', 'explorer']);
  assert.deepEqual(filterWatches(watches, 'saved', []), []);
});

test('saving and unsaving does not affect other watches', () => {
  const selected = toggleSaved(['datejust'], 'submariner');
  assert.deepEqual(selected, ['datejust', 'submariner']);
  assert.deepEqual(toggleSaved(selected, 'datejust'), ['submariner']);
});

test('restores only valid, unique saved IDs and handles corrupt storage', () => {
  assert.deepEqual(parseSaved('["datejust", "datejust", "unknown", 22, "explorer"]'), ['datejust', 'explorer']);
  assert.deepEqual(parseSaved('not json'), []);
  assert.deepEqual(parseSaved('{}'), []);
  assert.deepEqual(parseSaved(null), []);
});
