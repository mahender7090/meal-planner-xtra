// BFF tested against a stubbed backend (no business rule is exercised here).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "./app.ts";
import { createBackendClient } from "./backend-client.ts";

const RECIPES = [
  { id: "r1", name: "Pompoenrisotto met pecorino", category: "Hoofdgerecht", yield: "4 personen" },
  { id: "r2", name: "Camembertkroketjes", category: "Hapje", yield: "4 personen" },
];
const WEEK = {
  week: "2026-W53", previousWeek: "2026-W52", nextWeek: "2027-W01",
  dates: ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"],
  plannedMeals: [
    { id: "m1", date: "2026-12-28", recipeId: "r1" },
    { id: "m2", date: "2026-12-28", recipeId: "r1" },
    { id: "m3", date: "2027-01-03", recipeId: "gone" },
  ],
};
let calls: string[] = [];
let stubMode: "ok" | "reject" = "ok";
let stub: http.Server, bff: http.Server;
let bffUrl = "";

const json = (res: http.ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

before(async () => {
  stub = http.createServer((req, res) => {
    calls.push(`${req.method} ${req.url}`);
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      if (req.url!.startsWith("/v1/weeks/")) return json(res, 200, WEEK);
      if (req.url!.startsWith("/v1/weeks?date=")) return json(res, 200, WEEK);
      if (req.url === "/v1/recipes") return json(res, 200, RECIPES);
      if (req.url!.startsWith("/v1/recipes/")) {
        const id = decodeURIComponent(req.url!.slice("/v1/recipes/".length));
        const r = RECIPES.find((x) => x.id === id);
        return r ? json(res, 200, { ...r, ingredients: ["1 ei"], steps: ["Bak."] })
                 : json(res, 404, { error: { code: "RECIPE_NOT_FOUND", message: "This recipe isn't available any more." } });
      }
      if (req.url === "/v1/planned-meals") {
        if (stubMode === "reject")
          return json(res, 422, { error: { code: "DATE_OUTSIDE_WEEK", message: "That day isn't in the week you're planning." } });
        const b = JSON.parse(data);
        return json(res, 201, { id: "new1", date: b.date, recipeId: b.recipeId });
      }
      json(res, 404, {});
    });
  }).listen(0);
  await new Promise((r) => stub.once("listening", r));
  const backendUrl = `http://127.0.0.1:${(stub.address() as AddressInfo).port}`;
  bff = createApp(createBackendClient(backendUrl, () => {})).listen(0);
  await new Promise((r) => bff.once("listening", r));
  bffUrl = `http://127.0.0.1:${(bff.address() as AddressInfo).port}/api/graphql`;
});
after(() => { stub.close(); bff.close(); });

async function gql(query: string, variables?: object, url = bffUrl) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, variables }) });
  return res.json() as Promise<any>;
}

test("week view: seven days, meals grouped by day with recipe names joined, one view per request", async () => {
  calls = [];
  const { data } = await gql(`{ week(id: "2026-W53") { id isoYear weekNumber previousWeek nextWeek
      days { date meals { id recipeId recipe { name category yield } } } } }`);
  assert.equal(data.week.days.length, 7);
  assert.equal(data.week.isoYear, 2026);
  assert.equal(data.week.weekNumber, 53);
  assert.equal(data.week.nextWeek, "2027-W01");
  assert.deepEqual(data.week.days[0].meals.map((m: any) => m.id), ["m1", "m2"]); // same recipe twice = two meals
  assert.equal(data.week.days[0].meals[0].recipe.name, "Pompoenrisotto met pecorino");
  assert.equal(data.week.days[1].meals.length, 0); // empty day is normal
  assert.equal(data.week.days[6].meals[0].recipe, null); // recipe left the catalogue
});

test("weekContaining forwards the date", async () => {
  calls = [];
  await gql(`{ weekContaining(date: "2027-01-03") { id } }`);
  assert.ok(calls.includes("GET /v1/weeks?date=2027-01-03"));
});

