import { weekOf } from "../domain/calendar";
import { createFakeStorage, makeGate } from "../testing/fakeStorage";
import { createPlanStore, PLAN_KEY } from "./planStore";

const DEMO_WEEK = weekOf("2027-01-04");
const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const STEW = "urn:xtra:mealplanner:fixture:libelle-lekker-79605";

describe("plan store (INV-1, INV-3, AD-3, AD-5, AD-6)", () => {
  it("treats an absent key as an empty plan", async () => {
    const store = createPlanStore(createFakeStorage());
    expect(await store.list(DEMO_WEEK)).toEqual([]);
  });

  it("stores exactly id, date and recipeId, even if more fields are passed in", async () => {
    const disk = createFakeStorage();
    const store = createPlanStore(disk);
    await store.add({ id: "m1", date: "2027-01-05", recipeId: RISOTTO, name: "copied name" } as never);
    expect(JSON.parse(disk.data.get(PLAN_KEY) as string)).toEqual({
      version: 1,
      meals: [{ id: "m1", date: "2027-01-05", recipeId: RISOTTO }],
    });
  });

  it("lists only the meals whose date is in the asked week", async () => {
    const store = createPlanStore(createFakeStorage());
    await store.add({ id: "a", date: "2027-01-03", recipeId: RISOTTO }); // Sun, previous week
    await store.add({ id: "b", date: "2027-01-04", recipeId: RISOTTO }); // Mon, first day
    await store.add({ id: "c", date: "2027-01-10", recipeId: STEW }); // Sun, last day
    await store.add({ id: "d", date: "2027-01-11", recipeId: STEW }); // Mon, next week
    const ids = (await store.list(DEMO_WEEK)).map((meal) => meal.id);
    expect(ids).toEqual(["b", "c"]);
  });

  it("keeps the same meal after a restart (a new store on the same disk)", async () => {
    const disk = createFakeStorage();
    await createPlanStore(disk).add({ id: "m1", date: "2027-01-05", recipeId: RISOTTO });
    const afterRestart = createPlanStore(disk);
    expect(await afterRestart.list(DEMO_WEEK)).toEqual([{ id: "m1", date: "2027-01-05", recipeId: RISOTTO }]);
  });

  it("rejects a failed write and changes nothing, in memory or on disk (INV-3)", async () => {
    const disk = createFakeStorage();
    const store = createPlanStore(disk);
    await store.add({ id: "m1", date: "2027-01-05", recipeId: RISOTTO });
    const before = disk.data.get(PLAN_KEY);

    disk.failWrites = true;
    await expect(store.add({ id: "m2", date: "2027-01-05", recipeId: STEW })).rejects.toThrow();

    expect(disk.data.get(PLAN_KEY)).toBe(before);
    expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["m1"]);

    disk.failWrites = false; // the store keeps working after a failure
    await store.add({ id: "m3", date: "2027-01-06", recipeId: STEW });
    expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["m1", "m3"]);
  });

  it("runs writes one at a time, so two quick adds are both kept (AD-6)", async () => {
    const disk = createFakeStorage();
    const store = createPlanStore(disk);
    await Promise.all([
      store.add({ id: "x", date: "2027-01-05", recipeId: RISOTTO }),
      store.add({ id: "y", date: "2027-01-05", recipeId: STEW }),
    ]);
    expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["x", "y"]);
    expect(JSON.parse(disk.data.get(PLAN_KEY) as string).meals).toHaveLength(2);
  });

  it("refuses to read an unknown version and never overwrites it", async () => {
    const future = JSON.stringify({ version: 2, meals: [{ id: "z", date: "2027-01-05", recipeId: RISOTTO }] });
    const disk = createFakeStorage({ [PLAN_KEY]: future });
    const store = createPlanStore(disk);
    await expect(store.list(DEMO_WEEK)).rejects.toThrow();
    await expect(store.add({ id: "n", date: "2027-01-05", recipeId: STEW })).rejects.toThrow();
    expect(disk.data.get(PLAN_KEY)).toBe(future);
    expect(disk.writes).toBe(0);
  });

  it("treats text that is not JSON as a read failure", async () => {
    const store = createPlanStore(createFakeStorage({ [PLAN_KEY]: "not json" }));
    await expect(store.list(DEMO_WEEK)).rejects.toThrow();
  });

  describe("duplicate check inside the write queue (S3, AD-6)", () => {
    it("refuses the same recipe on the same day when asked to, and writes nothing", async () => {
      const disk = createFakeStorage();
      const store = createPlanStore(disk);
      await store.add({ id: "a", date: "2027-01-05", recipeId: RISOTTO });
      const writes = disk.writes;
      const outcome = await store.add({ id: "b", date: "2027-01-05", recipeId: RISOTTO }, { unlessDuplicate: true });
      expect(outcome).toEqual({ done: false, existing: { id: "a", date: "2027-01-05", recipeId: RISOTTO } });
      expect(disk.writes).toBe(writes);
    });

    it("allows a different recipe on the same day, and the same recipe on another day", async () => {
      const store = createPlanStore(createFakeStorage());
      await store.add({ id: "a", date: "2027-01-05", recipeId: RISOTTO });
      expect(await store.add({ id: "b", date: "2027-01-05", recipeId: STEW }, { unlessDuplicate: true })).toEqual({ done: true });
      expect(await store.add({ id: "c", date: "2027-01-06", recipeId: RISOTTO }, { unlessDuplicate: true })).toEqual({ done: true });
    });

    it("saves a second copy when the customer confirmed (no unlessDuplicate)", async () => {
      const store = createPlanStore(createFakeStorage());
      await store.add({ id: "a", date: "2027-01-05", recipeId: RISOTTO });
      await store.add({ id: "b", date: "2027-01-05", recipeId: RISOTTO });
      expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["a", "b"]);
    });

    it("sees a write that is still in progress: two quick adds of a new recipe save one and refuse one", async () => {
      const disk = createFakeStorage();
      const store = createPlanStore(disk);
      const { gate, open } = makeGate();
      disk.gate = gate; // the first write is held open while the second add arrives
      const first = store.add({ id: "x", date: "2027-01-05", recipeId: RISOTTO }, { unlessDuplicate: true });
      const second = store.add({ id: "y", date: "2027-01-05", recipeId: RISOTTO }, { unlessDuplicate: true });
      open();
      expect(await first).toEqual({ done: true });
      expect(await second).toEqual({ done: false, existing: { id: "x", date: "2027-01-05", recipeId: RISOTTO } });
      expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["x"]);
    });
  });

  describe("move and remove (S4, BR6, INV-1, INV-3)", () => {
    async function twoMealsOnTuesday() {
      const disk = createFakeStorage();
      const store = createPlanStore(disk);
      await store.add({ id: "risotto", date: "2027-01-05", recipeId: RISOTTO });
      await store.add({ id: "stew", date: "2027-01-05", recipeId: STEW });
      return { disk, store };
    }

    it("moves only that meal's date and keeps its identity and recipe", async () => {
      const { store } = await twoMealsOnTuesday();
      expect(await store.move("risotto", "2027-01-07")).toEqual({ done: true });
      expect(await store.list(DEMO_WEEK)).toEqual([
        { id: "risotto", date: "2027-01-07", recipeId: RISOTTO },
        { id: "stew", date: "2027-01-05", recipeId: STEW },
      ]);
    });

    it("keeps the move after a restart", async () => {
      const { disk, store } = await twoMealsOnTuesday();
      await store.move("risotto", "2027-01-07");
      const after = await createPlanStore(disk).list(DEMO_WEEK);
      expect(after.find((meal) => meal.id === "risotto")?.date).toBe("2027-01-07");
    });

    it("asks first when the target day already holds the same recipe, and moves nothing", async () => {
      const { disk, store } = await twoMealsOnTuesday();
      await store.add({ id: "risotto-thu", date: "2027-01-07", recipeId: RISOTTO });
      const before = disk.data.get(PLAN_KEY);
      const outcome = await store.move("risotto", "2027-01-07", { unlessDuplicate: true });
      expect(outcome).toEqual({ done: false, existing: { id: "risotto-thu", date: "2027-01-07", recipeId: RISOTTO } });
      expect(disk.data.get(PLAN_KEY)).toBe(before);
    });

    it("does not count the moving meal itself as a duplicate", async () => {
      const { store } = await twoMealsOnTuesday();
      expect(await store.move("risotto", "2027-01-05", { unlessDuplicate: true })).toEqual({ done: true });
    });

    it("rejects a move of a meal that does not exist and writes nothing", async () => {
      const { disk, store } = await twoMealsOnTuesday();
      const writes = disk.writes;
      await expect(store.move("ghost", "2027-01-07")).rejects.toThrow();
      expect(disk.writes).toBe(writes);
    });

    it("a failed move leaves the meal on its original day", async () => {
      const { disk, store } = await twoMealsOnTuesday();
      disk.failWrites = true;
      await expect(store.move("risotto", "2027-01-07")).rejects.toThrow();
      expect((await store.list(DEMO_WEEK)).find((meal) => meal.id === "risotto")?.date).toBe("2027-01-05");
    });

    it("removes only that meal", async () => {
      const { store } = await twoMealsOnTuesday();
      await store.remove("stew");
      expect(await store.list(DEMO_WEEK)).toEqual([{ id: "risotto", date: "2027-01-05", recipeId: RISOTTO }]);
    });

    it("a failed removal keeps the meal", async () => {
      const { disk, store } = await twoMealsOnTuesday();
      disk.failWrites = true;
      await expect(store.remove("stew")).rejects.toThrow();
      expect((await store.list(DEMO_WEEK)).map((meal) => meal.id)).toEqual(["risotto", "stew"]);
    });
  });
});
