import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** A recipe as it is in the catalogue file. The mock only needs to know these two fields. */
export interface CatalogueRecipe {
  "@id": string;
  name: string;
  [field: string]: unknown;
}

/** The folder with the 11 recipes of the exercise. The folder for pending recipes is not part of the catalogue. */
export const EXERCISE_RECIPES_FOLDER = fileURLToPath(
  new URL("../../../initiative-store/exercise/data/recipes/", import.meta.url),
);

/**
 * Reads all recipes in a folder. The files are only read, never changed.
 *
 * @param folder The folder with the recipe files.
 * @returns The recipes, in the order of their file names.
 */
export function readRecipes(folder: string): CatalogueRecipe[] {
  return readdirSync(folder)
    .filter((file) => file.endsWith(".recipe.jsonld"))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(folder, file), "utf8")) as CatalogueRecipe);
}
