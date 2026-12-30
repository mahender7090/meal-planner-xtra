import { test } from "node:test";
import assert from "node:assert/strict";
import { createPlanner, DomainError, type PlanStore, type PlannedMeal } from "./plan.ts";

function setup() {
  const meals: (PlannedMeal & { week: string; key: string })[] = [];
  let n = 0;
  const store: PlanStore = {
    listPlannedMeals: (week) => meals.filter((m) => m.week === week).map(({ id, date, recipeId }) => ({ id, date, recipeId })),
    findByKey: (key) => meals.find((m) => m.key === key),
    insertPlannedMeal: (week, meal, key) => {
      meals.push({ ...meal, week, key });
      return { meal, created: true };
    },
  };
  const planner = createPlanner(store, { has: (id) => id === "r1" || id === "r2" || id === "r3" }, () => `id-${++n}`);
  return { planner, meals };
}
const input = { week: "2026-W53", date: "2026-12-28", recipeId: "r1", idempotencyKey: "k1" };
const code = (fn: () => unknown) => {
  try { fn(); } catch (e) { return (e as DomainError).code; }
  return undefined;
};

test("schedules a meal and the week shows it", () => {
  const { planner } = setup();
  assert.equal(planner.schedule(input).created, true);
  assert.deepEqual(planner.getWeek("2026-W53").plannedMeals, [{ id: "id-1", date: "2026-12-28", recipeId: "r1" }]);
});

test("same recipe twice on the same day is two independent meals (REQ-06, INV-4)", () => {
  const { planner } = setup();
  const a = planner.schedule(input).meal;
  const b = planner.schedule({ ...input, idempotencyKey: "k2" }).meal;
  assert.notEqual(a.id, b.id);
  assert.equal(planner.getWeek("2026-W53").plannedMeals.length, 2);
});

test("a retried action creates exactly one meal (REQ-07)", () => {
  const { planner, meals } = setup();
  const first = planner.schedule(input);
  const retry = planner.schedule(input);
  assert.equal(retry.created, false);
  assert.equal(retry.meal.id, first.meal.id);
  assert.equal(meals.length, 1);
});

test("a reused key with different content is rejected", () => {
  const { planner } = setup();
  planner.schedule(input);
  assert.equal(code(() => planner.schedule({ ...input, recipeId: "r2" })), "IDEMPOTENCY_KEY_REUSED");
});

test("rejects 4 Jan 2027 when adding to 2026-W53 (INV-1) and stores nothing", () => {
  const { planner, meals } = setup();
  assert.equal(code(() => planner.schedule({ ...input, date: "2027-01-04" })), "DATE_OUTSIDE_WEEK");
  assert.equal(code(() => planner.schedule({ ...input, date: "2026-12-27" })), "DATE_OUTSIDE_WEEK");
  assert.equal(meals.length, 0);
});

test("accepts first and last day of the week", () => {
  const { planner } = setup();
  planner.schedule(input);
  planner.schedule({ ...input, date: "2027-01-03", idempotencyKey: "k9" });
  assert.equal(planner.getWeek("2026-W53").plannedMeals.length, 2);
});

test("rejects unknown recipe (INV-2) and stores nothing", () => {
  const { planner, meals } = setup();
  assert.equal(code(() => planner.schedule({ ...input, recipeId: "nope" })), "RECIPE_NOT_FOUND");
  assert.equal(meals.length, 0);
});

test("rejects missing key, bad week and impossible date", () => {
  const { planner } = setup();
  assert.equal(code(() => planner.schedule({ ...input, idempotencyKey: "" })), "INVALID_REQUEST");
  assert.equal(code(() => planner.schedule({ ...input, week: "2026-W54" })), "INVALID_WEEK");
  assert.equal(code(() => planner.schedule({ ...input, date: "2026-02-30" })), "INVALID_DATE");
});

test("an empty week is valid (INV-3)", () => {
  assert.deepEqual(setup().planner.getWeek("2027-W02").plannedMeals, []);
});

test("a day holds several different recipes with no cap (REQ-05)", () => {
  const { planner, meals } = setup();
  const day = "2027-01-03"; // Sunday, last day of 2026-W53
  const ids = ["r1", "r2", "r3", "r1", "r2"].map((recipeId, i) =>
    planner.schedule({ ...input, date: day, recipeId, idempotencyKey: `course-${i}` }).meal.id);
  assert.equal(new Set(ids).size, 5); // each is its own planned meal (INV-4)
  assert.equal(meals.length, 5);
  assert.deepEqual(
    planner.getWeek("2026-W53").plannedMeals.filter((m) => m.date === day).map((m) => m.recipeId),
    ["r1", "r2", "r3", "r1", "r2"],
  );
});
