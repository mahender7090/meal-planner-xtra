import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";
import { loadCatalogue } from "./catalogue.js";
import { PlanStore } from "./store.js";

const CAT = resolve(__dirname, "../../initiative-store/exercise/data/recipes");
const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
let dir: string, dbPath: string, store: PlanStore, app: ReturnType<typeof buildApp>;

const post = (weekId: string, body: object) =>
  app.inject({ method: "POST", url: `/weeks/${weekId}/meals`, payload: body });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "mp-"));
  dbPath = join(dir, "t.sqlite");
  store = new PlanStore(dbPath);
  app = buildApp({ catalogue: loadCatalogue(CAT), store });
});
afterEach(() => { try { store.close(); } catch {} rmSync(dir, { recursive: true, force: true }); });

describe("catalogue", () => {
  it("lists 11 recipes by name, without the pending buche", async () => {
    const list = (await app.inject({ url: "/recipes" })).json();
    expect(list).toHaveLength(11);
    expect(list.map((r: any) => r.name)).toEqual([...list.map((r: any) => r.name)].sort((a, b) => a.localeCompare(b, "nl")));
    expect(JSON.stringify(list)).not.toMatch(/buche/i);
  });
  it("returns full recipe details by encoded @id", async () => {
    const r = (await app.inject({ url: `/recipes/${encodeURIComponent(RISOTTO)}` })).json();
    expect(r.name).toBe("Pompoenrisotto met pecorino");
    expect(r.category).toBe("Hoofdgerecht");
    expect(r.yield).toBe("4 personen");
    expect(r.ingredients[0]).toBe("300 g arborio- of carnarolirijst");
    expect(r.steps.length).toBeGreaterThan(0);
  });
  it("404s an unknown recipe", async () => {
    expect((await app.inject({ url: "/recipes/nope" })).statusCode).toBe(404);
  });
});

describe("add planned meal", () => {
  it("saves, shows on the date, and survives reopening the store (REQ-05, REQ-11)", async () => {
    const res = await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner" });
    expect(res.statusCode).toBe(201);
    store.close();
    store = new PlanStore(dbPath);
    app = buildApp({ catalogue: loadCatalogue(CAT), store });
    const week = (await app.inject({ url: "/weeks/2027-W01" })).json();
    expect(week.meals).toMatchObject([{ date: "2027-01-05", slot: "dinner", recipeId: RISOTTO }]);
  });
  it("stores only id, date, slot and recipe @id (INV-1, INV-10)", async () => {
    await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner" });
    await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-06", slot: "dinner" });
    const rows = new DatabaseSync(dbPath).prepare("SELECT * FROM planned_meal").all() as any[];
    expect(rows).toHaveLength(2);
    expect(Object.keys(rows[0]).sort()).toEqual(["created_at", "customer_id", "date", "id", "recipe_id", "slot", "week_id"]);
    expect(rows[0].id).not.toBe(rows[1].id);
    expect(rows[0].recipe_id).toBe(RISOTTO);
  });
  it("rejects a missing slot (REQ-06)", async () => {
    const res = await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05" });
    expect(res.statusCode).toBe(422);
    expect(res.json().errors[0].code).toBe("SLOT_REQUIRED");
    expect(store.mealsInWeek("2027-W01")).toEqual([]);
  });
  it.each(["2027-01-11", "2027-01-03"])("rejects date %s outside the week (REQ-14)", async (date) => {
    const res = await post("2027-W01", { recipeId: RISOTTO, date, slot: "dinner" });
    expect(res.statusCode).toBe(422);
    expect(res.json().errors[0]).toEqual({ code: "DATE_OUTSIDE_WEEK", params: { startDate: "2027-01-04", endDate: "2027-01-10" } });
    expect(store.mealsInWeek("2027-W01")).toEqual([]);
  });
  it("rejects a recipe outside the catalogue (INV-3)", async () => {
    const res = await post("2027-W01", { recipeId: "urn:x:y", date: "2027-01-05", slot: "lunch" });
    expect(res.json().errors[0].code).toBe("RECIPE_NOT_FOUND");
  });
  it("leaves the earlier plan intact when saving fails (REQ-13)", async () => {
    await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner" });
    store.close();
    const res = await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-06", slot: "lunch" });
    expect(res.statusCode).toBe(500);
    expect(res.json()).toMatchObject({ status: "failed", errors: [{ code: "SAVE_FAILED" }] });
    const reopened = new PlanStore(dbPath);
    expect(reopened.mealsInWeek("2027-W01")).toHaveLength(1);
    reopened.close();
  });
  it("transport for S2 exists: repeat on the same date needs confirmation, then saves", async () => {
    await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "lunch" });
    const again = await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner" });
    expect(again.json()).toEqual({ status: "needs-confirmation", reason: "SAME_RECIPE_SAME_DATE" });
    expect(store.mealsInWeek("2027-W01")).toHaveLength(1);
    const ok = await post("2027-W01", { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner", confirmed: true });
    expect(ok.statusCode).toBe(201);
  });
});

