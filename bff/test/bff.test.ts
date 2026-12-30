import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { loadConfig } from "../src/config.ts";
import { createBff } from "../src/server.ts";

type Handler = (req: IncomingMessage, res: ServerResponse, body: string) => unknown;
let backendHandler: Handler = (_req, res) => res.writeHead(500).end();
const seen: { url: string; method: string; body: string; requestId: string | undefined }[] = [];

let backend: Server;
let bff: Server;
let bffUrl: string;

function listen(server: Server): Promise<string> {
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`)));
}

before(async () => {
  backend = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ url: req.url ?? "", method: req.method ?? "", body, requestId: req.headers["x-request-id"] as string | undefined });
      void backendHandler(req, res, body);
    });
  });
  const backendUrl = await listen(backend);
  bff = createBff({ port: 0, backendUrl, backendTimeoutMs: 300 });
  bffUrl = await listen(bff);
});
after(() => { backend.close(); bff.close(); backend.closeAllConnections(); bff.closeAllConnections(); });

const json = (res: ServerResponse, status: number, body: unknown): void => {
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
};

async function gql(query: string, variables?: object) {
  const response = await fetch(`${bffUrl}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  return (await response.json()) as { data?: any; errors?: { message: string }[] };
}

const PLAN = `mutation($input: PlanMealInput!) { planMeal(input: $input) { outcome plannedMeal { id date recipeId recipeName recipeFound } } }`;
const input = { week: "2027-W01", date: "2027-01-05", recipeId: "urn:x:1" };
const meal = { id: "7e1b", date: "2027-01-05", recipeId: "urn:x:1", recipeFound: true, recipeName: "Pompoenrisotto met pecorino" };

describe("planMeal", () => {
  for (const [backendOutcome, status, graphqlOutcome] of [
    ["saved", 201, "SAVED"],
    ["alreadyPlanned", 200, "ALREADY_PLANNED"],
    ["dateOutsideWeek", 422, "DATE_OUTSIDE_WEEK"],
    ["recipeNotInCatalogue", 422, "RECIPE_NOT_IN_CATALOGUE"],
    ["saveFailed", 500, "SAVE_FAILED"],
  ] as const) {
    it(`maps the backend outcome ${backendOutcome} to ${graphqlOutcome} and adds no rule`, async () => {
      backendHandler = (_req, res) => json(res, status, { outcome: backendOutcome, plannedMeal: status < 300 ? meal : null });
      seen.length = 0;
      const result = await gql(PLAN, { input });
      assert.equal(result.errors, undefined);
      assert.equal(result.data.planMeal.outcome, graphqlOutcome);
      assert.deepEqual(result.data.planMeal.plannedMeal, status < 300 ? meal : null);
      assert.equal(seen.length, 1);
      assert.equal(seen[0].method, "POST");
      assert.equal(seen[0].url, "/planned-meals");
      assert.deepEqual(JSON.parse(seen[0].body), input); // passed through unchanged
      assert.match(seen[0].requestId ?? "", /^[0-9a-f]{12}$/); // request id reaches the backend
    });
  }

  it("returns SAVE_FAILED when the backend is unreachable", async () => {
    const dead = createBff({ port: 0, backendUrl: "http://127.0.0.1:9", backendTimeoutMs: 300 });
    const url = await listen(dead);
    try {
      const response = await fetch(`${url}/graphql`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: PLAN, variables: { input } }) });
      const result = (await response.json()) as any;
      assert.equal(result.data.planMeal.outcome, "SAVE_FAILED");
      assert.equal(result.data.planMeal.plannedMeal, null);
    } finally { dead.close(); dead.closeAllConnections(); }
  });

  it("returns SAVE_FAILED when the backend is slower than the timeout (AD-16)", async () => {
    backendHandler = () => { /* never answers */ };
    const started = Date.now();
    const result = await gql(PLAN, { input });
    assert.equal(result.data.planMeal.outcome, "SAVE_FAILED");
    assert.ok(Date.now() - started < 2000, "answered after the configured timeout, not much later");
  });

  for (const [name, status, body] of [
    ["a 400", 400, {}],
    ["a 500 without an outcome", 500, { title: "boom" }],
    ["an unknown outcome word", 200, { outcome: "great", plannedMeal: meal }],
  ] as const) {
    it(`returns SAVE_FAILED for ${name}: no outcome means no saved meal`, async () => {
      backendHandler = (_req, res) => json(res, status, body);
      const result = await gql(PLAN, { input });
      assert.equal(result.data.planMeal.outcome, "SAVE_FAILED");
      assert.equal(result.data.planMeal.plannedMeal, null);
    });
  }

  it("returns SAVE_FAILED when the backend answers with something that is not JSON", async () => {
    backendHandler = (_req, res) => res.writeHead(200).end("<html>proxy</html>");
    assert.equal((await gql(PLAN, { input })).data.planMeal.outcome, "SAVE_FAILED");
  });
});

