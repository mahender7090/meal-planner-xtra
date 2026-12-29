import test from 'node:test';
import assert from 'node:assert/strict';
import { addSheetView, detailView, weekView } from '../../src/view.js';
import { realCatalogue, RISOTTO } from './helpers.js';

const recipes = realCatalogue();
const base = { monday: '2027-01-04', today: '2027-01-06', meals: [], recipes, loading: false, toast: '', newMealId: null };
const count = (html, needle) => html.split(needle).length - 1;

test('E01-REQ-01: the week view shows seven day cards Monday to Sunday with the range and ISO week', () => {
  const html = weekView(base);
  assert.equal(count(html, '<section class="day'), 7);
  assert.match(html, /4 Jan – 10 Jan 2027/);
  assert.match(html, /Week 1, 2027/);
  const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => html.indexOf(`dayname">${d}<`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(order[0] > 0);
});

test('E01-REQ-01: today is tagged only in the week that holds it', () => {
  assert.equal(count(weekView(base), 'class="tag">Today'), 1);
  assert.equal(count(weekView({ ...base, monday: '2027-01-11' }), 'class="tag">Today'), 0);
  assert.match(weekView(base), /day today" aria-label="Wednesday 6 Jan"/);
});

test('E01-REQ-02: an empty week shows "No meal yet" on all seven days and "Nothing planned yet."', () => {
  const html = weekView(base);
  assert.equal(count(html, 'No meal yet'), 7);
  assert.match(html, /Nothing planned yet\./);
});

test('E01-REQ-03: week 2026-W53 is labelled and "Back to this week" appears off the current week', () => {
  const html = weekView({ ...base, monday: '2026-12-28' });
  assert.match(html, /28 Dec – 3 Jan 2027/);
  assert.match(html, /Week 53, 2026/);
  assert.match(html, /Back to this week/);
  assert.equal(count(weekView(base), 'Back to this week'), 0);
});

test('E01-REQ-05 / 06 / 07: a day shows every meal, including the same recipe twice', () => {
  const meals = [
    { id: 'a', date: '2027-01-05', recipeId: RISOTTO },
    { id: 'b', date: '2027-01-05', recipeId: RISOTTO },
    { id: 'c', date: '2027-01-05', recipeId: recipes[0].id },
  ];
  const html = weekView({ ...base, meals });
  assert.equal(count(html, '<button class="meal'), 3);
  assert.equal(count(html, '>Pompoenrisotto met pecorino</span>'), 2);
  assert.match(html, /3 meals planned this week\./);
  assert.equal(count(html, 'No meal yet'), 6);
});

test('a meal row shows name, category and yield, and a new meal is marked', () => {
  const html = weekView({ ...base, meals: [{ id: 'a', date: '2027-01-05', recipeId: RISOTTO }], newMealId: 'a' });
  assert.match(html, /Hoofdgerecht · 4 personen/);
  assert.match(html, /class="meal new"/);
  assert.match(html, /1 meal planned this week\./);
});

test('loading state: summary says loading and no day cards show', () => {
  const html = weekView({ ...base, loading: true });
  assert.match(html, /Loading your week…/);
  assert.equal(count(html, '<section class="day'), 0);
});

test('E01-REQ-04: the add sheet lists every recipe; the confirm button names the day once a recipe is chosen', () => {
  const none = addSheetView({ monday: '2027-01-04', sheet: { date: '2027-01-05', recipeId: null }, recipes, plannedOnDay: [] });
  assert.equal(count(none, 'data-recipe='), 11);
  assert.equal(count(none, 'data-pick='), 7);
  assert.match(none, /id="confirm" disabled>Choose a recipe</);
  const chosen = addSheetView({ monday: '2027-01-04', sheet: { date: '2027-01-05', recipeId: RISOTTO }, recipes, plannedOnDay: [] });
  assert.match(chosen, /id="confirm">Add to Tuesday 5 Jan</);
  assert.match(chosen, /aria-checked="true" data-recipe="urn:xtra:mealplanner:fixture:libelle-lekker-1991"/);
});

test('E01-REQ-09: the confirm button is disabled while saving and an error message is shown after a failure', () => {
  const saving = addSheetView({ monday: '2027-01-04', sheet: { date: '2027-01-05', recipeId: RISOTTO, saving: true }, recipes, plannedOnDay: [] });
  assert.match(saving, /id="confirm" disabled>Saving…</);
  const failed = addSheetView({ monday: '2027-01-04', sheet: { date: '2027-01-05', recipeId: RISOTTO, error: "We couldn't save this meal. Your plan has not changed. Try again." }, recipes, plannedOnDay: [] });
  assert.match(failed, /role="alert">We couldn&#39;t save this meal\./);
});

test('a recipe already on the chosen day is labelled but still selectable', () => {
  const html = addSheetView({ monday: '2027-01-04', sheet: { date: '2027-01-05', recipeId: null }, recipes, plannedOnDay: [RISOTTO] });
  assert.equal(count(html, 'already planned this day'), 1);
  assert.equal(count(html, 'data-recipe='), 11);
});

test('E01-REQ-11 / 12: details show category, yield, all ingredients and steps, and the source as text, not a link', () => {
  const recipe = recipes.find((r) => r.id === RISOTTO);
  const html = detailView({ meal: { id: 'a', date: '2027-01-05', recipeId: RISOTTO }, recipe });
  assert.match(html, /Planned for Tuesday 5 Jan/);
  assert.match(html, /Hoofdgerecht/);
  assert.match(html, /Serves <span lang="nl">4 personen/);
  assert.equal(count(html, '<li><span lang="nl">'), 13 + 3);
  assert.match(html, /Fruit sjalot en rijst/);
  assert.match(html, /libelle-lekker\.be\/bekijk-recept\/1991/);
  assert.equal(html.includes('<a '), false);
  assert.equal(html.includes('href'), false);
});

test('E01-REQ-11: a recipe missing from the catalogue shows "We couldn\'t load this recipe." and a way back', () => {
  const html = detailView({ meal: { id: 'a', date: '2027-01-05', recipeId: 'urn:gone' }, recipe: null });
  assert.match(html, /We couldn't load this recipe\./);
  assert.match(html, /id="closedetail2"/);
});

test('recipe text is escaped so catalogue content cannot inject markup', () => {
  const evil = [{ id: 'urn:x', name: '<img src=x onerror=alert(1)>', category: 'a&b', yield: '"4"', ingredients: ['<b>'], steps: ['<script>'], source: '' }];
  const html = detailView({ meal: { id: 'a', date: '2027-01-05', recipeId: 'urn:x' }, recipe: evil[0] });
  assert.equal(html.includes('<img'), false);
  assert.equal(html.includes('<script>'), false);
  assert.match(html, /&lt;img/);
});

// ---- epic 2 screens ----
import { changeSheetView, moveSheetView } from '../../src/view.js';

test('E02-REQ-01 / 05: each meal row has a Change button named after the meal and day; the open button is unchanged', () => {
  const html = weekView({ ...base, meals: [{ id: 'a', date: '2027-01-05', recipeId: RISOTTO }] });
  assert.match(html, /data-change="a" aria-label="Change Pompoenrisotto met pecorino on Tuesday 5 Jan"/);
  assert.equal(count(html, 'data-open='), 1);
});

test('E02-REQ-01 / 05: the change sheet offers Move and Remove and names the planned day', () => {
  const html = changeSheetView({ meal: { id: 'a', date: '2027-01-05', recipeId: RISOTTO }, recipe: recipes.find((r) => r.id === RISOTTO), error: '' });
  assert.match(html, /Planned for Tuesday 5 Jan/);
  assert.match(html, /id="startmove">Move to another day</);
  assert.match(html, /id="removemeal">Remove from plan</);
  assert.equal(html.includes('role="alert"'), false);
  assert.match(changeSheetView({ meal: { id: 'a', date: '2027-01-05', recipeId: RISOTTO }, recipe: null, error: 'boom' }), /role="alert">boom/);
});

test('E02-REQ-03: the move sheet offers exactly the seven days of the meal\'s own week and marks the current day', () => {
  const meal = { id: 'a', date: '2027-01-02', recipeId: RISOTTO }; // Saturday of 2026-W53
  const html = moveSheetView({ meal, recipe: null, move: { date: '2027-01-02', saving: false, error: '' } });
  const picks = [...html.matchAll(/data-movepick="([^"]+)"/g)].map((x) => x[1]);
  assert.deepEqual(picks, ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(count(html, '<small>now</small>'), 1);
  assert.match(html, /id="confirmmove" disabled>Choose another day</);
  assert.match(html, /Now planned for Saturday 2 Jan/);
});

test('E02-REQ-02: choosing another day enables a button that names the new day; saving and error states show', () => {
  const meal = { id: 'a', date: '2027-01-05', recipeId: RISOTTO };
  assert.match(moveSheetView({ meal, recipe: null, move: { date: '2027-01-08' } }), /id="confirmmove">Move to Friday 8 Jan</);
  assert.match(moveSheetView({ meal, recipe: null, move: { date: '2027-01-08', saving: true } }), /id="confirmmove" disabled>Moving…</);
  assert.match(moveSheetView({ meal, recipe: null, move: { date: '2027-01-08', error: "We couldn't save this change. Your plan has not changed. Try again." } }), /role="alert">We couldn&#39;t save this change\./);
});
