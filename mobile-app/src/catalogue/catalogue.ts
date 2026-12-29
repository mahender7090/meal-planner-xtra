// Read-only catalogue module (AD-2). Only this module imports the generated data.
import data from "./generated/recipes.json";

export type Recipe = {
  id: string;
  name: string;
  category: string;
  yield: string;
  ingredients: string[];
  steps: string[];
  source?: string;
};

const recipes: readonly Recipe[] = data as Recipe[];

export function listRecipes(): readonly Recipe[] {
  return recipes;
}

export function getRecipe(id: string): Recipe | undefined {
  return recipes.find((r) => r.id === id);
}

export function hasRecipe(id: string): boolean {
  return getRecipe(id) !== undefined;
}
