import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { PlannedMeal, WeekView } from "@meal-planner/shared";
import { startApp, type RunningApp } from "./running-app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const STOOFPOT = "urn:xtra:mealplanner:fixture:libelle-lekker-79605";
const MARMERCAKE = "urn:xtra:mealplanner:fixture:libelle-lekker-14473";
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
 * Adds a meal to Tuesday in the same way as the user app. It is a proposal for dinner, unless the content says otherwise.
 *
 * @param content The recipe, and the fields that are different.
 * @param mealId The id of the meal. The default is a new id.
 * @returns The status and the content of the answer.
 */
async function propose(content: object, mealId: string = randomUUID()): Promise<Answer> {
  const response = await app.bff.inject({
    method: "PUT",
    url: `/api/weeks/2027-W01/meals/${mealId}`,
    payload: { date: TUESDAY, slot: "dinner", state: "proposed", ...content },
  });
  return { status: response.statusCode, body: response.json() };
}

/**
 * Chooses a meal in the same way as the user app.
 *
 * @param mealId The id of the meal.
 * @param week The open week. The default is the demo week.
 * @returns The status and the content of the answer.
 */
async function choose(mealId: string, week = "2027-W01"): Promise<Answer> {
  const response = await app.bff.inject({ method: "POST", url: `/api/weeks/${week}/meals/${mealId}/choose` });
  return { status: response.statusCode, body: response.json() };
}

/**
 * Reads the saved plan of the demo week.
 *
 * @returns The meals in the order in which they were added.
 */
function savedMeals(): PlannedMeal[] {
  return app.store.mealsOfWeek("planner-1", "2027-W01");
}

test("the week view shows proposals in two slots of one day apart from a chosen lunch", async () => {
  expect((await propose({ recipeId: RISOTTO, slot: "lunch", state: "chosen" })).status).toBe(200);
  for (const recipeId of [RISOTTO, STOOFPOT, MARMERCAKE]) {
    const answer = await propose({ recipeId });
    expect(answer.status).toBe(200);
    expect(answer.body.state).toBe("proposed");
  }
  expect((await propose({ recipeId: STOOFPOT, slot: "breakfast" })).status).toBe(200);
  const view = (await app.bff.inject("/api/weeks/2027-W01")).json<WeekView>();
  const shown = view.days[1]!.slots.map(({ slot, meals }) => [slot, meals.map((meal) => [meal.recipeId, meal.state])]);
  expect(shown).toEqual([
    ["breakfast", [[STOOFPOT, "proposed"]]],
    ["lunch", [[RISOTTO, "chosen"]]],
    [
      "dinner",
      [
        [RISOTTO, "proposed"],
        [STOOFPOT, "proposed"],
        [MARMERCAKE, "proposed"],
      ],
    ],
  ]);
});

test.each([["suggested"], ["maybe"], [""], [null]])("a new meal with the state %j is refused", async (state: unknown) => {
  const answer = await propose({ recipeId: RISOTTO, state });
  expect(answer.status).toBe(400);
  expect(answer.body.message).toBe("Add the meal as proposed or as chosen. The meal is not saved.");
  expect(savedMeals()).toEqual([]);
});

test.each([
  ["an unknown recipe", { recipeId: "urn:xtra:mealplanner:fixture:libelle-lekker-99999" }, /catalogue/],
  ["a date outside the week", { recipeId: RISOTTO, date: "2027-01-11" }, /2027-W01/],
  ["no slot", { recipeId: RISOTTO, slot: undefined }, /breakfast, lunch or dinner/],
])("a proposal with %s is refused", async (_case: string, content: object, reason: RegExp) => {
  const answer = await propose(content);
  expect(answer.status).toBe(400);
  expect(answer.body.message).toMatch(reason);
  expect(savedMeals()).toEqual([]);
});

test.each([
  ["proposed", "chosen"],
  ["chosen", "proposed"],
  ["proposed", "proposed"],
])("a recipe that is %s in a slot cannot be added there as %s", async (first: string, second: string) => {
  const saved = (await propose({ recipeId: RISOTTO, state: first })).body;
  const answer = await propose({ recipeId: RISOTTO, state: second });
  expect(answer.status).toBe(409);
  expect(answer.body.message).toMatch(/already planned/);
  expect(savedMeals()).toEqual([saved]);
});

