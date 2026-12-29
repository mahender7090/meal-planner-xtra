import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { MealSlot, PlannedMeal } from "@meal-planner/shared";
import { startApp, type RunningApp } from "./running-app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const STOOFPOT = "urn:xtra:mealplanner:fixture:libelle-lekker-79605";

/** The part of an answer that the tests look at. */
interface Answer {
  status: number;
  body: PlannedMeal & { message: string };
}

let app: RunningApp;
let tuesday: PlannedMeal;
let wednesday: PlannedMeal;
let thursday: PlannedMeal;

beforeEach(async () => {
  app = await startApp();
  tuesday = plan("2027-01-05", RISOTTO);
  wednesday = plan("2027-01-06", STOOFPOT);
  thursday = plan("2027-01-07", RISOTTO);
});

afterEach(async () => {
  await app.stop();
});

/**
 * Puts a meal in the plan of the demo week.
 *
 * @param date The date of the meal.
 * @param recipeId The @id of the recipe.
 * @param slot The meal slot. The default is dinner.
 * @param plannerId The planner. The default is the simulated planner of the exercise.
 * @returns The saved meal.
 */
function plan(date: string, recipeId: string, slot: MealSlot = "dinner", plannerId = "planner-1"): PlannedMeal {
  return app.store.saveMeal({ id: randomUUID(), plannerId, week: "2027-W01", date, slot, recipeId, state: "chosen" });
}

/**
 * Moves or removes a meal in the same way as the user app.
 *
 * @param method PATCH to move the meal, or DELETE to remove it.
 * @param mealId The id of the meal.
 * @param content The new place of the meal. It is only used to move a meal.
 * @param week The open week. The default is the demo week.
 * @returns The status and the content of the answer.
 */
