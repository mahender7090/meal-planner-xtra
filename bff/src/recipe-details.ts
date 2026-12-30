import type { CatalogueRecipe, RecipeDetails } from "@meal-planner/shared";

/**
 * Selects the parts of a catalogue recipe that the user app shows. The texts stay exactly as they are.
 *
 * @param recipe The complete recipe from the catalogue.
 * @returns The details, with the preparation steps in the order of their position.
 */
export function toRecipeDetails(recipe: CatalogueRecipe): RecipeDetails {
  return {
    id: recipe["@id"],
    name: recipe.name,
    category: recipe.recipeCategory,
    yield: recipe.recipeYield,
    ingredients: recipe.recipeIngredient,
    steps: [...recipe.recipeInstructions].sort((a, b) => a.position - b.position).map((step) => step.text),
    source: recipe.isBasedOn,
  };
}
