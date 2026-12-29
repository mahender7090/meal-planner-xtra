import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { PlannedMeal, RecipeSummary, WeekView } from "@meal-planner/shared";
import { startApp, type RunningApp } from "./running-app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const STOOFPOT = "urn:xtra:mealplanner:fixture:libelle-lekker-79605";
const TUESDAY = "2027-01-05";

/** The part of an answer that the tests look at. */
interface Answer {
  status: number;
  body: PlannedMeal & { message: string };
}

let app: RunningApp;

beforeEach(async () => {
  app = await startApp();
});

afterEach(async () => {
  await app.stop();
});

/**
 * Adds a meal in the same way as the user app. The slot is dinner, unless the content has another slot.
 *
 * @param content The content of the request.
 * @param mealId The id of the meal. The default is a new id.
 * @param week The open week. The default is the demo week.
 * @returns The status and the content of the answer.
 */
async function addMeal(content: object, mealId: string = randomUUID(), week = "2027-W01"): Promise<Answer> {
  const response = await app.bff.inject({
    method: "PUT",
    url: `/api/weeks/${week}/meals/${mealId}`,
    payload: { slot: "dinner", ...content },
  });
  return { status: response.statusCode, body: response.json() };
}

/**
 * Reads the meals that the week view shows.
 *
 * @param week The week to read. The default is the demo week.
 * @returns For each meal its date, slot and recipe name, for example "2027-01-05 dinner Rudolfjes".
 */
async function mealsInWeek(week = "2027-W01"): Promise<string[]> {
  const view = (await app.bff.inject(`/api/weeks/${week}`)).json<WeekView>();
  return view.days.flatMap((day) =>
    day.slots.flatMap(({ slot, meals }) => meals.map((meal) => `${day.date} ${slot} ${meal.recipeName}`)),
  );
}

test("the recipe list has the 11 recipes with their name and category", async () => {
  const recipes = (await app.bff.inject("/api/recipes")).json<RecipeSummary[]>();
  expect(recipes).toHaveLength(11);
  expect(recipes).toContainEqual({ id: RISOTTO, name: "Pompoenrisotto met pecorino", category: "Hoofdgerecht" });
  expect(recipes.filter((recipe) => /b[uû]che/i.test(recipe.name))).toEqual([]);
});

test("the recipe list gives status 503 when the catalogue is down", async () => {
  await app.catalogue.close();
  const response = await app.bff.inject("/api/recipes");
  expect(response.statusCode).toBe(503);
  expect(response.json<{ message: string }>().message).toMatch(/not available/);
});

test("an added meal is chosen and shows on its date and in its slot in the week view", async () => {
  const mealId = randomUUID();
  const answer = await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId);
  expect(answer).toEqual({ status: 200, body: { id: mealId, date: TUESDAY, slot: "dinner", recipeId: RISOTTO, state: "chosen" } });
  expect(await mealsInWeek()).toEqual(["2027-01-05 dinner Pompoenrisotto met pecorino"]);
});

test.each([
  ["2027-01-04", "2027-W01", "the first day of the week"],
  ["2027-01-10", "2027-W01", "the last day of the week"],
  ["2027-01-01", "2026-W53", "New Year's Day in the last week of 2026"],
])("a meal on %s is saved in week %s: %s", async (date: string, week: string) => {
  expect((await addMeal({ date, recipeId: STOOFPOT }, randomUUID(), week)).status).toBe(200);
  expect(await mealsInWeek(week)).toEqual([`${date} dinner Hindestoofpot met vijgen en chocolade`]);
});

test("a second save of the same meal keeps one meal", async () => {
  const mealId = randomUUID();
  const first = await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId);
  const second = await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId);
  expect(second).toEqual(first);
  expect(await mealsInWeek()).toHaveLength(1);
});

test("two saves of the same meal at the same moment keep one meal", async () => {
  const mealId = randomUUID();
  const answers = await Promise.all([1, 2, 3].map(() => addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId)));
  expect(answers.map((answer) => answer.status)).toEqual([200, 200, 200]);
  expect(await mealsInWeek()).toHaveLength(1);
});