async function change(
  method: "PATCH" | "DELETE",
  mealId: string,
  content?: object,
  week = "2027-W01",
): Promise<Answer> {
  const url = `/api/weeks/${week}/meals/${mealId}`;
  const response = await app.bff.inject(content ? { method, url, payload: content } : { method, url });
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

test("a meal moves to another day, keeps its id and slot, and leaves the other meals as they are", async () => {
  const answer = await change("PATCH", wednesday.id, { date: "2027-01-08" });
  const moved = { ...wednesday, date: "2027-01-08" };
  expect(answer).toEqual({ status: 200, body: moved });
  expect(savedMeals()).toEqual([tuesday, moved, thursday]);
});

test.each([
  ["only the slot", { slot: "lunch" }],
  ["the day and the slot", { date: "2027-01-10", slot: "breakfast" }],
  ["a day at the start of the week", { date: "2027-01-04" }],
])("a move can change %s", async (_part: string, place: object) => {
  expect((await change("PATCH", wednesday.id, place)).status).toBe(200);
  expect(savedMeals()).toEqual([tuesday, { ...wednesday, ...place }, thursday]);
});

test("a meal can move next to another recipe, or to another slot on a day with the same recipe", async () => {
  expect((await change("PATCH", wednesday.id, { date: tuesday.date })).status).toBe(200);
  expect((await change("PATCH", thursday.id, { date: tuesday.date, slot: "lunch" })).status).toBe(200);
  expect(savedMeals()).toEqual([
    tuesday,
    { ...wednesday, date: tuesday.date },
    { ...thursday, date: tuesday.date, slot: "lunch" },
  ]);
});

test("a proposed meal stays proposed when it moves", async () => {
  const proposed = app.store.saveMeal({
    ...wednesday,
    id: randomUUID(),
    plannerId: "planner-1",
    week: "2027-W01",
    slot: "lunch",
    state: "proposed",
  });
  const moved = { ...proposed, date: "2027-01-08" };
  expect((await change("PATCH", proposed.id, { date: "2027-01-08" })).body).toEqual(moved);
  expect(savedMeals()).toEqual([tuesday, wednesday, thursday, moved]);
});

test("the same move twice gives the same answer", async () => {
  const first = await change("PATCH", wednesday.id, { date: "2027-01-08" });
  const second = await change("PATCH", wednesday.id, { date: "2027-01-08" });
  expect(second).toEqual(first);
  expect(savedMeals()).toHaveLength(3);
});

test("a move cannot change the recipe, the state or the planner", async () => {
  await change("PATCH", wednesday.id, { slot: "lunch", recipeId: RISOTTO, state: "proposed", plannerId: "planner-2" });
  expect(savedMeals()).toEqual([tuesday, { ...wednesday, slot: "lunch" }, thursday]);
});

test.each([
  ["a date after the week", { date: "2027-01-11" }, /2027-01-11.*2027-W01/],
  ["a date before the week", { date: "2027-01-03" }, /2027-01-03.*2027-W01/],
  ["a date without zeros", { date: "2027-1-8" }, /2027-1-8/],
  ["an empty date", { date: null, slot: "lunch" }, /Choose a date/],
  ["an unknown slot", { date: "2027-01-08", slot: "brunch" }, /breakfast, lunch or dinner/],
  ["no new place", {}, /new date or a new meal slot/],
])("a move with %s is refused and the plan stays the same", async (_case: string, content: object, reason: RegExp) => {
  const answer = await change("PATCH", wednesday.id, content);
  expect(answer.status).toBe(400);
  expect(answer.body.message).toMatch(reason);
  expect(answer.body.message).toMatch(/not moved/);
  expect(savedMeals()).toEqual([tuesday, wednesday, thursday]);
});

test("a move to a slot that already has the same recipe is refused and both meals stay", async () => {
  const answer = await change("PATCH", thursday.id, { date: tuesday.date });
  expect(answer.status).toBe(409);
  expect(answer.body.message).toMatch(/already planned for dinner on 2027-01-05.*not moved/);
  expect(savedMeals()).toEqual([tuesday, wednesday, thursday]);
});

test("only the removed meal goes away, and its recipe can be planned again", async () => {
  expect((await change("DELETE", thursday.id)).status).toBe(200);
  expect(savedMeals()).toEqual([tuesday, wednesday]);
  const again = plan(thursday.date, RISOTTO);
  expect(savedMeals()).toEqual([tuesday, wednesday, again]);
});

test("a second remove of the same meal gives no error", async () => {
  await change("DELETE", thursday.id);
  expect((await change("DELETE", thursday.id)).status).toBe(200);
  expect(savedMeals()).toEqual([tuesday, wednesday]);
});

test("a meal of another week or another planner cannot be moved or removed", async () => {
  const other = plan("2027-01-05", STOOFPOT, "dinner", "planner-2");
  const wrongAddresses: [string, string][] = [
    [other.id, "2027-W01"],
    [wednesday.id, "2027-W02"],
    [randomUUID(), "2027-W01"],
  ];
  for (const [mealId, week] of wrongAddresses) {
    const move = await change("PATCH", mealId, { slot: "lunch" }, week);
    expect(move.status).toBe(404);
    expect(move.body.message).toBe(`This meal is not in the plan of week ${week}.`);
    expect((await change("DELETE", mealId, undefined, week)).status).toBe(200);
  }
  expect(savedMeals()).toEqual([tuesday, wednesday, thursday]);
  expect(app.store.mealsOfWeek("planner-2", "2027-W01")).toEqual([other]);
});

test("a week that does not exist is refused", async () => {
  expect((await change("PATCH", wednesday.id, { slot: "lunch" }, "2027-W53")).status).toBe(400);
  expect((await change("DELETE", wednesday.id, undefined, "2027-W53")).status).toBe(400);
});

test("the user is told that the change is not saved when the database is locked", async () => {
  const other = new DatabaseSync(app.databaseFile);
  other.exec("BEGIN IMMEDIATE");
  const answers = [await change("PATCH", wednesday.id, { slot: "lunch" }), await change("DELETE", wednesday.id)];
  other.exec("ROLLBACK");
  other.close();
  for (const answer of answers) {
    expect(answer.status).toBe(500);
    expect(answer.body.message).toBe("The change is not saved because of a technical problem. Try again.");
  }
  expect(savedMeals()).toEqual([tuesday, wednesday, thursday]);
});

test("the user is told to try again when the planning service does not answer", async () => {
  await app.planning.close();
  for (const answer of [await change("PATCH", wednesday.id, { slot: "lunch" }), await change("DELETE", wednesday.id)]) {
    expect(answer.status).toBe(503);
    expect(answer.body.message).toMatch(/not certain that the change is saved. Try again/);
  }
});

test("a meal can be moved and removed when the catalogue is down", async () => {
  await app.catalogue.close();
  expect((await change("PATCH", wednesday.id, { slot: "lunch" })).status).toBe(200);
  expect((await change("DELETE", thursday.id)).status).toBe(200);
  expect(savedMeals()).toEqual([tuesday, { ...wednesday, slot: "lunch" }]);
});
