import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { CatalogueRecipe, RecipeDetails, WeekView } from "@meal-planner/shared";
import { buildMocks } from "../../backend/mocks/src/app.ts";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "../../backend/mocks/src/recipes.ts";
import { buildBff } from "../src/app.ts";
import { startApp, type RunningApp } from "./running-app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";

let app: RunningApp;

beforeEach(async () => {
  app = await startApp();
});

afterEach(async () => {
  await app.stop();
});

/**
 * Makes the address of the details of one recipe.
 *
 * @param recipeId The @id of the recipe.
 * @returns The address in the BFF.
 */
function detailsOf(recipeId: string): string {
  return `/api/recipes/${encodeURIComponent(recipeId)}`;
}

test("a planned meal leads to the details of its recipe", async () => {
  const url = `/api/weeks/2027-W01/meals/${randomUUID()}`;
  await app.bff.inject({ method: "PUT", url, payload: { date: "2027-01-05", slot: "dinner", recipeId: RISOTTO } });
  const view = (await app.bff.inject("/api/weeks/2027-W01")).json<WeekView>();
  const meal = view.days[1]!.slots[2]!.meals[0]!;

  const details = (await app.bff.inject(detailsOf(meal.recipeId))).json<RecipeDetails>();
  expect(details).toMatchObject({
    id: RISOTTO,
    name: "Pompoenrisotto met pecorino",
    category: "Hoofdgerecht",
    yield: "4 personen",
  });
  expect(details.ingredients).toHaveLength(13);
  expect(details.steps).toHaveLength(3);
});

test("the details of all 11 recipes have the same texts as the catalogue", async () => {
  const recipes = readRecipes(EXERCISE_RECIPES_FOLDER) as CatalogueRecipe[];
  expect(recipes).toHaveLength(11);
  for (const recipe of recipes) {
    expect((await app.bff.inject(detailsOf(recipe["@id"]))).json()).toEqual({
      id: recipe["@id"],
      name: recipe.name,
      category: recipe.recipeCategory,
      yield: recipe.recipeYield,
      ingredients: recipe.recipeIngredient,
      steps: recipe.recipeInstructions.map((step) => step.text),
      source: recipe.isBasedOn,
    });
  }
});

test("the details follow a change in the catalogue, and the steps are in the order of their position", async () => {
  const recipe = readRecipes(EXERCISE_RECIPES_FOLDER).find((entry) => entry["@id"] === RISOTTO) as CatalogueRecipe;
  const catalogue = buildMocks([recipe]);
  const url = await catalogue.listen({ host: "127.0.0.1", port: 0 });
  const bff = buildBff({ identityUrl: url, recipesUrl: url, planningUrl: url, timeoutMs: 500 });
  const before = (await bff.inject(detailsOf(RISOTTO))).json<RecipeDetails>();

  recipe.recipeYield = "6 personen";
  recipe.recipeInstructions.reverse();
  const after = (await bff.inject(detailsOf(RISOTTO))).json<RecipeDetails>();
  await catalogue.close();

  expect(after).toEqual({ ...before, yield: "6 personen" });
});

test.each([
  "urn:xtra:mealplanner:fixture:libelle-lekker-99999",
  "urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein",
  "../identity/me",
])("the recipe %s gives status 404 with a clear message", async (recipeId: string) => {
  const response = await app.bff.inject(detailsOf(recipeId));
  expect(response.statusCode).toBe(404);
  expect(response.json()).toEqual({ message: "This recipe is not in the catalogue." });
});

test.each(["/api/recipes", detailsOf(RISOTTO)])(
  "the call %s says that only the recipes are not available when the catalogue is down",
  async (url: string) => {
    await app.catalogue.close();
    const response = await app.bff.inject(url);
    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ message: "The recipes are not available now. Try again later." });
  },
);
