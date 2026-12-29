import type { Recipe, RecipeCatalogue, RecipeSummary } from "../domain/types";
import { rawRecipes } from "./data";

// AD-7 / AD-8: bundled, read-only catalogue. Recipe text is kept exactly as the files hold it (Dutch).

interface RawStep {
  position?: number;
  text?: string;
}

interface RawRecipe {
  "@id": string;
  name: string;
  recipeCategory: string;
  recipeYield: string;
  recipeIngredient: string[];
  recipeInstructions: Array<RawStep | string>;
  isBasedOn?: string;
}

function parseRecipe(raw: unknown): Recipe {
  const r = raw as RawRecipe;
  const steps = [...r.recipeInstructions]
    .map((step, index) =>
      typeof step === "string"
        ? { position: index + 1, text: step }
        : { position: step.position ?? index + 1, text: step.text ?? "" },
    )
    .sort((a, b) => a.position - b.position)
    .map((step) => step.text);
  return {
    id: r["@id"],
    name: r.name,
    category: r.recipeCategory,
    yield: r.recipeYield,
    ingredients: [...r.recipeIngredient],
    steps,
    basedOn: r.isBasedOn,
  };
}

export function createCatalogue(source: unknown[] = rawRecipes): RecipeCatalogue {
  const recipes = source.map(parseRecipe);
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const summaries: RecipeSummary[] = recipes
    .map(({ id, name, category }) => ({ id, name, category }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  return {
    list: () => summaries.map((summary) => ({ ...summary })),
    get: (id) => byId.get(id),
  };
}
