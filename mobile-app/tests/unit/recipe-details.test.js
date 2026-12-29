import test from 'node:test';
import assert from 'node:assert/strict';
import { detailView } from '../../src/view.js';
import { realCatalogue, RISOTTO } from './helpers.js';
import { createPlanner } from '../../src/planner.js';
import { memoryStore } from './helpers.js';

// Story 2: E01-REQ-11, E01-REQ-12, E01-REQ-13, INV-7, INV-8.
const recipes = realCatalogue();
const meal = (recipeId) => ({ id: 'm', date: '2027-01-05', recipeId });
const text = (html) => html.replace(/<[^>]+>/g, '\u0000').split('\u0000').map((t) => t.replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')).join('|');

test('E01-REQ-11: every one of the 11 recipes shows all its ingredients and steps, in order', () => {
  for (const r of recipes) {
    const shown = text(detailView({ meal: meal(r.id), recipe: r }));
    for (const part of [r.name, r.category, r.yield, ...r.ingredients, ...r.steps]) assert.ok(shown.includes(part), `${r.name}: missing "${part}"`);
    assert.ok(shown.indexOf(r.ingredients.at(-1)) < shown.indexOf(r.steps[0]), `${r.name}: ingredients come before steps`);
  }
});

test('E01-REQ-11: details come from the recipe passed in at display time, not from the stored meal', () => {
  const original = recipes.find((r) => r.id === RISOTTO);
  const edited = { ...original, ingredients: ['300 g GEWIJZIGDE rijst', ...original.ingredients.slice(1)] };
  const before = text(detailView({ meal: meal(RISOTTO), recipe: original }));
  const after = text(detailView({ meal: meal(RISOTTO), recipe: edited }));
  assert.ok(before.includes('300 g arborio- of carnarolirijst'));
  assert.ok(!before.includes('GEWIJZIGDE'));
  assert.ok(after.includes('300 g GEWIJZIGDE rijst'));
  assert.ok(!after.includes('arborio'));
});

test('E01-REQ-11: the details name the planned day and the Dutch text carries lang="nl"', () => {
  const html = detailView({ meal: { id: 'm', date: '2027-01-10', recipeId: RISOTTO }, recipe: recipes.find((r) => r.id === RISOTTO) });
  assert.match(html, /Planned for Sunday 10 Jan/);
  assert.match(html, /<h2><span lang="nl">Pompoenrisotto met pecorino<\/span><\/h2>/);
  assert.match(html, /<li><span lang="nl">300 g arborio- of carnarolirijst<\/span><\/li>/);
});

test('E01-REQ-12: all 11 recipes show their source as plain text with no link', () => {
  for (const r of recipes) {
    const html = detailView({ meal: meal(r.id), recipe: r });
    assert.ok(r.source.startsWith('http'), r.name);
    assert.ok(text(html).includes(r.source), r.name);
    assert.equal(/<a[\s>]|href=|src=/.test(html), false, r.name);
  }
});

test('E01-REQ-12: a recipe without a source shows no Source heading', () => {
  const html = detailView({ meal: meal(RISOTTO), recipe: { ...recipes[0], source: '' } });
  assert.equal(html.includes('Source'), false);
});

test('E01-REQ-13 / INV-7: after planning every recipe, storage holds only id, date and recipe id', () => {
  const store = memoryStore();
  const planner = createPlanner({ catalogue: recipes, store });
  for (const r of recipes) planner.schedule({ date: '2027-01-05', recipeId: r.id }, '2027-01-04');
  const raw = JSON.stringify(store.data);
  assert.equal(store.data.length, 11);
  for (const m of store.data) assert.deepEqual(Object.keys(m).sort(), ['date', 'id', 'recipeId']);
  for (const r of recipes) {
    assert.equal(raw.includes(r.name), false, r.name);
    for (const part of [...r.ingredients, ...r.steps, r.source]) assert.equal(raw.includes(part), false, part);
  }
});

test('E01-REQ-11 failure path: a stored recipe id that is not in the catalogue shows a clear message and a way back', () => {
  const html = detailView({ meal: meal('urn:xtra:mealplanner:fixture:removed'), recipe: null });
  assert.match(text(html), /We couldn't load this recipe\./);
  assert.match(html, /id="closedetail2"/);
  assert.equal(html.includes('<h3>'), false);
});
