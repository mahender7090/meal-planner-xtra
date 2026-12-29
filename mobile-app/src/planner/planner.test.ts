import { createCatalogue } from "../catalogue/catalogue";
import { weekOf } from "../domain/calendar";
import { createPlanStore, PLAN_KEY } from "../store/planStore";
import { createFakeStorage, makeGate } from "../testing/fakeStorage";
import { createPlanner } from "./planner";

const DEMO_WEEK = weekOf("2027-01-04"); // Mon 4 Jan to Sun 10 Jan 2027
const ID = "urn:xtra:mealplanner:fixture:";
const RISOTTO = `${ID}libelle-lekker-1991`;
const STEW = `${ID}libelle-lekker-79605`;
const BUCHE = `${ID}libelle-lekker-buche-met-kerstboompjes-van-marsepein`;

function setup() {
  const disk = createFakeStorage();
  const store = createPlanStore(disk);
  let n = 0;
  const planner = createPlanner(store, createCatalogue(), () => `id-${++n}`);
  return { disk, store, planner };
}

describe("Planner.schedule (REQ-04 to REQ-07, REQ-10)", () => {
  it("REQ-04: saves Pompoenrisotto on Tue 5 Jan with its own id, the date and the recipe @id only", async () => {
    const { disk, planner, store } = setup();
    const result = await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    expect(result).toEqual({ ok: true, meal: { id: "id-1", date: "2027-01-05", recipeId: RISOTTO } });
    expect(JSON.parse(disk.data.get(PLAN_KEY) as string).meals).toEqual([
      { id: "id-1", date: "2027-01-05", recipeId: RISOTTO },
    ]);
    expect(await store.list(DEMO_WEEK)).toHaveLength(1);
  });

  it("REQ-05: a second recipe on the same day is a second meal on that day", async () => {
    const { planner, store } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    await planner.schedule(DEMO_WEEK, "2027-01-05", STEW);
    const meals = await store.list(DEMO_WEEK);
    expect(meals.filter((meal) => meal.date === "2027-01-05").map((meal) => meal.recipeId)).toEqual([RISOTTO, STEW]);
    expect(meals.filter((meal) => meal.date !== "2027-01-05")).toEqual([]);
  });

  it("REQ-06: rejects Sun 3 Jan 2027 in the week of 4 Jan and saves nothing", async () => {
    const { disk, planner } = setup();
    expect(await planner.schedule(DEMO_WEEK, "2027-01-03", RISOTTO)).toEqual({
      ok: false,
      reason: "date-outside-week",
    });
    expect(disk.writes).toBe(0);
  });

  it("REQ-06: rejects Mon 11 Jan 2027 in the week of 4 Jan and saves nothing", async () => {
    const { disk, planner } = setup();
    expect(await planner.schedule(DEMO_WEEK, "2027-01-11", RISOTTO)).toEqual({
      ok: false,
      reason: "date-outside-week",
    });
    expect(disk.writes).toBe(0);
  });

  it("REQ-06: rejects a date that is not a real calendar date", async () => {
    const { planner } = setup();
    expect(await planner.schedule(DEMO_WEEK, "2027-02-30", RISOTTO)).toMatchObject({ ok: false });
  });

  it("REQ-06: accepts Mon 4 Jan and Sun 10 Jan 2027, the first and last day", async () => {
    const { planner } = setup();
    expect(await planner.schedule(DEMO_WEEK, "2027-01-04", RISOTTO)).toMatchObject({ ok: true });
    expect(await planner.schedule(DEMO_WEEK, "2027-01-10", RISOTTO)).toMatchObject({ ok: true });
  });

  it("REQ-07: rejects the Buche recipe from pending/ and saves nothing", async () => {
    const { disk, planner } = setup();
    expect(await planner.schedule(DEMO_WEEK, "2027-01-05", BUCHE)).toEqual({
      ok: false,
      reason: "recipe-not-in-catalogue",
    });
    expect(disk.writes).toBe(0);
  });

  it("REQ-10: a failed write returns save-failed and leaves the earlier plan unchanged (INV-3)", async () => {
    const { disk, planner, store } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-04", STEW);
    disk.failWrites = true;
    expect(await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO)).toEqual({ ok: false, reason: "save-failed" });
    expect((await store.list(DEMO_WEEK)).map((meal) => meal.recipeId)).toEqual([STEW]);
  });

  it("gives every saved meal its own identity", async () => {
    const { planner } = setup();
    const first = await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    const second = await planner.schedule(DEMO_WEEK, "2027-01-07", RISOTTO);
    expect(first.ok && second.ok && first.meal.id !== second.meal.id).toBe(true);
  });
});