test("choosing one proposal leaves the other proposals open", async () => {
  const risotto = (await propose({ recipeId: RISOTTO })).body;
  const stoofpot = (await propose({ recipeId: STOOFPOT })).body;
  const cake = (await propose({ recipeId: MARMERCAKE })).body;
  const chosen = { ...stoofpot, state: "chosen" };
  expect(await choose(stoofpot.id)).toEqual({ status: 200, body: chosen });
  expect(savedMeals()).toEqual([risotto, chosen, cake]);
});

test("the planner can add more meals to a day after the choice", async () => {
  const risotto = (await propose({ recipeId: RISOTTO })).body;
  const stoofpot = (await propose({ recipeId: STOOFPOT })).body;
  const chosen = (await choose(risotto.id)).body;
  const dessert = await propose({ recipeId: MARMERCAKE, state: "chosen" });
  const lunch = await propose({ recipeId: STOOFPOT, slot: "lunch", state: "chosen" });
  expect([dessert.status, lunch.status]).toEqual([200, 200]);
  expect(savedMeals()).toEqual([chosen, stoofpot, dessert.body, lunch.body]);
  expect(await choose(stoofpot.id)).toEqual({ status: 200, body: { ...stoofpot, state: "chosen" } });
  expect(savedMeals().map((meal) => meal.state)).toEqual(["chosen", "chosen", "chosen", "chosen"]);
});

test("a second choice of the same meal changes nothing", async () => {
  const { id } = (await propose({ recipeId: RISOTTO })).body;
  const first = await choose(id);
  expect(await choose(id)).toEqual(first);
  expect(savedMeals()).toEqual([first.body]);
});

test("a late repeat of a proposal does not undo the choice", async () => {
  const { id } = (await propose({ recipeId: RISOTTO })).body;
  await choose(id);
  const repeat = await propose({ recipeId: RISOTTO }, id);
  expect(repeat.status).toBe(200);
  expect(repeat.body.state).toBe("chosen");
  expect(savedMeals().map((meal) => meal.state)).toEqual(["chosen"]);
});

test("a meal of another week or another planner cannot be chosen", async () => {
  const mine = (await propose({ recipeId: RISOTTO })).body;
  const other = app.store.saveMeal({ ...mine, id: randomUUID(), plannerId: "planner-2", week: "2027-W01" });
  for (const [mealId, week] of [
    [other.id, "2027-W01"],
    [mine.id, "2027-W02"],
    [randomUUID(), "2027-W01"],
  ] as const) {
    const answer = await choose(mealId, week);
    expect(answer.status).toBe(404);
    expect(answer.body.message).toBe(`This meal is not in the plan of week ${week}.`);
  }
  expect((await choose(mine.id, "2027-W53")).status).toBe(400);
  expect(savedMeals()).toEqual([mine]);
  expect(app.store.mealsOfWeek("planner-2", "2027-W01")).toEqual([other]);
});

test("a meal can be chosen when the catalogue is down", async () => {
  const { id } = (await propose({ recipeId: RISOTTO })).body;
  await app.catalogue.close();
  expect((await choose(id)).body.state).toBe("chosen");
});

test("the user is told that the choice is not saved when the database is locked", async () => {
  const proposal = (await propose({ recipeId: RISOTTO })).body;
  const other = new DatabaseSync(app.databaseFile);
  other.exec("BEGIN IMMEDIATE");
  const answer = await choose(proposal.id);
  other.exec("ROLLBACK");
  other.close();
  expect(answer.status).toBe(500);
  expect(answer.body.message).toBe("The change is not saved because of a technical problem. Try again.");
  expect(savedMeals()).toEqual([proposal]);
});

test("the user is told to try again when the planning service does not answer", async () => {
  const { id } = (await propose({ recipeId: RISOTTO })).body;
  await app.planning.close();
  const answer = await choose(id);
  expect(answer.status).toBe(503);
  expect(answer.body.message).toMatch(/not certain that the change is saved. Try again/);
});
