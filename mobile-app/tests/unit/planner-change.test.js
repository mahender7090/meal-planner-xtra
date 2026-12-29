import test from 'node:test';
import assert from 'node:assert/strict';
import { CHANGE_FAILED_MESSAGE, createPlanner, ERRORS } from '../../src/planner.js';
import { memoryStore, realCatalogue, RISOTTO } from './helpers.js';

// Epic 2: E02-REQ-01 to E02-REQ-11 at the planner. Expected values are written out by hand.
const catalogue = realCatalogue();
const [A, B] = [RISOTTO, catalogue.find((r) => r.id !== RISOTTO).id];
const WEEK = '2027-01-04';

function setup(meals = []) {
  const store = memoryStore(meals);
  return { store, planner: createPlanner({ catalogue, store, newId: (() => { let n = 0; return () => `n${++n}`; })() }) };
}
const m = (id, date, recipeId = A) => ({ id, date, recipeId });

// ---- move ----
test('E02-REQ-02: moving changes only the date, keeps id and recipe, and the meal leaves the old day', () => {
  const { planner, store } = setup([m('x', '2027-01-05')]);
  const r = planner.move('x', '2027-01-08');
  assert.deepEqual(r, { ok: true, changed: true, meal: m('x', '2027-01-08') });
  assert.deepEqual(store.data, [m('x', '2027-01-08')]);
  assert.deepEqual(planner.mealsOnDay('2027-01-05'), []);
  assert.deepEqual(planner.mealsOnDay('2027-01-08'), [m('x', '2027-01-08')]);
});

test('E02-REQ-02: the first and last day of the week are valid targets, in both directions', () => {
  const { planner } = setup([m('x', '2027-01-06')]);
  assert.equal(planner.move('x', '2027-01-04').ok, true);
  assert.equal(planner.move('x', '2027-01-10').ok, true);
  assert.equal(planner.find('x').date, '2027-01-10');
});

test('E02-REQ-04 / INV-1: the days just outside the meal\'s week are refused and nothing changes', () => {
  const { planner, store } = setup([m('x', '2027-01-05')]);
  for (const date of ['2027-01-03', '2027-01-11', '2026-12-28', '2027-02-30', undefined, 'tomorrow']) {
    const r = planner.move('x', date);
    assert.equal(r.ok, false, String(date));
    assert.equal(r.code, ERRORS.DATE_OUTSIDE_WEEK);
    assert.equal(r.message, 'That day is not in this week.');
  }
  assert.equal(store.saves, 0);
  assert.deepEqual(planner.all(), [m('x', '2027-01-05')]);
});

test('week 2026-W53: a meal on 2 January 2027 can go to 28 December but not to 4 January', () => {
  const { planner } = setup([m('x', '2027-01-02')]);
  assert.equal(planner.move('x', '2027-01-04').code, ERRORS.DATE_OUTSIDE_WEEK);
  assert.equal(planner.move('x', '2026-12-28').ok, true);
});

test('assumption: choosing the day the meal is already on changes nothing and saves nothing', () => {
  const { planner, store } = setup([m('x', '2027-01-05')]);
  assert.deepEqual(planner.move('x', '2027-01-05'), { ok: true, changed: false, meal: m('x', '2027-01-05') });
  assert.equal(store.saves, 0);
});

test('assumption: a moved meal goes to the end of the target day\'s list', () => {
  const { planner } = setup([m('a', '2027-01-05'), m('b', '2027-01-08', B), m('c', '2027-01-08')]);
  planner.move('a', '2027-01-08');
  assert.deepEqual(planner.mealsOnDay('2027-01-08').map((x) => x.id), ['b', 'c', 'a']);
});

test('E02-REQ-08 / INV-6: moving one of two same-recipe meals on a day leaves the other, other days and the recipe alone', () => {
  const start = [m('a', '2027-01-05'), m('b', '2027-01-05'), m('c', '2027-01-06', B)];
  const { planner, store } = setup(start);
  planner.move('a', '2027-01-09');
  assert.deepEqual(planner.mealsOnDay('2027-01-05'), [m('b', '2027-01-05')]);
  assert.deepEqual(planner.mealsOnDay('2027-01-06'), [m('c', '2027-01-06', B)]);
  assert.deepEqual(planner.mealsOnDay('2027-01-09'), [m('a', '2027-01-09')]);
  assert.deepEqual(store.data.map((x) => x.recipeId).sort(), [A, A, B].sort());
  assert.deepEqual(realCatalogue(), catalogue, 'the catalogue is untouched');
});

test('E02-REQ-11 / INV-5: a failed move leaves the plan as it was and says so', () => {
  const { planner, store } = setup([m('x', '2027-01-05')]);
  store.failNext = true;
  const r = planner.move('x', '2027-01-08');
  assert.equal(r.ok, false);
  assert.equal(r.message, CHANGE_FAILED_MESSAGE);
  assert.deepEqual(planner.all(), [m('x', '2027-01-05')]);
  assert.deepEqual(store.data, [m('x', '2027-01-05')]);
  store.failNext = false;
  assert.equal(planner.move('x', '2027-01-08').ok, true);
});

