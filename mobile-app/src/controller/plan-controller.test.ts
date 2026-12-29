import { createPlanController } from './plan-controller';
import { InMemoryPlanStore, PlanStore } from '../storage/plan-store';
import type { PlannedMeal } from '../domain/validation';

const POMPOEN = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';
const LAMS = 'urn:xtra:mealplanner:fixture:libelle-lekker-82250';
const RUDOLF = 'urn:xtra:mealplanner:fixture:libelle-lekker-75380';
const known = new Set([POMPOEN, LAMS, RUDOLF]);
const OPEN_WEEK = '2027-01-04';

function setup(store: PlanStore = new InMemoryPlanStore()) {
  let n = 0;
  const controller = createPlanController({
    store,
    isKnownRecipe: (id) => known.has(id),
    newId: () => `meal-${++n}`,
  });
  return { controller, store };
}

const save = (c: ReturnType<typeof setup>['controller'], date: string, recipeId: string) =>
  c.saveMeal({ openWeek: OPEN_WEEK, date, recipeId });

/** A store whose writes can be made to fail or to hang. */
class ControlledStore implements PlanStore {
  meals: PlannedMeal[] = [];
  failLoad = false;
  failSave = false;
  saveCalls = 0;
  private release: (() => void) | null = null;
  hold = false;

  async load() {
    if (this.failLoad) throw new Error('load failed');
    return [...this.meals];
  }
  async save(meals: readonly PlannedMeal[]) {
    this.saveCalls++;
    if (this.hold) await new Promise<void>((resolve) => (this.release = resolve));
    if (this.failSave) throw new Error('write failed');
    this.meals = [...meals];
  }
  finish() {
    this.release?.();
  }
}

describe('plan controller', () => {
  it('starts empty and valid (REQ-07)', async () => {
    const { controller } = setup();
    expect(await controller.load()).toEqual({ ok: true });
    expect(controller.getMeals()).toEqual([]);
  });

  it('saves a meal with its own id, date and recipe @id (REQ-04)', async () => {
    const { controller } = setup();
    await controller.load();
    const result = await save(controller, '2027-01-05', POMPOEN);
    expect(result).toEqual({
      ok: true,
      meal: { id: 'meal-1', date: '2027-01-05', recipeId: POMPOEN },
    });
    expect(controller.getMeals()).toEqual([{ id: 'meal-1', date: '2027-01-05', recipeId: POMPOEN }]);
  });

  it('saves the first and last day of the week (BR1)', async () => {
    const { controller } = setup();
    await controller.load();
    expect((await save(controller, '2027-01-04', POMPOEN)).ok).toBe(true);
    expect((await save(controller, '2027-01-10', LAMS)).ok).toBe(true);
    expect(controller.getMeals()).toHaveLength(2);
  });

  it('refuses dates outside the open week and saves nothing (REQ-05)', async () => {
    const { controller, store } = setup();
    await controller.load();
    expect(await save(controller, '2027-01-03', POMPOEN)).toEqual({
      ok: false,
      reason: 'date-outside-week',
    });
    expect(await save(controller, '2027-01-11', POMPOEN)).toEqual({
      ok: false,
      reason: 'date-outside-week',
    });
    expect(controller.getMeals()).toEqual([]);
    expect(await store.load()).toEqual([]);
  });

  it('refuses a recipe that is not in the catalogue (REQ-06)', async () => {
    const { controller } = setup();
    await controller.load();
    expect(await save(controller, '2027-01-05', 'urn:xtra:mealplanner:fixture:buche')).toEqual({
      ok: false,
      reason: 'recipe-not-in-catalogue',
    });
    expect(controller.getMeals()).toEqual([]);
  });

  it('allows two different meals on a day and refuses the same recipe twice (REQ-08, REQ-09)', async () => {
    const { controller } = setup();
    await controller.load();
    expect((await save(controller, '2027-01-05', POMPOEN)).ok).toBe(true);
    expect((await save(controller, '2027-01-05', RUDOLF)).ok).toBe(true);
    expect(await save(controller, '2027-01-05', POMPOEN)).toEqual({
      ok: false,
      reason: 'duplicate-on-day',
    });
    expect(controller.getMeals().filter((m) => m.recipeId === POMPOEN)).toHaveLength(1);
    expect(controller.getMeals()).toHaveLength(2);
  });

  it('allows the same recipe on another day (REQ-10)', async () => {
    const { controller } = setup();
    await controller.load();
    await save(controller, '2027-01-05', POMPOEN);
    expect((await save(controller, '2027-01-07', POMPOEN)).ok).toBe(true);
    expect(controller.getMeals()).toHaveLength(2);
  });

  it('submits once when Save is pressed twice (REQ-11, AD-6)', async () => {
    const store = new ControlledStore();
    const { controller } = setup(store);
    await controller.load();
    store.hold = true;
    const first = save(controller, '2027-01-06', POMPOEN);
    const second = save(controller, '2027-01-06', POMPOEN);
    expect(await second).toEqual({ ok: false, reason: 'save-in-progress' });
    store.finish();
    expect((await first).ok).toBe(true);
    expect(store.saveCalls).toBe(1);
    expect(controller.getMeals()).toHaveLength(1);
  });

  it('accepts a new save after the previous one ends', async () => {
    const { controller } = setup();
    await controller.load();
    await save(controller, '2027-01-06', POMPOEN);
    expect((await save(controller, '2027-01-06', RUDOLF)).ok).toBe(true);
  });

  it('does not show a failed save as saved and keeps earlier meals (REQ-13, INV-3)', async () => {
    const store = new ControlledStore();
    const { controller } = setup(store);
    await controller.load();
    await save(controller, '2027-01-05', POMPOEN);

    store.failSave = true;
    expect(await save(controller, '2027-01-06', LAMS)).toEqual({ ok: false, reason: 'save-failed' });
    expect(controller.getMeals()).toEqual([{ id: 'meal-1', date: '2027-01-05', recipeId: POMPOEN }]);
    expect(store.meals).toHaveLength(1);

    // The guard is released, so Save works again once storage recovers.
    store.failSave = false;
    expect((await save(controller, '2027-01-06', LAMS)).ok).toBe(true);
    expect(controller.getMeals()).toHaveLength(2);
  });

  it('keeps the plan across a restart (REQ-12)', async () => {
    const store = new InMemoryPlanStore();
    const first = setup(store).controller;
    await first.load();
    await save(first, '2027-01-05', POMPOEN);

    const afterRestart = setup(store).controller;
    await afterRestart.load();
    expect(afterRestart.getMeals()).toEqual([{ id: 'meal-1', date: '2027-01-05', recipeId: POMPOEN }]);
  });

  it('reports unreadable storage on load and shows an empty plan', async () => {
    const store = new ControlledStore();
    store.failLoad = true;
    const { controller } = setup(store);
    expect(await controller.load()).toEqual({ ok: false, reason: 'storage-unavailable' });
    expect(controller.getMeals()).toEqual([]);
  });

  it('notifies subscribers when the plan changes', async () => {
    const { controller } = setup();
    await controller.load();
    const listener = jest.fn();
    const unsubscribe = controller.subscribe(listener);
    await save(controller, '2027-01-05', POMPOEN);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    await save(controller, '2027-01-06', POMPOEN);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