test("a second save succeeds when the catalogue is down, because the meal is already saved", async () => {
  const mealId = randomUUID();
  await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId);
  await app.catalogue.close();
  expect((await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId)).status).toBe(200);
});

test("the same recipe in two slots of one day gives two separate meals", async () => {
  const breakfast = await addMeal({ date: TUESDAY, slot: "breakfast", recipeId: RISOTTO });
  const lunch = await addMeal({ date: TUESDAY, slot: "lunch", recipeId: RISOTTO });
  expect(lunch.body.id).not.toBe(breakfast.body.id);
  expect(await mealsInWeek()).toEqual([
    "2027-01-05 breakfast Pompoenrisotto met pecorino",
    "2027-01-05 lunch Pompoenrisotto met pecorino",
  ]);
});

test("the same recipe on Tuesday and Thursday gives two separate meals", async () => {
  const tuesday = await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  const thursday = await addMeal({ date: "2027-01-07", recipeId: RISOTTO });
  expect(thursday.body.id).not.toBe(tuesday.body.id);
  expect(await mealsInWeek()).toEqual([
    "2027-01-05 dinner Pompoenrisotto met pecorino",
    "2027-01-07 dinner Pompoenrisotto met pecorino",
  ]);
});

test("the same recipe twice in one slot is refused and one meal stays", async () => {
  await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  const answer = await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  expect(answer.status).toBe(409);
  expect(answer.body.message).toMatch(/already planned for dinner on 2027-01-05.*not saved/);
  expect(await mealsInWeek()).toEqual(["2027-01-05 dinner Pompoenrisotto met pecorino"]);
});

test("the same recipe added twice to one slot at the same moment gives one meal", async () => {
  const answers = await Promise.all([1, 2].map(() => addMeal({ date: TUESDAY, recipeId: RISOTTO })));
  expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409]);
  expect(await mealsInWeek()).toHaveLength(1);
});

test("one dinner can hold a starter, a main and a dessert", async () => {
  const camembert = "urn:xtra:mealplanner:fixture:libelle-lekker-90338";
  const cake = "urn:xtra:mealplanner:fixture:libelle-lekker-14473";
  for (const recipeId of [camembert, RISOTTO, cake]) {
    expect((await addMeal({ date: TUESDAY, recipeId })).status).toBe(200);
  }
  expect(await mealsInWeek()).toEqual([
    "2027-01-05 dinner Camembertkroketjes",
    "2027-01-05 dinner Pompoenrisotto met pecorino",
    "2027-01-05 dinner Marmercake met chocoladeglazuur",
  ]);
});

test.each([
  ["another date", { date: "2027-01-06", recipeId: RISOTTO }],
  ["another slot", { date: TUESDAY, slot: "lunch", recipeId: RISOTTO }],
  ["another recipe", { date: TUESDAY, recipeId: STOOFPOT }],
])("a meal id that is in use is refused for %s", async (_reason: string, content: object) => {
  const mealId = randomUUID();
  await addMeal({ date: TUESDAY, recipeId: RISOTTO }, mealId);
  const answer = await addMeal(content, mealId);
  expect(answer.status).toBe(409);
  expect(answer.body.message).toMatch(/not saved/);
  expect(await mealsInWeek()).toEqual(["2027-01-05 dinner Pompoenrisotto met pecorino"]);
});

test("the client cannot set the planner or the state", async () => {
  const answer = await addMeal({ date: TUESDAY, recipeId: RISOTTO, plannerId: "planner-2", state: "proposed" });
  expect(answer.body.state).toBe("chosen");
  expect(app.store.mealsOfWeek("planner-1", "2027-W01")).toHaveLength(1);
  expect(app.store.mealsOfWeek("planner-2", "2027-W01")).toEqual([]);
});

