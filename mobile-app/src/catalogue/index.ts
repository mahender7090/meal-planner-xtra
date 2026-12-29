// Catalogue module (AD-2): read-only, bundled, lookup by @id, list by name.
// Nothing here writes, and the pending/ record is never part of it.

import { generatedRecipes } from './catalogue.generated';
import type { Recipe } from './recipe';

export type { Recipe } from './recipe';

const byId = new Map<string, Recipe>(generatedRecipes.map((r) => [r.id, r]));

export function listRecipes(): readonly Recipe[] {
  return generatedRecipes;
}

export function getRecipe(id: string): Recipe | undefined {
  return byId.get(id);
}

export function isKnownRecipe(id: string): boolean {
  return byId.has(id);
}
