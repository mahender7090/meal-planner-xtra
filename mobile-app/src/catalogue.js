// Reads the read-only recipe catalogue (Schema.org Recipe, JSON-LD). Nothing is copied into the plan.

/** Turns one JSON-LD recipe into the fields the planner shows. */
export function toRecipe(json) {
  const steps = (json.recipeInstructions ?? []).map((s) => (typeof s === 'string' ? s : s.text));
  return {
    id: json['@id'],
    name: json.name,
    category: json.recipeCategory ?? '',
    yield: json.recipeYield ?? '',
    ingredients: json.recipeIngredient ?? [],
    steps,
    source: json.isBasedOn ?? '',
  };
}

/** Loads every recipe listed in `${base}/index.json`, sorted by name. */
export async function loadCatalogue(base = './catalogue', fetchFn = globalThis.fetch) {
  const index = await (await fetchFn(`${base}/index.json`)).json();
  const recipes = await Promise.all(
    index.map(async (file) => toRecipe(await (await fetchFn(`${base}/${file}`)).json())),
  );
  return recipes.sort((a, b) => a.name.localeCompare(b.name, 'nl'));
}
