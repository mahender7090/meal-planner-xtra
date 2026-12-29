import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlanner, ERRORS } from '../../src/planner.js';
import { memoryStore, realCatalogue, RISOTTO } from './helpers.js';

const WEEK = '2027-01-04';
const catalogue = realCatalogue();
const other = catalogue.find((r) => r.id !== RISOTTO).id;

function setup(initial = []) {
  const store = memoryStore(initial);
  let n = 0;
  const planner = createPlanner({ catalogue, store, newId: () => `id-${++n}` });
  return { store, planner };
}

test('E01-REQ-05: scheduling saves a meal with its own id, the date and the recipe id', () => {
  const { planner, store } = setup();
  const r = planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  assert.equal(r.ok, true);
  assert.deepEqual(r.meal, { id: 'id-1', date: '2027-01-05', recipeId: RISOTTO });
  assert.deepEqual(store.data, [r.meal]);
  assert.deepEqual(planner.mealsOnDay('2027-01-05'), [r.meal]);
});

test('E01-REQ-05: the first day (Monday) and the last day (Sunday) of the week are accepted', () => {
  const { planner } = setup();
  assert.equal(planner.schedule({ date: '2027-01-04', recipeId: RISOTTO }, WEEK).ok, true);
  assert.equal(planner.schedule({ date: '2027-01-10', recipeId: RISOTTO }, WEEK).ok, true);
  assert.equal(planner.mealsOfWeek(WEEK).length, 2);
});

test('E01-REQ-08 / BR1: days just outside the open week are refused and nothing is saved', () => {
  const { planner, store } = setup();
  for (const date of ['2027-01-03', '2027-01-11']) {
    const r = planner.schedule({ date, recipeId: RISOTTO }, WEEK);
    assert.equal(r.ok, false, date);
    assert.equal(r.code, ERRORS.DATE_OUTSIDE_WEEK);
    assert.equal(r.message, 'That day is not in this week.');
  }
  assert.equal(store.saves, 0);
  assert.deepEqual(planner.all(), []);
});

test('E01-REQ-08: an impossible calendar date is refused', () => {
  const { planner } = setup();
  assert.equal(planner.schedule({ date: '2027-02-30', recipeId: RISOTTO }, WEEK).code, ERRORS.DATE_OUTSIDE_WEEK);
  assert.equal(planner.schedule({ date: undefined, recipeId: RISOTTO }, WEEK).code, ERRORS.DATE_OUTSIDE_WEEK);
});

test('E01-REQ-08 / BR2: a recipe that is not in the catalogue is refused', () => {
  const { planner, store } = setup();
  // The pending buche is a real record outside the catalogue; its id must not be accepted either.
  for (const recipeId of ['urn:xtra:mealplanner:fixture:does-not-exist', '', undefined, null]) {
    const r = planner.schedule({ date: '2027-01-05', recipeId }, WEEK);
    assert.equal(r.ok, false);
    assert.equal(r.code, ERRORS.UNKNOWN_RECIPE);
    assert.equal(r.message, 'That recipe is not in the recipe list.');
  }
  assert.equal(store.saves, 0);
  assert.deepEqual(planner.all(), []);
});

test('E01-REQ-06: a day can hold several meals, in the order they were added', () => {
  const { planner } = setup();
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  planner.schedule({ date: '2027-01-05', recipeId: other }, WEEK);
  assert.deepEqual(planner.mealsOnDay('2027-01-05').map((m) => m.recipeId), [RISOTTO, other]);
});

test('E01-REQ-07 / BR4: the same recipe twice on one day gives two meals with different ids', () => {
  const { planner } = setup();
  const a = planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK).meal;
  const b = planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK).meal;
  assert.notEqual(a.id, b.id);
  assert.equal(planner.mealsOnDay('2027-01-05').length, 2);
});

test('BR4: the same recipe on different days is allowed', () => {
  const { planner } = setup();
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  planner.schedule({ date: '2027-01-07', recipeId: RISOTTO }, WEEK);
  assert.equal(planner.mealsOfWeek(WEEK).length, 2);
});

test('E01-REQ-09 / BR5: when saving fails the meal is not shown as saved and earlier meals stay', () => {
  const earlier = { id: 'old', date: '2027-01-06', recipeId: other };
  const { planner, store } = setup([earlier]);
  store.failNext = true;
  const r = planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  assert.equal(r.ok, false);
  assert.equal(r.code, ERRORS.SAVE_FAILED);
  assert.equal(r.message, "We couldn't save this meal. Your plan has not changed. Try again.");
  assert.deepEqual(planner.all(), [earlier]);
  assert.deepEqual(store.data, [earlier]);
  // The next try works once storage recovers.
  store.failNext = false;
  assert.equal(planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK).ok, true);
  assert.equal(planner.all().length, 2);
});

test('E01-REQ-02 / BR3: an empty week and empty days are valid', () => {
  const { planner } = setup();
  assert.deepEqual(planner.mealsOfWeek(WEEK), []);
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  assert.deepEqual(planner.mealsOnDay('2027-01-06'), []);
});

test('E01-REQ-03: meals only show in their own week (2026-W53 versus 2027-W01)', () => {
  const { planner } = setup();
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  planner.schedule({ date: '2027-01-02', recipeId: other }, '2026-12-28');
  assert.deepEqual(planner.mealsOfWeek(WEEK).map((m) => m.date), ['2027-01-05']);
  assert.deepEqual(planner.mealsOfWeek('2026-12-28').map((m) => m.date), ['2027-01-02']);
});

test('E01-REQ-10: a new planner over the same store shows the saved meals on their saved dates', () => {
  const { planner, store } = setup();
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  planner.schedule({ date: '2027-01-10', recipeId: other }, WEEK);
  const restarted = createPlanner({ catalogue, store });
  assert.deepEqual(restarted.mealsOfWeek(WEEK).map((m) => [m.date, m.recipeId]), [['2027-01-05', RISOTTO], ['2027-01-10', other]]);
});

test('E01-REQ-13 / INV-7: a stored meal holds only id, date and recipe id', () => {
  const { planner, store } = setup();
  planner.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  assert.deepEqual(Object.keys(store.data[0]).sort(), ['date', 'id', 'recipeId']);
  assert.equal(JSON.stringify(store.data).includes('arborio'), false);
});

test('E01-REQ-10: meals saved from another tab are kept when this tab saves', () => {
  const store = memoryStore();
  const tabA = createPlanner({ catalogue, store, newId: () => 'a' });
  const tabB = createPlanner({ catalogue, store, newId: () => 'b' });
  tabA.schedule({ date: '2027-01-05', recipeId: RISOTTO }, WEEK);
  tabB.schedule({ date: '2027-01-06', recipeId: other }, WEEK);
  assert.deepEqual(store.data.map((m) => m.id), ['a', 'b']);
});
