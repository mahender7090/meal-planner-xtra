import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadCatalogue, toRecipe } from '../../src/catalogue.js';
import { CATALOGUE_DIR, realCatalogue, RISOTTO } from './helpers.js';

test('E01-REQ-04: the real catalogue has 11 recipes and no pending buche', () => {
  const recipes = realCatalogue();
  assert.equal(recipes.length, 11);
  assert.equal(recipes.some((r) => /buche/i.test(r.name)), false);
});

test('E01-REQ-11: the risotto record reads as name, category, yield, 13 ingredients, 3 steps and a source', () => {
  const r = realCatalogue().find((x) => x.id === RISOTTO);
  assert.equal(r.name, 'Pompoenrisotto met pecorino');
  assert.equal(r.category, 'Hoofdgerecht');
  assert.equal(r.yield, '4 personen');
  assert.equal(r.ingredients.length, 13);
  assert.equal(r.ingredients[0], '300 g arborio- of carnarolirijst');
  assert.equal(r.steps.length, 3);
  assert.equal(r.steps[0], 'Fruit sjalot en rijst, blus met wijn en voeg warme bouillon geleidelijk toe.');
  assert.equal(r.source, 'https://www.libelle-lekker.be/bekijk-recept/1991/pompoenrisotto-met-pecorino-1');
});

test('every recipe has a stable id, a name, a category and a yield', () => {
  for (const r of realCatalogue()) {
    assert.match(r.id, /^urn:xtra:mealplanner:fixture:/);
    assert.ok(r.name && r.category && r.yield, r.id);
    assert.ok(r.ingredients.length > 0 && r.steps.length > 0, r.id);
  }
});

test('toRecipe accepts plain-string steps and missing optional fields', () => {
  const r = toRecipe({ '@id': 'urn:x', name: 'N', recipeInstructions: ['a', { text: 'b' }] });
  assert.deepEqual(r.steps, ['a', 'b']);
  assert.equal(r.category, '');
  assert.deepEqual(r.ingredients, []);
});

test('loadCatalogue reads index.json then each file and sorts by name', async () => {
  const files = ['pompoenrisotto-met-pecorino.recipe.jsonld', 'camembertkroketjes.recipe.jsonld'];
  const calls = [];
  const fakeFetch = async (url) => {
    calls.push(url);
    if (url.endsWith('index.json')) return { json: async () => files };
    return { json: async () => JSON.parse(readFileSync(path.join(CATALOGUE_DIR, path.basename(url)), 'utf8')) };
  };
  const recipes = await loadCatalogue('./catalogue', fakeFetch);
  assert.deepEqual(recipes.map((r) => r.name), ['Camembertkroketjes', 'Pompoenrisotto met pecorino']);
  assert.equal(calls[0], './catalogue/index.json');
});
