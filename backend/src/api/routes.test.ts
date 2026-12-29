import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { createApp } from "./routes.ts";
import { loadCatalogue } from "../catalogue/catalogue.ts";
import { createPlanner } from "../domain/plan.ts";
import { openStore } from "../storage/storage.ts";

const recipesDir = fileURLToPath(new URL("../../../initiative-store/exercise/data/recipes", import.meta.url));
const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const catalogue = loadCatalogue(recipesDir);
const build = (db = ":memory:") =>
  createApp(createPlanner(openStore(db, "c1"), catalogue, randomUUID), catalogue, () => {});
const body = (o = {}) => ({ week: "2026-W53", date: "2026-12-28", recipeId: RISOTTO, idempotencyKey: randomUUID(), ...o });

test("catalogue lists exactly the 11 recipes and excludes pending/", async () => {
  const res = await request(build()).get("/v1/recipes");
  assert.equal(res.body.length, 11);
  assert.ok(!res.body.some((r: { name: string }) => /buche/i.test(r.name)));
});

test("recipe detail has name, category, yield, ingredients, steps", async () => {
  const res = await request(build()).get(`/v1/recipes/${encodeURIComponent(RISOTTO)}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.name, "Pompoenrisotto met pecorino");
  assert.ok(res.body.ingredients.length > 0 && res.body.steps.length > 0 && res.body.category && res.body.yield);
});

test("week 2026-W53 returns its seven dates and neighbours", async () => {
  const res = await request(build()).get("/v1/weeks/2026-W53");
  assert.equal(res.body.dates[6], "2027-01-03");
  assert.equal(res.body.nextWeek, "2027-W01");
  assert.deepEqual(res.body.plannedMeals, []);
});

test("schedule twice same day (different actions), retry one action, rejects", async () => {
  const app = build();
  const k = randomUUID();
  const a = await request(app).post("/v1/planned-meals").send(body({ idempotencyKey: k }));
  const retry = await request(app).post("/v1/planned-meals").send(body({ idempotencyKey: k }));
  const b = await request(app).post("/v1/planned-meals").send(body());
  assert.equal(a.status, 201);
  assert.equal(retry.status, 200);
  assert.equal(retry.body.id, a.body.id);
  assert.notEqual(b.body.id, a.body.id);

  const out = await request(app).post("/v1/planned-meals").send(body({ date: "2027-01-04" }));
  assert.equal(out.status, 422);
  assert.equal(out.body.error.code, "DATE_OUTSIDE_WEEK");
  const bad = await request(app).post("/v1/planned-meals").send(body({ recipeId: "urn:nope" }));
  assert.equal(bad.status, 422);
  assert.equal(bad.body.error.code, "RECIPE_NOT_FOUND");

  const week = await request(app).get("/v1/weeks/2026-W53");
  assert.equal(week.body.plannedMeals.length, 2); // rejected ones were not stored
});

test("malformed JSON gets the error envelope", async () => {
  const res = await request(build()).post("/v1/planned-meals").set("content-type", "application/json").send("{bad");
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "INVALID_REQUEST");
});

test("a saved meal survives reopening the database file (restart)", async () => {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const file = join(mkdtempSync(join(tmpdir(), "mp-")), "t.db");
  const first = await request(build(file)).post("/v1/planned-meals").send(body());
  const after = await request(build(file)).get("/v1/weeks/2026-W53");
  assert.deepEqual(after.body.plannedMeals, [{ id: first.body.id, date: "2026-12-28", recipeId: RISOTTO }]);
});

test("week containing a date: 3 Jan 2027 is in 2026-W53; bad date rejected", async () => {
  const app = build();
  assert.equal((await request(app).get("/v1/weeks?date=2027-01-03")).body.week, "2026-W53");
  assert.equal((await request(app).get("/v1/weeks?date=2027-01-04")).body.week, "2027-W01");
  const bad = await request(app).get("/v1/weeks?date=nope");
  assert.equal(bad.status, 400);
  assert.equal(bad.body.error.code, "INVALID_DATE");
});

test("a planned meal stores the recipe @id only; recipe detail is read from the catalogue at request time (AD-5)", async () => {
  const app = build();
  await request(app).post("/v1/planned-meals").send(body());
  const week = await request(app).get("/v1/weeks/2026-W53");
  assert.deepEqual(Object.keys(week.body.plannedMeals[0]).sort(), ["date", "id", "recipeId"]);
  const detail = await request(app).get(`/v1/recipes/${encodeURIComponent(week.body.plannedMeals[0].recipeId)}`);
  assert.equal(detail.body.name, "Pompoenrisotto met pecorino");
  assert.ok(detail.body.steps.length > 0);
});

test("recipe detail for an @id outside the catalogue is a 404 with the error envelope", async () => {
  const res = await request(build()).get(`/v1/recipes/${encodeURIComponent("urn:nope")}`);
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, "RECIPE_NOT_FOUND");
});

test("a three-course dinner plus a starter: four different recipes on one day all save and show (REQ-05)", async () => {
  const app = build();
  const lib = (n: number) => `urn:xtra:mealplanner:fixture:libelle-lekker-${n}`;
  const courses = [
    lib(90338), // Camembertkroketjes, Hapje
    lib(78623), // Gevulde nestjes van geitenkaas en zalm, Voorgerecht
    RISOTTO, //    Pompoenrisotto met pecorino, Hoofdgerecht
    lib(14473), // Marmercake met chocoladeglazuur, Dessert
  ];
  for (const recipeId of courses) {
    const res = await request(app).post("/v1/planned-meals").send(body({ date: "2027-01-03", recipeId }));
    assert.equal(res.status, 201);
  }
  const week = await request(app).get("/v1/weeks/2026-W53");
  const sunday = week.body.plannedMeals.filter((m: { date: string }) => m.date === "2027-01-03");
  assert.deepEqual(sunday.map((m: { recipeId: string }) => m.recipeId), courses);
  assert.equal(new Set(sunday.map((m: { id: string }) => m.id)).size, 4);
});