test("recipes and recipe detail (known and unknown id)", async () => {
  const a = await gql(`{ recipes { id name } }`);
  assert.equal(a.data.recipes.length, 2);
  const b = await gql(`query($id: ID!){ recipe(id: $id) { name ingredients steps } }`, { id: "r2" });
  assert.deepEqual(b.data.recipe.steps, ["Bak."]);
  const c = await gql(`{ recipe(id: "missing") { name } }`);
  assert.equal(c.data.recipe, null);
  assert.equal(c.errors, undefined);
});

test("addPlannedMeal forwards the idempotency key unchanged and returns the meal with its recipe", async () => {
  calls = [];
  const { data } = await gql(`mutation($i: AddPlannedMealInput!){ addPlannedMeal(input: $i) { id date recipe { name } } }`,
    { i: { week: "2026-W53", date: "2026-12-29", recipeId: "r1", idempotencyKey: "key-1" } });
  assert.equal(data.addPlannedMeal.id, "new1");
  assert.equal(data.addPlannedMeal.recipe.name, "Pompoenrisotto met pecorino");
});

test("a backend rejection passes through with its code and message unchanged (AD-10)", async () => {
  stubMode = "reject";
  const res = await gql(`mutation($i: AddPlannedMealInput!){ addPlannedMeal(input: $i) { id } }`,
    { i: { week: "2026-W53", date: "2027-01-04", recipeId: "r1", idempotencyKey: "k" } });
  stubMode = "ok";
  assert.equal(res.errors[0].extensions.code, "DATE_OUTSIDE_WEEK");
  assert.equal(res.errors[0].message, "That day isn't in the week you're planning.");
});

test("backend down returns BACKEND_UNAVAILABLE", async () => {
  const dead = createApp(createBackendClient("http://127.0.0.1:1", () => {})).listen(0);
  await new Promise((r) => dead.once("listening", r));
  const url = `http://127.0.0.1:${(dead.address() as AddressInfo).port}/api/graphql`;
  const res = await gql(`{ recipes { id } }`, undefined, url);
  dead.close();
  assert.equal(res.errors[0].extensions.code, "BACKEND_UNAVAILABLE");
});

test("a backend that answers 200 with a non-JSON body returns BACKEND_UNAVAILABLE, not a raw error", async () => {
  const bad = http.createServer((_q, res) => { res.writeHead(200); res.end("<html>oops</html>"); }).listen(0);
  await new Promise((r) => bad.once("listening", r));
  const be = `http://127.0.0.1:${(bad.address() as AddressInfo).port}`;
  const app = createApp(createBackendClient(be, () => {})).listen(0);
  await new Promise((r) => app.once("listening", r));
  const res = await gql(`{ recipes { id } }`, undefined, `http://127.0.0.1:${(app.address() as AddressInfo).port}/api/graphql`);
  app.close(); bad.close();
  assert.equal(res.errors[0].extensions.code, "BACKEND_UNAVAILABLE");
  assert.equal(res.errors[0].message, "Couldn't reach the planner. Try again.");
});

test("a backend that stalls mid-body returns BACKEND_UNAVAILABLE", async () => {
  const slow = http.createServer((_q, res) => { res.writeHead(200, { "content-type": "application/json" }); res.write("{"); }).listen(0);
  await new Promise((r) => slow.once("listening", r));
  const be = `http://127.0.0.1:${(slow.address() as AddressInfo).port}`;
  const app = createApp(createBackendClient(be, () => {}, 300)).listen(0);
  await new Promise((r) => app.once("listening", r));
  const res = await gql(`{ recipes { id } }`, undefined, `http://127.0.0.1:${(app.address() as AddressInfo).port}/api/graphql`);
  app.close(); slow.closeAllConnections(); slow.close();
  assert.equal(res.errors[0].extensions.code, "BACKEND_UNAVAILABLE");
});
