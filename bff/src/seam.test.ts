// Seam test: the real BFF against the real backend process and a real SQLite file.
// The other BFF tests use a stubbed backend; this one proves the GraphQL-to-REST seam with real data.
// The BFF and the backend share no code. This test only starts the backend as a separate process
// (`backend/src/server.ts`) and talks to it over HTTP, the same way the BFF does in production.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";
import { createApp } from "./app.ts";
import { createBackendClient } from "./backend-client.ts";

const backendDir = fileURLToPath(new URL("../../backend", import.meta.url));
const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const WEEK = "2026-W53";

let tmp = "";
let dbFile = "";
let backendPort = 0;
let backend: ChildProcess | null = null;
let bff: http.Server;
let bffUrl = "";

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const s = net.createServer().listen(0, () => {
      const { port } = s.address() as AddressInfo;
      s.close(() => resolve(port));
    });
    s.on("error", reject);
  });

async function startBackend() {
  const child = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", "src/server.ts"], {
    cwd: backendDir,
    env: { ...process.env, BACKEND_PORT: String(backendPort), DATABASE_FILE: dbFile },
    stdio: "ignore",
  });
  backend = child;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`backend exited early with code ${child.exitCode}`);
    try {
      const res = await fetch(`http://127.0.0.1:${backendPort}/v1/recipes`);
      if (res.ok) return;
    } catch { /* not listening yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("backend did not become ready within 15 seconds");
}

async function stopBackend() {
  const child = backend;
  backend = null;
  if (!child || child.exitCode !== null) return;
  const exited = new Promise((r) => child.once("exit", r));
  child.kill();
  await exited;
}

async function gql(query: string, variables?: object) {
  const res = await fetch(bffUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, variables }) });
  return (await res.json()) as any;
}

const ADD = `mutation($i: AddPlannedMealInput!){ addPlannedMeal(input: $i) { id date recipeId recipe { name category } } }`;
const WEEK_Q = `{ week(id: "${WEEK}") { days { date meals { id recipeId recipe { name } } } } }`;
const mealsOn = (data: any, date: string) => data.week.days.find((d: any) => d.date === date).meals;

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), "mp-seam-"));
  dbFile = join(tmp, "seam.db");
  backendPort = await freePort();
  await startBackend();
  bff = createApp(createBackendClient(`http://127.0.0.1:${backendPort}`, () => {}, 2000)).listen(0);
  await new Promise((r) => bff.once("listening", r));
  bffUrl = `http://127.0.0.1:${(bff.address() as AddressInfo).port}/api/graphql`;
});

after(async () => {
  bff?.close();
  await stopBackend();
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

// The tests share one database and run in order. Each uses its own day, so they do not interfere.

test("a meal scheduled through the BFF is stored by the backend and read back with its recipe name (REQ-04, REQ-13)", async () => {
  const added = await gql(ADD, { i: { week: WEEK, date: "2026-12-28", recipeId: RISOTTO, idempotencyKey: "seam-1" } });
  assert.equal(added.errors, undefined);
  assert.equal(added.data.addPlannedMeal.recipe.name, "Pompoenrisotto met pecorino");
  assert.equal(added.data.addPlannedMeal.recipe.category, "Hoofdgerecht");
  const week = await gql(WEEK_Q);
  assert.deepEqual(mealsOn(week.data, "2026-12-28").map((m: any) => m.id), [added.data.addPlannedMeal.id]);
});

test("the same action retried through the chain creates exactly one meal (REQ-07)", async () => {
  const input = { week: WEEK, date: "2026-12-29", recipeId: RISOTTO, idempotencyKey: "seam-2" };
  const first = await gql(ADD, { i: input });
  const retry = await gql(ADD, { i: input });
  assert.equal(retry.data.addPlannedMeal.id, first.data.addPlannedMeal.id);
  assert.equal(mealsOn((await gql(WEEK_Q)).data, "2026-12-29").length, 1);
});

test("a date outside the week is rejected with the backend's code and stores nothing (REQ-09, INV-1)", async () => {
  const res = await gql(ADD, { i: { week: WEEK, date: "2027-01-04", recipeId: RISOTTO, idempotencyKey: "seam-3" } });
  assert.equal(res.errors[0].extensions.code, "DATE_OUTSIDE_WEEK");
  assert.ok(res.errors[0].message.length > 0);
  const week = await gql(WEEK_Q);
  assert.equal(week.data.week.days.flatMap((d: any) => d.meals).length, 2); // only the two meals saved above
});

test("an unknown recipe is rejected with the backend's code and stores nothing (REQ-10, INV-2)", async () => {
  const res = await gql(ADD, { i: { week: WEEK, date: "2026-12-30", recipeId: "urn:nope", idempotencyKey: "seam-4" } });
  assert.equal(res.errors[0].extensions.code, "RECIPE_NOT_FOUND");
  assert.equal(mealsOn((await gql(WEEK_Q)).data, "2026-12-30").length, 0);
});

test("with the backend stopped a save fails as BACKEND_UNAVAILABLE and is never stored (REQ-11, INV-5)", async () => {
  await stopBackend();
  const res = await gql(ADD, { i: { week: WEEK, date: "2026-12-31", recipeId: RISOTTO, idempotencyKey: "seam-5" } });
  assert.equal(res.errors[0].extensions.code, "BACKEND_UNAVAILABLE");
  await startBackend();
  assert.equal(mealsOn((await gql(WEEK_Q)).data, "2026-12-31").length, 0);
});

test("after a backend restart the earlier meals are on the same days, read through the BFF (REQ-12)", async () => {
  // The backend was restarted in the previous test, on the same database file.
  const week = (await gql(WEEK_Q)).data;
  assert.equal(mealsOn(week, "2026-12-28").length, 1);
  assert.equal(mealsOn(week, "2026-12-28")[0].recipe.name, "Pompoenrisotto met pecorino");
  assert.equal(mealsOn(week, "2026-12-29").length, 1);
});
