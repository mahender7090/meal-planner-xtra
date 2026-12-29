import { expect, test } from "vitest";
import { buildMocks } from "../src/app.ts";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "../src/recipes.ts";

test("the recipe catalogue has the 11 recipes and not the pending Christmas buche", async () => {
  const app = buildMocks(readRecipes(EXERCISE_RECIPES_FOLDER));
  const response = await app.inject("/recipes");
  const names = response.json<{ name: string }[]>().map((recipe) => recipe.name);
  expect(names).toHaveLength(11);
  expect(names).toContain("Pompoenrisotto met pecorino");
  expect(names.filter((name) => /b[uû]che/i.test(name))).toEqual([]);
});

test("the recipe catalogue returns one complete recipe by its @id, or status 404", async () => {
  const recipes = readRecipes(EXERCISE_RECIPES_FOLDER);
  const app = buildMocks(recipes);
  const known = await app.inject(`/recipes/${encodeURIComponent(recipes[0]!["@id"])}`);
  expect(known.json()).toEqual(recipes[0]);
  expect((await app.inject("/recipes/unknown")).statusCode).toBe(404);
});

test("the identity mock returns one simulated planner", async () => {
  const response = await buildMocks([]).inject("/identity/me");
  expect(response.json()).toEqual({ id: "planner-1", name: "Planner" });
});

test("the mocks report that they are healthy", async () => {
  expect((await buildMocks([]).inject("/health")).statusCode).toBe(200);
});