test('moving a meal that is gone (removed in another tab) is refused clearly', () => {
  const { planner, store } = setup([m('x', '2027-01-05')]);
  store.data = [];
  assert.equal(planner.move('x', '2027-01-06').code, ERRORS.UNKNOWN_MEAL);
});

// ---- remove and restore ----
test('E02-REQ-06: removing deletes only that meal and returns it with its place', () => {
  const { planner, store } = setup([m('a', '2027-01-05'), m('b', '2027-01-05'), m('c', '2027-01-06', B)]);
  const r = planner.remove('b');
  assert.deepEqual(r.meal, m('b', '2027-01-05'));
  assert.equal(r.index, 1);
  assert.deepEqual(store.data.map((x) => x.id), ['a', 'c']);
  assert.deepEqual(planner.mealsOnDay('2027-01-05').map((x) => x.id), ['a']);
});

test('E02-REQ-09 / INV-3: removing the only meal leaves an empty, valid day', () => {
  const { planner } = setup([m('a', '2027-01-05')]);
  planner.remove('a');
  assert.deepEqual(planner.mealsOnDay('2027-01-05'), []);
  assert.deepEqual(planner.mealsOfWeek(WEEK), []);
});

test('E02-REQ-07: restore puts the meal back with the same id, date, recipe and place', () => {
  const start = [m('a', '2027-01-05'), m('b', '2027-01-05'), m('c', '2027-01-05', B)];
  const { planner, store } = setup(start);
  const { meal, index } = planner.remove('b');
  assert.equal(planner.restore(meal, index).ok, true);
  assert.deepEqual(store.data, start);
  assert.deepEqual(planner.mealsOnDay('2027-01-05').map((x) => x.id), ['a', 'b', 'c']);
});

test('restore twice does not duplicate the meal', () => {
  const { planner, store } = setup([m('a', '2027-01-05')]);
  const { meal, index } = planner.remove('a');
  planner.restore(meal, index);
  planner.restore(meal, index);
  assert.equal(store.data.length, 1);
});

test('E02-REQ-11: a failed removal keeps the meal; a failed undo keeps the plan and Undo can be tried again', () => {
  const { planner, store } = setup([m('a', '2027-01-05'), m('b', '2027-01-06', B)]);
  store.failNext = true;
  const failedRemove = planner.remove('a');
  assert.equal(failedRemove.ok, false);
  assert.equal(failedRemove.message, CHANGE_FAILED_MESSAGE);
  assert.deepEqual(planner.all().map((x) => x.id), ['a', 'b']);

  store.failNext = false;
  const { meal, index } = planner.remove('a');
  store.failNext = true;
  const failedUndo = planner.restore(meal, index);
  assert.equal(failedUndo.ok, false);
  assert.deepEqual(planner.all().map((x) => x.id), ['b'], 'still removed');
  store.failNext = false;
  assert.equal(planner.restore(meal, index).ok, true);
  assert.deepEqual(planner.all().map((x) => x.id), ['a', 'b']);
});

test('removing an unknown meal is refused', () => {
  const { planner, store } = setup([m('a', '2027-01-05')]);
  assert.equal(planner.remove('nope').code, ERRORS.UNKNOWN_MEAL);
  assert.equal(store.saves, 0);
});

test('E02-REQ-10: after a move, a removal and an undo, a new planner over the same store shows the final plan', () => {
  const { planner, store } = setup([m('a', '2027-01-05'), m('b', '2027-01-06', B), m('c', '2027-01-07')]);
  planner.move('a', '2027-01-09');
  const { meal, index } = planner.remove('b');
  planner.remove('c');
  planner.restore(meal, index);
  const restarted = createPlanner({ catalogue, store });
  assert.deepEqual(restarted.mealsOfWeek(WEEK).map((x) => [x.id, x.date]).sort(), [['a', '2027-01-09'], ['b', '2027-01-06']]);
});

test('two tabs: a move keeps meals another tab added', () => {
  const store = memoryStore([m('a', '2027-01-05')]);
  const tabA = createPlanner({ catalogue, store });
  const tabB = createPlanner({ catalogue, store, newId: () => 'fromB' });
  tabB.schedule({ date: '2027-01-06', recipeId: B }, WEEK);
  tabA.move('a', '2027-01-07');
  assert.deepEqual(store.data.map((x) => x.id).sort(), ['a', 'fromB']);
});

test('two tabs: when another tab already removed or moved the meal, this tab shows what is really saved', () => {
  const store = memoryStore([m('a', '2027-01-05'), m('b', '2027-01-06', B)]);
  const tab = createPlanner({ catalogue, store });
  // Another tab removes "a" and moves "b" to Friday.
  store.data = [m('b', '2027-01-08', B)];
  assert.equal(tab.remove('a').code, ERRORS.UNKNOWN_MEAL);
  assert.deepEqual(tab.all(), [m('b', '2027-01-08', B)], 'the gone meal no longer shows');

  store.data = [m('b', '2027-01-09', B)];
  const r = tab.move('b', '2027-01-09');
  assert.equal(r.changed, false);
  assert.equal(tab.find('b').date, '2027-01-09', 'the move another tab made now shows here');

  store.data = [];
  assert.equal(tab.move('b', '2027-01-10').code, ERRORS.UNKNOWN_MEAL);
  assert.deepEqual(tab.all(), []);
});
