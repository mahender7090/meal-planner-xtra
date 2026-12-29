import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { WeekView } from "@meal-planner/shared";
import { buildMocks } from "../../backend/mocks/src/app.ts";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "../../backend/mocks/src/recipes.ts";
import { buildPlanning } from "../../backend/planning/src/app.ts";
import { PlanStore } from "../../backend/planning/src/store.ts";
import { buildBff } from "../src/app.ts";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const DEMO_WEEK = { plannerId: "planner-1", week: "2027-W01", state: "chosen" } as const;

let folder: string;
let store: PlanStore;
let identity: FastifyInstance;
let catalogue: FastifyInstance;
let planning: FastifyInstance;
let bff: FastifyInstance;

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), "bff-"));
  store = new PlanStore(join(folder, "planning.sqlite"));
  identity = buildMocks([]);
  catalogue = buildMocks(readRecipes(EXERCISE_RECIPES_FOLDER));
  planning = buildPlanning(store);
  const [identityUrl, recipesUrl, planningUrl] = await Promise.all(
    [identity, catalogue, planning].map((app) => app.listen({ host: "127.0.0.1", port: 0 })),
  );
  bff = buildBff({ identityUrl: identityUrl!, recipesUrl: recipesUrl!, planningUrl: planningUrl!, timeoutMs: 500 });
});

afterEach(async () => {
  await Promise.all([bff, identity, catalogue, planning].map((app) => app.close()));
  store.close();
  rmSync(folder, { recursive: true });
});

test("a week without a plan has seven empty days from Monday to Sunday", async () => {
  const response = await bff.inject("/api/weeks/2026-W53");
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({
    week: "2026-W53",
    days: [
      { date: "2026-12-28", meals: [] },
      { date: "2026-12-29", meals: [] },
      { date: "2026-12-30", meals: [] },
      { date: "2026-12-31", meals: [] },
      { date: "2027-01-01", meals: [] },
      { date: "2027-01-02", meals: [] },
      { date: "2027-01-03", meals: [] },
    ],
    recipeNamesMissing: false,
  });
});

test("each planned meal is on its own day with the recipe name, in the order of adding", async () => {
  const camembert = readRecipes(EXERCISE_RECIPES_FOLDER).find((recipe) => recipe.name.startsWith("Camembert"))!;
  const first = store.saveMeal({ ...DEMO_WEEK, date: "2027-01-05", recipeId: RISOTTO });
  const second = store.saveMeal({ ...DEMO_WEEK, date: "2027-01-05", recipeId: camembert["@id"] });
  const sunday = store.saveMeal({ ...DEMO_WEEK, date: "2027-01-10", recipeId: RISOTTO });

  const view = (await bff.inject("/api/weeks/2027-W01")).json<WeekView>();

  expect(view.days).toHaveLength(7);
  expect(view.days[1]).toEqual({
    date: "2027-01-05",
    meals: [
      { id: first.id, recipeId: RISOTTO, recipeName: "Pompoenrisotto met pecorino", state: "chosen" },
      { id: second.id, recipeId: camembert["@id"], recipeName: camembert.name, state: "chosen" },
    ],
  });
  expect(view.days[6]?.meals.map((meal) => meal.id)).toEqual([sunday.id]);
  expect([0, 2, 3, 4, 5].flatMap((day) => view.days[day]!.meals)).toEqual([]);
  expect(view.recipeNamesMissing).toBe(false);
});

test("the client cannot choose another planner", async () => {
  store.saveMeal({ ...DEMO_WEEK, plannerId: "planner-2", date: "2027-01-05", recipeId: RISOTTO });
  const response = await bff.inject({
    url: "/api/weeks/2027-W01?plannerId=planner-2",
    headers: { "x-planner-id": "planner-2" },
  });
  expect(response.json<WeekView>().days.flatMap((day) => day.meals)).toEqual([]);
});

test.each(["2027-W53", "2027-W00", "2027-W1", "2027-w01", "2027W01"])(
  "the week %s gives status 400 with a clear message",
  async (week: string) => {
    const response = await bff.inject(`/api/weeks/${week}`);
    expect(response.statusCode).toBe(400);
    expect(response.json<{ message: string }>().message).toContain(week);
  },
);

test("the user gets a clear message when the planning service is down", async () => {
  await planning.close();
  const response = await bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(503);
  expect(response.json()).toEqual({ message: "The meal planner is not available now. Try again later." });
});

test("the user gets a clear message when the identity service is down", async () => {
  await identity.close();
  const response = await bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(503);
  expect(response.json()).toEqual({ message: "The meal planner is not available now. Try again later." });
});

test("the week stays visible without recipe names when the catalogue is down", async () => {
  const saved = store.saveMeal({ ...DEMO_WEEK, date: "2027-01-05", recipeId: RISOTTO });
  await catalogue.close();
  const response = await bff.inject("/api/weeks/2027-W01");
  expect(response.statusCode).toBe(200);
  const view = response.json<WeekView>();
  expect(view.days[1]?.meals).toEqual([{ id: saved.id, recipeId: RISOTTO, recipeName: null, state: "chosen" }]);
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
