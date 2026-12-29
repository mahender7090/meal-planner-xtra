import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, expect, test } from "vitest";
import { buildPlanning } from "../src/app.ts";
import { PlanStore, type NewMeal } from "../src/store.ts";

const RISOTTO: NewMeal = {
  id: "11111111-1111-4111-8111-111111111111",
  plannerId: "planner-1",
  week: "2027-W01",
  date: "2027-01-05",
  slot: "dinner",
  recipeId: "urn:xtra:mealplanner:fixture:libelle-lekker-1991",
  state: "chosen",
};

/** These tests only read plans, so they never call the catalogue. */
const NO_CATALOGUE = { recipesUrl: "http://127.0.0.1:1", timeoutMs: 100 };

let folder: string;
let file: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "planning-"));
  file = join(folder, "data", "planning.sqlite");
});

afterEach(() => {
  rmSync(folder, { recursive: true });
});

test("a saved meal is still on its date after a restart of the service", async () => {
  const before = new PlanStore(file);
  const saved = before.saveMeal(RISOTTO);
  before.close();

  const after = new PlanStore(file);
  const response = await buildPlanning(after, NO_CATALOGUE).inject("/planners/planner-1/weeks/2027-W01/meals");
  after.close();

  expect(response.json()).toEqual([
    { id: saved.id, date: "2027-01-05", slot: "dinner", recipeId: RISOTTO.recipeId, state: "chosen" },
  ]);
});

test("a stored meal holds only the recipe reference and no recipe content", () => {
  const store = new PlanStore(file);
  store.saveMeal(RISOTTO);
  store.close();

  const database = new DatabaseSync(file);
  const row = database.prepare("SELECT * FROM planned_meal").get();
  database.close();
  expect(Object.keys(row ?? {}).sort()).toEqual(["date", "id", "plan_id", "recipe_id", "sequence", "slot", "state"]);
  expect(row?.recipe_id).toBe(RISOTTO.recipeId);
});

test("reading a week without a plan does not create a plan", async () => {
  const store = new PlanStore(file);
  const response = await buildPlanning(store, NO_CATALOGUE).inject("/planners/planner-1/weeks/2027-W02/meals");
  store.close();
  expect(response.json()).toEqual([]);

  const database = new DatabaseSync(file);
  const plans = database.prepare("SELECT * FROM plan").all();
  database.close();
  expect(plans).toEqual([]);
});

test("a planner sees only their own meals of the requested week", () => {
  const store = new PlanStore(file);
  const own = store.saveMeal(RISOTTO);
  store.saveMeal({ ...RISOTTO, id: randomUUID(), plannerId: "planner-2" });
  store.saveMeal({ ...RISOTTO, id: randomUUID(), week: "2027-W02", date: "2027-01-12" });
  const meals = store.mealsOfWeek("planner-1", "2027-W01");
  store.close();
  expect(meals.map((meal) => meal.id)).toEqual([own.id]);
});

test.each(["2027-01-03", "2027-01-11", "2027-1-5"])("a meal on %s is not saved in week 2027-W01", (date: string) => {
  const store = new PlanStore(file);
  expect(() => store.saveMeal({ ...RISOTTO, date })).toThrow(RangeError);
  expect(store.mealsOfWeek("planner-1", "2027-W01")).toEqual([]);
  store.close();
});

test("a save that fails halfway leaves the last saved plan intact", () => {
  const store = new PlanStore(file);
  const invalidState = { ...RISOTTO, week: "2027-W02", date: "2027-01-12", state: "unknown" } as unknown as NewMeal;
  expect(() => store.saveMeal(invalidState)).toThrow();
  const saved = store.saveMeal(RISOTTO);
  expect(store.mealsOfWeek("planner-1", "2027-W01")).toEqual([saved]);
  store.close();

  const database = new DatabaseSync(file);
  const weeks = database.prepare("SELECT week FROM plan").all().map((row) => row.week);
  database.close();
  expect(weeks).toEqual(["2027-W01"]);
});

test("the planning service rejects a week that does not exist", async () => {
  const store = new PlanStore(file);
  const response = await buildPlanning(store, NO_CATALOGUE).inject("/planners/planner-1/weeks/2027-W53/meals");
  store.close();
  expect(response.statusCode).toBe(400);
});

test("the user gets a plain message when the database cannot be read during a save", async () => {
  const store = new PlanStore(file);
  const planning = buildPlanning(store, NO_CATALOGUE);
  store.close();
  const response = await planning.inject({
    method: "PUT",
    url: `/planners/planner-1/weeks/2027-W01/meals/${RISOTTO.id}`,
    payload: { date: RISOTTO.date, slot: RISOTTO.slot, recipeId: RISOTTO.recipeId },
  });
  expect(response.statusCode).toBe(500);
  expect(response.json()).toEqual({
    message: "There is a technical problem, so it is not certain that the meal is saved. Try again.",
  });
});

test("a save succeeds when the same save finished while the catalogue failed", async () => {
  const store = new PlanStore(file);
  // This catalogue fails, but only after another request has saved the same meal.
  const catalogue = createServer((_request, response) => {
    store.saveMeal(RISOTTO);
    response.writeHead(500).end("{}");
  }).listen(0, "127.0.0.1");
  await once(catalogue, "listening");
  const recipesUrl = `http://127.0.0.1:${(catalogue.address() as AddressInfo).port}`;

  const response = await buildPlanning(store, { recipesUrl, timeoutMs: 1000 }).inject({
    method: "PUT",
    url: `/planners/planner-1/weeks/2027-W01/meals/${RISOTTO.id}`,
    payload: { date: RISOTTO.date, slot: RISOTTO.slot, recipeId: RISOTTO.recipeId },
  });
  catalogue.closeAllConnections();
  catalogue.close();
  store.close();

  expect(response.statusCode).toBe(200);
  expect(response.json<{ id: string }>().id).toBe(RISOTTO.id);
});

test("a database file from before the meal slots is refused and stays as it is", () => {
  new PlanStore(file).close();
  const old = new DatabaseSync(file);
  old.exec("ALTER TABLE planned_meal RENAME TO planned_meal_with_slots");
  old.exec("CREATE TABLE planned_meal (id TEXT, plan_id TEXT, date TEXT, recipe_id TEXT, state TEXT)");
  old.exec("INSERT INTO planned_meal VALUES ('meal-1', 'plan-1', '2027-01-05', 'recipe-1', 'chosen')");
  old.close();

  expect(() => new PlanStore(file)).toThrow(`The database file ${file} is from an older version`);

  const after = new DatabaseSync(file);
  const meals = after.prepare("SELECT id FROM planned_meal").all();
  after.close();
  expect(meals).toHaveLength(1);
});
