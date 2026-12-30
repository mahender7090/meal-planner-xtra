/**
 * End-to-end check from the story's Verify section, against the real BFF and the real .NET backend:
 * plan meals, press Save twice, stop BOTH servers, start them again, read the same meals back (E01-REQ-12).
 * Run: npm run e2e   (needs `dotnet build` of ../backend first; uses its own temporary database).
 */
import { spawn, type ChildProcess } from "node:child_process";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const backendPort = 5100;
const bffPort = 4100;
const dbDir = mkdtempSync(join(tmpdir(), "mealplanner-e2e-"));
const backendDll = resolve(import.meta.dirname, "../../backend/MealPlanner.Backend/bin/Debug/net10.0/MealPlanner.Backend.dll");
const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const CAMEMBERT = "urn:xtra:mealplanner:fixture:libelle-lekker-90338";

function start(): ChildProcess[] {
  const backend = spawn("dotnet", [backendDll], {
    env: { ...process.env, Urls: `http://localhost:${backendPort}`, Planner__DatabasePath: join(dbDir, "e2e.db") },
    stdio: "ignore",
  });
  const bff = spawn(process.execPath, [resolve(import.meta.dirname, "../src/main.ts")], {
    env: { ...process.env, BFF_PORT: String(bffPort), BACKEND_URL: `http://localhost:${backendPort}` },
    stdio: "ignore",
  });
  return [backend, bff];
}

async function stop(processes: ChildProcess[]) {
  await Promise.all(processes.map((p) => new Promise<void>((done) => { if (p.exitCode !== null || p.signalCode !== null) return done(); p.once("exit", () => done()); p.kill(); })));
}

async function gql(query: string, variables?: object) {
  const response = await fetch(`http://localhost:${bffPort}/graphql`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, variables }),
  });
  return (await response.json()) as any;
}

async function untilUp() {
  for (let i = 0; i < 60; i++) {
    try { if (!(await gql(`{ recipes { id } }`)).errors) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("servers did not start");
}

const PLAN = `mutation($i: PlanMealInput!) { planMeal(input: $i) { outcome plannedMeal { id recipeName } } }`;
const WEEK = `{ week(week: "2027-W01") { days { date meals { recipeId recipeName } } } }`;
const plan = (date: string, recipeId: string, week = "2027-W01") => gql(PLAN, { i: { week, date, recipeId } });
const mealsOn = (result: any, date: string): string[] =>
  result.data.week.days.find((d: any) => d.date === date).meals.map((m: any) => m.recipeId);

let processes = start();
try {
  await untilUp();
  assert.equal((await gql(`{ recipes { name } }`)).data.recipes.length, 11);

  assert.equal((await plan("2027-01-05", RISOTTO)).data.planMeal.outcome, "SAVED");
  assert.equal((await plan("2027-01-05", CAMEMBERT)).data.planMeal.outcome, "SAVED");
  assert.equal((await plan("2027-01-07", RISOTTO)).data.planMeal.outcome, "SAVED");
  assert.equal((await plan("2027-01-05", RISOTTO)).data.planMeal.outcome, "ALREADY_PLANNED"); // second Save
  assert.equal((await plan("2027-01-03", RISOTTO)).data.planMeal.outcome, "DATE_OUTSIDE_WEEK");
  assert.equal((await plan("2027-01-06", "urn:nope")).data.planMeal.outcome, "RECIPE_NOT_IN_CATALOGUE");

  await stop(processes); // full restart of both tiers
  processes = start();
  await untilUp();

  const week = await gql(WEEK);
  assert.deepEqual(mealsOn(week, "2027-01-05"), [RISOTTO, CAMEMBERT]);
  assert.deepEqual(mealsOn(week, "2027-01-07"), [RISOTTO]);
  assert.equal(week.data.week.days.reduce((n: number, d: any) => n + d.meals.length, 0), 3);
  console.log("E2E OK: 3 meals saved, second Save refused, rejections saved nothing, same plan after a full restart.");
} finally {
  await stop(processes);
  rmSync(dbDir, { recursive: true, force: true });
}
