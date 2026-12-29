import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface Recipe {
  id: string;
  name: string;
  category: string | null;
  yield: string | null;
  ingredients: string[];
  steps: string[];
  source: string | null;
}

export type Catalogue = Map<string, Recipe>;

/** Reads every *.recipe.jsonld directly in `dir` (never `pending/`). Read-only (INV-2). */
export function loadCatalogue(dir: string): Catalogue {
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".recipe.jsonld"));
  } catch {
    throw new Error(`Recipe catalogue folder not found: ${dir}`);
  }
  const catalogue: Catalogue = new Map();
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(dir, file), "utf8"));
    if (typeof raw["@id"] !== "string" || typeof raw.name !== "string") continue;
    const steps = [...(raw.recipeInstructions ?? [])]
      .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))
      .map((s: any) => String(s.text));
    catalogue.set(raw["@id"], {
      id: raw["@id"],
      name: raw.name,
      category: raw.recipeCategory ?? null,
      yield: raw.recipeYield ?? null,
      ingredients: (raw.recipeIngredient ?? []).map(String),
      steps,
      source: raw.isBasedOn ?? null,
    });
  }
  if (catalogue.size === 0) throw new Error(`No valid recipes found in ${dir}`);
  return catalogue;
}