describe("request id and config", () => {
  it("forwards a client request id to the backend and echoes it on the response", async () => {
    backendHandler = (_req, res) => json(res, 200, []);
    seen.length = 0;
    const response = await fetch(`${bffUrl}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-request-id": "abc123" },
      body: JSON.stringify({ query: "{ recipes { id } }" }),
    });
    assert.equal(response.headers.get("x-request-id"), "abc123");
    assert.equal(seen[0].requestId, "abc123");
  });

  it("generates a request id when the client sends none and echoes the same one", async () => {
    backendHandler = (_req, res) => json(res, 200, []);
    seen.length = 0;
    const response = await fetch(`${bffUrl}/graphql`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: "{ recipes { id } }" }),
    });
    assert.match(response.headers.get("x-request-id") ?? "", /^[0-9a-f]{12}$/);
    assert.equal(seen[0].requestId, response.headers.get("x-request-id"));
  });

  it("refuses an invalid timeout or port at startup instead of failing every save later", () => {
    assert.throws(() => loadConfig({ BACKEND_TIMEOUT_MS: "soon" }), /BACKEND_TIMEOUT_MS/);
    assert.throws(() => loadConfig({ BFF_PORT: "0" }), /BFF_PORT/);
    assert.deepEqual(loadConfig({}), { port: 4000, backendUrl: "http://localhost:5000", backendTimeoutMs: 5000 });
  });

  it("returns SAVE_FAILED when the backend says saved but sends no meal", async () => {
    backendHandler = (_req, res) => json(res, 201, { outcome: "saved", plannedMeal: null });
    assert.equal((await gql(PLAN, { input })).data.planMeal.outcome, "SAVE_FAILED");
  });
});

describe("queries", () => {
  it("week passes the week and returns days with meals", async () => {
    const week = { week: "2027-W01", startDate: "2027-01-04", endDate: "2027-01-10",
      days: ["04", "05", "06", "07", "08", "09", "10"].map((d) => ({ date: `2027-01-${d}`, meals: d === "05" ? [meal] : [] })) };
    backendHandler = (_req, res) => json(res, 200, week);
    seen.length = 0;
    const result = await gql(`{ week(week: "2027-W01") { week startDate endDate days { date meals { id recipeName } } } }`);
    assert.equal(seen[0].url, "/weeks/2027-W01");
    assert.equal(result.data.week.days.length, 7);
    assert.equal(result.data.week.days[1].meals[0].recipeName, "Pompoenrisotto met pecorino");
    assert.deepEqual(result.data.week.days[0].meals, []);
  });

  it("week reports an error (not an empty plan) when the backend fails", async () => {
    backendHandler = (_req, res) => json(res, 500, {});
    const result = await gql(`{ week(week: "2027-W01") { week } }`);
    assert.ok(result.errors?.length);
    assert.equal(result.data, null);
  });

  it("recipes lists the catalogue names", async () => {
    backendHandler = (_req, res) => json(res, 200, [{ id: "a", name: "Camembertkroketjes", category: "Hapje" }]);
    const result = await gql(`{ recipes { id name category } }`);
    assert.deepEqual(result.data.recipes, [{ id: "a", name: "Camembertkroketjes", category: "Hapje" }]);
  });

  it("recipe returns null for an unknown id and URL-encodes the id", async () => {
    backendHandler = (_req, res) => json(res, 404, {});
    seen.length = 0;
    const result = await gql(`{ recipe(id: "urn:x:nope") { id name } }`);
    assert.equal(result.data.recipe, null);
    assert.equal(seen[0].url, "/recipes/urn%3Ax%3Anope");
  });
});
