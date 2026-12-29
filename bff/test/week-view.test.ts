import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { WeekView, WeekViewDay, WeekViewMeal } from "@meal-planner/shared";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "../../backend/mocks/src/recipes.ts";
import { buildBff } from "../src/app.ts";
import { startApp, type RunningApp } from "./running-app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const DEMO_WEEK = { plannerId: "planner-1", week: "2027-W01", slot: "dinner", state: "chosen" } as const;
const NO_MEALS = [
  { slot: "breakfast", meals: [] },
  { slot: "lunch", meals: [] },
  { slot: "dinner", meals: [] },
];

let app: RunningApp;

beforeEach(async () => {
  app = await startApp();
});

afterEach(async () => {
  await app.stop();
});

/**
 * Collects the meals of all slots of one day.
 *
 * @param day One day of the week view.
 * @returns The meals, from breakfast to dinner.
 */
function mealsOfDay(day: WeekViewDay): WeekViewMeal[] {
  return day.slots.flatMap((slot) => slot.meals);
}

test("a week without a plan has seven empty days from Monday to Sunday", async () => {
  const response = await app.bff.inject("/api/weeks/2026-W53");
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({
    week: "2026-W53",
    days: [
      { date: "2026-12-28", slots: NO_MEALS },
      { date: "2026-12-29", slots: NO_MEALS },
      { date: "2026-12-30", slots: NO_MEALS },
      { date: "2026-12-31", slots: NO_MEALS },
      { date: "2027-01-01", slots: NO_MEALS },
      { date: "2027-01-02", slots: NO_MEALS },
      { date: "2027-01-03", slots: NO_MEALS },
    ],
    recipeNamesMissing: false,
  });
});

test("each planned meal is in the slot of its day with the recipe name, in the order of adding", async () => {
  const camembert = readRecipes(EXERCISE_RECIPES_FOLDER).find((recipe) => recipe.name.startsWith("Camembert"))!;
  const tuesday = { ...DEMO_WEEK, date: "2027-01-05" };
  const risotto = app.store.saveMeal({ ...tuesday, id: randomUUID(), recipeId: RISOTTO });
  const starter = app.store.saveMeal({ ...tuesday, id: randomUUID(), recipeId: camembert["@id"] });
  const breakfast = app.store.saveMeal({ ...tuesday, id: randomUUID(), slot: "breakfast", recipeId: RISOTTO });
  const sunday = app.store.saveMeal({ ...DEMO_WEEK, id: randomUUID(), date: "2027-01-10", recipeId: RISOTTO });

  const view = (await app.bff.inject("/api/weeks/2027-W01")).json<WeekView>();

  const shownRisotto = { recipeId: RISOTTO, recipeName: "Pompoenrisotto met pecorino", category: "Hoofdgerecht", state: "chosen" };
  expect(view.days).toHaveLength(7);
  expect(view.days[1]).toEqual({
    date: "2027-01-05",
    slots: [
      { slot: "breakfast", meals: [{ id: breakfast.id, ...shownRisotto }] },
      { slot: "lunch", meals: [] },
      {
        slot: "dinner",
        meals: [
          { id: risotto.id, ...shownRisotto },
          { id: starter.id, recipeId: camembert["@id"], recipeName: camembert.name, category: "Hapje", state: "chosen" },
        ],
      },
    ],
  });
  expect(mealsOfDay(view.days[6]!).map((meal) => meal.id)).toEqual([sunday.id]);
  expect([0, 2, 3, 4, 5].flatMap((day) => mealsOfDay(view.days[day]!))).toEqual([]);
  expect(view.recipeNamesMissing).toBe(false);
});

test("the client cannot choose another planner", async () => {
  app.store.saveMeal({ ...DEMO_WEEK, id: randomUUID(), plannerId: "planner-2", date: "2027-01-05", recipeId: RISOTTO });
  const response = await app.bff.inject({
    url: "/api/weeks/2027-W01?plannerId=planner-2",
    headers: { "x-planner-id": "planner-2" },
  });
  expect(response.json<WeekView>().days.flatMap(mealsOfDay)).toEqual([]);
});

test.each(["2027-W53", "2027-W00", "2027-W1", "2027-w01", "2027W01"])(
  "the week %s gives status 400 with a clear message",
  async (week: string) => {
    const response = await app.bff.inject(`/api/weeks/${week}`);
    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain(week);
  },
);

test("the user gets a clear message when the planning service is down", async () => {
  await app.planning.close();
  const response = await app.bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(503);
  expect(response.json()).toEqual({ message: "The meal planner is not available now. Try again later." });
});

test("the user gets a clear message when the identity service is down", async () => {
  await app.identity.close();
  const response = await app.bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(503);
  expect(response.json()).toEqual({ message: "The meal planner is not available now. Try again later." });
});

test("the week stays visible without recipe names when the catalogue is down", async () => {
  const saved = app.store.saveMeal({ ...DEMO_WEEK, id: randomUUID(), date: "2027-01-05", recipeId: RISOTTO });
  await app.catalogue.close();
  const response = await app.bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(200);
  const view = response.json<WeekView>();
  expect(mealsOfDay(view.days[1]!)).toEqual([{ id: saved.id, recipeId: RISOTTO, recipeName: null, category: null, state: "chosen" }]);
  expect(view.recipeNamesMissing).toBe(true);
});

test("a service that does not answer in time counts as not available", async () => {
  const silent = createServer(() => {}).listen(0, "127.0.0.1");
  await new Promise((resolve) => silent.once("listening", resolve));
  const url = `http://127.0.0.1:${(silent.address() as AddressInfo).port}`;
  const impatient = buildBff({ identityUrl: url, recipesUrl: url, planningUrl: url, timeoutMs: 50 });
  const response = await impatient.inject("/api/weeks/2027-W01");
  silent.closeAllConnections();
  silent.close();
  expect(response.statusCode).toBe(503);
});