describe("Planner.schedule: repeat on one day (REQ-08, REQ-09)", () => {
  it("REQ-08: the same recipe on the same day asks first and saves nothing", async () => {
    const { disk, planner, store } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    const writes = disk.writes;
    const result = await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    expect(result).toEqual({
      ok: false,
      reason: "duplicate",
      existing: { id: "id-1", date: "2027-01-05", recipeId: RISOTTO },
    });
    expect(disk.writes).toBe(writes);
    expect(await store.list(DEMO_WEEK)).toHaveLength(1);
  });

  it("REQ-08: a different recipe on that day, or the same recipe on Wed 6 Jan, saves without a question", async () => {
    const { planner } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    expect(await planner.schedule(DEMO_WEEK, "2027-01-05", STEW)).toMatchObject({ ok: true });
    expect(await planner.schedule(DEMO_WEEK, "2027-01-06", RISOTTO)).toMatchObject({ ok: true });
  });

  it("REQ-09: Add again saves a second meal with its own identity, same date and recipe", async () => {
    const { disk, planner } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    const again = await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO, { confirmDuplicate: true });
    expect(again).toEqual({ ok: true, meal: { id: "id-2", date: "2027-01-05", recipeId: RISOTTO } });
    expect(JSON.parse(disk.data.get(PLAN_KEY) as string).meals).toEqual([
      { id: "id-1", date: "2027-01-05", recipeId: RISOTTO },
      { id: "id-2", date: "2027-01-05", recipeId: RISOTTO },
    ]);
  });

  it("REQ-09: a failed save after Add again returns save-failed and adds nothing", async () => {
    const { disk, planner, store } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    disk.failWrites = true;
    expect(await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO, { confirmDuplicate: true })).toEqual({
      ok: false,
      reason: "save-failed",
    });
    expect(await store.list(DEMO_WEEK)).toHaveLength(1);
  });

  it("REQ-08 double tap, recipe already on the day: both taps ask, nothing is saved", async () => {
    const { disk, planner, store } = setup();
    await planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    const writes = disk.writes;
    const [a, b] = await Promise.all([
      planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO),
      planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO),
    ]);
    expect([a, b].map((r) => !r.ok && r.reason)).toEqual(["duplicate", "duplicate"]);
    expect(disk.writes).toBe(writes);
    expect(await store.list(DEMO_WEEK)).toHaveLength(1);
  });

  it("REQ-08 double tap with a slow write, recipe not yet on the day: one meal saved, then the question", async () => {
    const { disk, planner, store } = setup();
    const { gate, open } = makeGate();
    disk.gate = gate;
    const first = planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    const second = planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO);
    open();
    expect(await first).toMatchObject({ ok: true });
    expect(await second).toMatchObject({ ok: false, reason: "duplicate" });
    expect(await store.list(DEMO_WEEK)).toHaveLength(1);
  });
});

describe("Planner.move and Planner.remove (REQ-14, REQ-15)", () => {
  async function risottoAndStew() {
    const s = setup();
    await s.planner.schedule(DEMO_WEEK, "2027-01-05", RISOTTO); // id-1
    await s.planner.schedule(DEMO_WEEK, "2027-01-05", STEW); // id-2
    return s;
  }

  it("REQ-14: moves the risotto to Thu 7 Jan; the stew stays; identity and recipe are kept", async () => {
    const { planner, store } = await risottoAndStew();
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-07")).toEqual({ ok: true });
    expect(await store.list(DEMO_WEEK)).toEqual([
      { id: "id-1", date: "2027-01-07", recipeId: RISOTTO },
      { id: "id-2", date: "2027-01-05", recipeId: STEW },
    ]);
  });

  it("REQ-14: refuses a day outside the shown week and changes nothing", async () => {
    const { disk, planner } = await risottoAndStew();
    const writes = disk.writes;
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-11")).toEqual({ ok: false, reason: "date-outside-week" });
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-03")).toEqual({ ok: false, reason: "date-outside-week" });
    expect(disk.writes).toBe(writes);
  });

  it("REQ-14: asks first when Thu 7 Jan already holds the same recipe; confirming moves it", async () => {
    const { planner, store } = await risottoAndStew();
    await planner.schedule(DEMO_WEEK, "2027-01-07", RISOTTO); // id-3 on Thursday
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-07")).toMatchObject({ ok: false, reason: "duplicate" });
    expect((await store.list(DEMO_WEEK)).find((m) => m.id === "id-1")?.date).toBe("2027-01-05");
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-07", { confirmDuplicate: true })).toEqual({ ok: true });
    expect((await store.list(DEMO_WEEK)).find((m) => m.id === "id-1")?.date).toBe("2027-01-07");
  });

  it("REQ-14: a failed move returns save-failed and the meal stays on its day", async () => {
    const { disk, planner, store } = await risottoAndStew();
    disk.failWrites = true;
    expect(await planner.move(DEMO_WEEK, "id-1", "2027-01-07")).toEqual({ ok: false, reason: "save-failed" });
    expect((await store.list(DEMO_WEEK)).find((m) => m.id === "id-1")?.date).toBe("2027-01-05");
  });

  it("REQ-15: removes only the stew", async () => {
    const { planner, store } = await risottoAndStew();
    expect(await planner.remove("id-2")).toEqual({ ok: true });
    expect(await store.list(DEMO_WEEK)).toEqual([{ id: "id-1", date: "2027-01-05", recipeId: RISOTTO }]);
  });

  it("REQ-15: a failed removal returns save-failed and keeps the meal", async () => {
    const { disk, planner, store } = await risottoAndStew();
    disk.failWrites = true;
    expect(await planner.remove("id-2")).toEqual({ ok: false, reason: "save-failed" });
    expect(await store.list(DEMO_WEEK)).toHaveLength(2);
  });

  it("REQ-18: a meal can be scheduled in the following week (Mon 11 Jan 2027)", async () => {
    const { planner, store } = await risottoAndStew();
    const nextWeek = weekOf("2027-01-11");
    expect(await planner.schedule(nextWeek, "2027-01-11", RISOTTO)).toMatchObject({ ok: true });
    expect((await store.list(nextWeek)).map((m) => m.date)).toEqual(["2027-01-11"]);
    expect(await store.list(DEMO_WEEK)).toHaveLength(2);
  });
});
