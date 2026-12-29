import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { toRecipe } from '../../src/catalogue.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CATALOGUE_DIR = path.resolve(here, '../../../initiative-store/exercise/data/recipes');

/** The real catalogue files, parsed by the app's own reader. */
export function realCatalogue() {
  return readdirSync(CATALOGUE_DIR)
    .filter((f) => f.endsWith('.recipe.jsonld'))
    .sort()
    .map((f) => toRecipe(JSON.parse(readFileSync(path.join(CATALOGUE_DIR, f), 'utf8'))));
}

export const RISOTTO = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';

/** In-memory store that can be told to fail. */
export function memoryStore(initial = []) {
  const store = {
    data: structuredClone(initial),
    failNext: false,
    saves: 0,
    load: () => structuredClone(store.data),
    save(meals) {
      if (store.failNext) throw new Error('disk full');
      store.saves += 1;
      store.data = structuredClone(meals);
    },
  };
  return store;
}
