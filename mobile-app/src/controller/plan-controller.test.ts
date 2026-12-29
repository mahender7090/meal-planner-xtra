import { weekDays } from "../domain/dates";
import type { PlannedMeal } from "../domain/validation";
import type { PlanStore } from "../storage/plan-store";
import { PlanController } from "./plan-controller";

const POMPOEN = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const RUDOLF = "urn:xtra:mealplanner:fixture:libelle-lekker-75380";
const week = weekDays("2027-01-04");

class MemoryStore implements PlanStore {
  data: PlannedMeal[] = [];
  failNext = false;
  delayMs = 0;
  writes = 0;
  async load() {
    return this.data.map((m) => ({ ...m }));
  }
  async save(meals: readonly PlannedMeal[]) {
    if (this.delayMs) await new Promise((r) => setTimeout(r, this.delayMs));
    this.writes++;
    if (this.failNext) throw new Error("disk full");
    this.data = meals.map((m) => ({ ...m }));
  }
}

function setup() {
  const store = new MemoryStore();
  let n = 0;
  const make = () =>
    new PlanController({
      store,
      isInCatalogue: (id) => id === POMPOEN || id === RUDOLF,
      newId: () => `id-${++n}`,
    });
  return { store, make, controller: make() };
}

describe("PlanController", () => {
  it("stores a planned meal with its own id, the date and only the recipe id (REQ-04, INV-1)", async () => {
    const { controller, store } = setup();
    const result = await controller.schedule(week, "2027-01-05", POMPOEN);
    expect(result).toEqual({ ok: true, meal: { id: "id-1", date: "2027-01-05", recipeId: POMPOEN } });
    expect(store.data).toEqual([{ id: "id-1", date: "2027-01-05", recipeId: POMPOEN }]);
  });

  it("returns saved meals after a restart, a new controller on the same store (REQ-12)", async () => {
    const { controller, store, make } = setup();
    await controller.schedule(week, "2027-01-05", POMPOEN);
    const restarted = make();
    await restarted.load();
    expect(restarted.mealsOn("2027-01-05").map((m) => m.recipeId)).toEqual([POMPOEN]);
    expect(store.data).toHaveLength(1);
  });

  it("does not show a meal as saved when the write fails, and keeps earlier meals (REQ-13, INV-3)", async () => {
    const { controller, store } = setup();
    await controller.schedule(week, "2027-01-04", POMPOEN);
    store.failNext = true;
    const result = await controller.schedule(week, "2027-01-05", RUDOLF);
    expect(result).toEqual({ ok: false, reason: "save-failed" });
    expect(controller.getMeals()).toHaveLength(1);
    expect(controller.mealsOn("2027-01-05")).toHaveLength(0);
    expect(store.data).toHaveLength(1);
  });

  it("allows a retry after a failed save", async () => {
    const { controller, store } = setup();
    store.failNext = true;
    await controller.schedule(week, "2027-01-05", POMPOEN);
    store.failNext = false;
    expect((await controller.schedule(week, "2027-01-05", POMPOEN)).ok).toBe(true);
  });

  it("saves exactly one meal when Save is pressed twice quickly (REQ-11)", async () => {
    const { controller, store } = setup();
    store.delayMs = 10;
    const [a, b] = await Promise.all([
      controller.schedule(week, "2027-01-06", POMPOEN),
      controller.schedule(week, "2027-01-06", POMPOEN),
    ]);
    expect(a.ok).toBe(true);
    expect(b).toEqual({ ok: false, reason: "save-in-progress" });
    expect(controller.mealsOn("2027-01-06")).toHaveLength(1);
    expect(store.writes).toBe(1);
  });

  it("refuses a same-day duplicate even when it is not a double press (REQ-09)", async () => {
    const { controller } = setup();
    await controller.schedule(week, "2027-01-05", POMPOEN);
    const result = await controller.schedule(week, "2027-01-05", POMPOEN);
    expect(result).toEqual({ ok: false, reason: "duplicate-on-day" });
    expect(controller.mealsOn("2027-01-05")).toHaveLength(1);
  });

  it("does not write anything when validation fails (REQ-05, REQ-06)", async () => {
    const { controller, store } = setup();
    expect(await controller.schedule(week, "2027-01-03", POMPOEN)).toEqual({ ok: false, reason: "date-outside-week" });
    expect(await controller.schedule(week, "2027-01-05", "urn:unknown")).toEqual({
      ok: false,
      reason: "recipe-not-in-catalogue",
    });
    expect(store.writes).toBe(0);
  });

  it("saves several meals on one day and the same recipe on other days (REQ-08, REQ-10)", async () => {
    const { controller } = setup();
    await controller.schedule(week, "2027-01-05", POMPOEN);
    await controller.schedule(week, "2027-01-05", RUDOLF);
    await controller.schedule(week, "2027-01-07", POMPOEN);
    expect(controller.mealsOn("2027-01-05")).toHaveLength(2);
    expect(controller.mealsOn("2027-01-07")).toHaveLength(1);
  });
});
