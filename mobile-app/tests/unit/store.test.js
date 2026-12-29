import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalStore, STORAGE_KEY } from '../../src/store.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem(k, v) { if (data.__fail) throw new Error('QuotaExceededError'); data[k] = v; },
  };
}

test('E01-REQ-10: saved meals load back unchanged', () => {
  const storage = fakeStorage();
  const meals = [{ id: 'a', date: '2027-01-05', recipeId: 'urn:x:1' }];
  createLocalStore(storage).save(meals);
  assert.deepEqual(createLocalStore(storage).load(), meals);
});

test('an empty store loads as an empty plan', () => {
  assert.deepEqual(createLocalStore(fakeStorage()).load(), []);
});

test('unreadable or wrong-shape data loads as an empty plan instead of crashing', () => {
  for (const raw of ['{not json', '"text"', '{"a":1}', 'null']) {
    assert.deepEqual(createLocalStore(fakeStorage({ [STORAGE_KEY]: raw })).load(), [], raw);
  }
});

test('entries missing an id, date or recipe id are dropped', () => {
  const raw = JSON.stringify([{ id: 'a', date: '2027-01-05', recipeId: 'r' }, { id: 'b', date: '2027-01-05' }, null, { date: 'x', recipeId: 'r' }]);
  assert.deepEqual(createLocalStore(fakeStorage({ [STORAGE_KEY]: raw })).load().map((m) => m.id), ['a']);
});

test('E01-REQ-09: save throws when the storage refuses the write', () => {
  const storage = fakeStorage({ __fail: true });
  assert.throws(() => createLocalStore(storage).save([]), /Quota/);
});

test('storage that throws on read counts as an empty plan', () => {
  const storage = { getItem() { throw new Error('blocked'); }, setItem() {} };
  assert.deepEqual(createLocalStore(storage).load(), []);
});

test('E01-REQ-09: blocked site data does not crash start-up; saving then fails with an error', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    const store = createLocalStore();
    assert.deepEqual(store.load(), []);
    assert.throws(() => store.save([]), /blocked/);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original); else delete globalThis.localStorage;
  }
});
