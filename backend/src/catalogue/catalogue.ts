// AD-5: the only reader of the recipe files. Read-only, loaded at start, `*.recipe.jsonld` only.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface Recipe {
  id: string;
  name: string;
  category: string;
  yield: string;
  ingredients: string[];
  steps: string[];
}

export interface Catalogue {
  list(): Recipe[];
  get(id: string): Recipe | undefined;
  has(id: string): boolean;
}

export function loadCatalogue(dir: string): Catalogue {
  const recipes = readdirSync(dir)
    .filter((f) => f.endsWith(".recipe.jsonld"))
    .map((f): Recipe => {
      const r = JSON.parse(readFileSync(join(dir, f), "utf8"));
      const steps = [...(r.recipeInstructions ?? [])]
        .sort((a: { position?: number }, b: { position?: number }) => (a.position ?? 0) - (b.position ?? 0))
        .map((s: { text: string }) => s.text);
      return {
        id: r["@id"],
        name: r.name,
        category: r.recipeCategory ?? "",
        yield: r.recipeYield ?? "",
        ingredients: r.recipeIngredient ?? [],
        steps,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  const byId = new Map(recipes.map((r) => [r.id, r]));
  return { list: () => recipes, get: (id) => byId.get(id), has: (id) => byId.has(id) };
}