describe("change your mind (E02)", () => {
  const other = () => [...loadCatalogue(CAT).keys()].find((k) => k !== RISOTTO)!;
  const add = async (date: string, slot: string, recipeId = RISOTTO, confirmed?: boolean) =>
    (await post("2027-W01", { recipeId, date, slot, confirmed })).json().meal;
  const patch = (id: string, body: object) => app.inject({ method: "PATCH", url: `/weeks/2027-W01/meals/${id}`, payload: body });

  it("moves one meal, keeping its id and leaving others unchanged (REQ-01, 02)", async () => {
    const a = await add("2027-01-05", "dinner");
    const b = await add("2027-01-06", "lunch", other());
    const res = await patch(a.id, { date: "2027-01-08", slot: "dinner" });
    expect(res.json()).toMatchObject({ status: "saved", meal: { id: a.id, date: "2027-01-08", slot: "dinner" } });
    const meals = store.mealsInWeek("2027-W01");
    expect(meals.find((m) => m.id === a.id)).toMatchObject({ date: "2027-01-08" });
    expect(meals.find((m) => m.id === b.id)).toEqual(b);
  });
  it("moving to the same date and slot changes nothing", async () => {
    const a = await add("2027-01-05", "dinner");
    expect((await patch(a.id, { date: "2027-01-05", slot: "dinner" })).json().status).toBe("saved");
    expect(store.mealsInWeek("2027-W01")).toEqual([a]);
  });
  it("moving within the same date does not prompt for itself (AD-18)", async () => {
    const a = await add("2027-01-05", "lunch");
    const res = await patch(a.id, { date: "2027-01-05", slot: "dinner" });
    expect(res.json().status).toBe("saved");
  });
  it("asks to confirm a move onto a date with the same recipe (REQ-07)", async () => {
    await add("2027-01-06", "lunch");
    const a = await add("2027-01-05", "dinner");
    const res = await patch(a.id, { date: "2027-01-06", slot: "dinner" });
    expect(res.json()).toEqual({ status: "needs-confirmation", reason: "SAME_RECIPE_SAME_DATE" });
    expect(store.mealsInWeek("2027-W01").find((m) => m.id === a.id)!.date).toBe("2027-01-05");
    expect((await patch(a.id, { date: "2027-01-06", slot: "dinner", confirmed: true })).json().status).toBe("saved");
  });
  it("refuses a move that gives a date a 4th snack, but not a move within a full snack day (REQ-08)", async () => {
    const ids = [] as any[];
    for (let i = 0; i < 3; i++) ids.push(await add("2027-01-06", "snack", other(), true));
    const a = await add("2027-01-05", "snack", other(), true);
    const res = await patch(a.id, { date: "2027-01-06", slot: "snack" });
    expect(res.statusCode).toBe(422);
    expect(res.json().errors[0].code).toBe("SNACK_LIMIT_REACHED");
    expect(store.mealsInWeek("2027-W01").find((m) => m.id === a.id)!.date).toBe("2027-01-05");
    const inside = await patch(ids[0].id, { date: "2027-01-06", slot: "snack" });
    expect(inside.json().status).toBe("saved");
  });
  it("rejects a move outside the week or an unknown meal", async () => {
    const a = await add("2027-01-05", "dinner");
    expect((await patch(a.id, { date: "2027-01-11", slot: "dinner" })).json().errors[0].code).toBe("DATE_OUTSIDE_WEEK");
    const gone = await patch("nope", { date: "2027-01-06", slot: "dinner" });
    expect(gone.statusCode).toBe(404);
    expect(gone.json().errors[0].code).toBe("MEAL_NOT_FOUND");
  });
  it("removes only that meal and keeps another of the same recipe (REQ-04)", async () => {
    const a = await add("2027-01-05", "dinner");
    const b = await add("2027-01-07", "dinner");
    const res = await app.inject({ method: "DELETE", url: `/weeks/2027-W01/meals/${a.id}` });
    expect(res.json()).toEqual({ status: "removed", mealId: a.id });
    expect(store.mealsInWeek("2027-W01")).toEqual([b]);
    expect((await app.inject({ method: "DELETE", url: `/weeks/2027-W01/meals/${a.id}` })).statusCode).toBe(404);
  });
  it("restores a removed meal with its old id, and refuses an id in use (Undo)", async () => {
    const a = await add("2027-01-05", "dinner");
    await app.inject({ method: "DELETE", url: `/weeks/2027-W01/meals/${a.id}` });
    const put = () => app.inject({ method: "PUT", url: `/weeks/2027-W01/meals/${a.id}`, payload: { recipeId: RISOTTO, date: "2027-01-05", slot: "dinner" } });
    expect((await put()).statusCode).toBe(201);
    expect(store.mealsInWeek("2027-W01")).toEqual([a]);
    expect((await put()).statusCode).toBe(409);
  });
  it("leaves the plan intact when a move or removal fails to save (REQ-05)", async () => {
    const a = await add("2027-01-05", "dinner");
    store.close();
    expect((await patch(a.id, { date: "2027-01-06", slot: "dinner" })).statusCode).toBe(500);
    expect((await app.inject({ method: "DELETE", url: `/weeks/2027-W01/meals/${a.id}` })).json().errors[0].code).toBe("SAVE_FAILED");
    const reopened = new PlanStore(dbPath);
    expect(reopened.mealsInWeek("2027-W01")).toEqual([a]);
    reopened.close();
  });
});