test.each([
  ["an unknown recipe", { date: TUESDAY, recipeId: "urn:xtra:mealplanner:fixture:libelle-lekker-99999" }, /catalogue/],
  [
    "the pending Christmas buche",
    { date: TUESDAY, recipeId: "urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein" },
    /catalogue/,
  ],
  ["the day before the week", { date: "2027-01-03", recipeId: STOOFPOT }, /2027-01-03.*2027-W01/],
  ["the day after the week", { date: "2027-01-11", recipeId: STOOFPOT }, /2027-01-11.*2027-W01/],
  ["a date without zeros", { date: "2027-1-5", recipeId: STOOFPOT }, /2027-1-5/],
  ["a date that does not exist", { date: "2027-02-30", recipeId: STOOFPOT }, /2027-02-30/],
  ["a date with a time", { date: "2027-01-05T00:00:00Z", recipeId: STOOFPOT }, /2027-01-05T/],
  ["a date in a list", { date: [TUESDAY], recipeId: STOOFPOT }, /Choose a date/],
  ["no date", { recipeId: STOOFPOT }, /Choose a date/],
  ["no recipe", { date: TUESDAY }, /Choose a recipe/],
  ["no slot", { date: TUESDAY, slot: undefined, recipeId: STOOFPOT }, /breakfast, lunch or dinner/],
  ["an unknown slot", { date: TUESDAY, slot: "brunch", recipeId: STOOFPOT }, /breakfast, lunch or dinner/],
  ["a slot in capitals", { date: TUESDAY, slot: "Dinner", recipeId: STOOFPOT }, /breakfast, lunch or dinner/],
  ["a slot in a list", { date: TUESDAY, slot: ["dinner"], recipeId: STOOFPOT }, /breakfast, lunch or dinner/],
  ["no content", {}, /Choose a recipe/],
])("%s is refused with a clear message and the plan stays the same", async (_case: string, content: object, reason: RegExp) => {
  await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  const answer = await addMeal(content);
  expect(answer.status).toBe(400);
  expect(answer.body.message).toMatch(reason);
  expect(answer.body.message).toMatch(/not saved/);
  expect(await mealsInWeek()).toEqual(["2027-01-05 dinner Pompoenrisotto met pecorino"]);
});

test("a week or a meal id with a wrong form is refused", async () => {
  const content = { date: TUESDAY, recipeId: RISOTTO };
  expect((await addMeal(content, randomUUID(), "2027-W53")).status).toBe(400);
  expect((await addMeal(content, "meal-1")).status).toBe(400);
  expect((await addMeal(content, randomUUID().toUpperCase())).status).toBe(400);
  expect(await mealsInWeek()).toEqual([]);
});

test("nothing is saved when the catalogue is down", async () => {
  await app.catalogue.close();
  const answer = await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  expect(answer.status).toBe(503);
  expect(answer.body.message).toMatch(/not saved/);
  expect(app.store.mealsOfWeek("planner-1", "2027-W01")).toEqual([]);
});

test("the user is told that the meal is not saved when the database is locked, and can try again", async () => {
  await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  const mealId = randomUUID();
  const other = new DatabaseSync(app.databaseFile);
  other.exec("BEGIN IMMEDIATE");
  const answer = await addMeal({ date: "2027-01-06", recipeId: STOOFPOT }, mealId);
  expect(answer.status).toBe(500);
  expect(answer.body.message).toMatch(/not saved/);
  expect(await mealsInWeek()).toEqual(["2027-01-05 dinner Pompoenrisotto met pecorino"]);

  other.exec("ROLLBACK");
  other.close();
  expect((await addMeal({ date: "2027-01-06", recipeId: STOOFPOT }, mealId)).status).toBe(200);
  expect(await mealsInWeek()).toHaveLength(2);
});

test("the user is told to try again when the planning service does not answer", async () => {
  await app.planning.close();
  const answer = await addMeal({ date: TUESDAY, recipeId: RISOTTO });
  expect(answer.status).toBe(503);
  expect(answer.body.message).toMatch(/not certain.*Try again/);
});
