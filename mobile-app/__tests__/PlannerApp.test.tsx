import React from 'react';
import ReactTestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PlannerApp, type RootParams } from '../src/PlannerApp';
import type { NavigationContainerRef } from '@react-navigation/native';
import type { MoveMealResult, PlanMealInput, PlanMealResult, PlannerApi, PlannedMeal, Recipe, RecipeSummary, RemoveOutcome, Week } from '../src/api';
import { fetchWithTimeout } from '../src/api';
import { addDays, isoWeek, mondayOf, weekDays } from '../src/dates';

const RISOTTO = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';
const CAMEMBERT = 'urn:xtra:mealplanner:fixture:libelle-lekker-90338';
const RECIPES: RecipeSummary[] = [
  { id: CAMEMBERT, name: 'Camembertkroketjes', category: 'Hapje' },
  { id: RISOTTO, name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht' },
];

const RUDOLFJES = 'urn:xtra:mealplanner:fixture:libelle-lekker-75380';
// Text copied from the catalogue files (Dutch, unchanged).
const FULL: Record<string, Recipe> = {
  [RISOTTO]: {
    id: RISOTTO, name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht', yield: '4 personen',
    ingredients: ['300 g arborio- of carnarolirijst', '400 g hokkaidopompoen', '2 el geraspte pecorino'],
    steps: [{ position: 1, text: 'Fruit sjalot en rijst, blus met wijn en voeg warme bouillon geleidelijk toe.' }, { position: 2, text: 'Roer pecorino en mascarpone door de gare rijst en laat kort rusten.' }, { position: 3, text: 'Bak de pompoenblokjes apart en serveer ze op de risotto met nootmuskaat en pompoenpitolie.' }],
    source: 'https://www.libelle-lekker.be/bekijk-recept/1991/pompoenrisotto-met-pecorino-1',
  },
  [RUDOLFJES]: { id: RUDOLFJES, name: 'Rudolfjes', category: 'Dessert', yield: '25 stuks', ingredients: ['1 pak koekjes'], steps: [{ position: 1, text: 'Maak de koekjes.' }], source: null },
};

/** A scripted server: the test decides what each save answers. It does not re-implement the backend rules. */
class FakeApi implements PlannerApi {
  meals: PlannedMeal[] = [];
  weekCalls: string[] = [];
  planCalls: PlanMealInput[] = [];
  weekError = false;
  recipeCalls: string[] = [];
  recipeError = false;
  catalogue: Record<string, Recipe> = { ...FULL };
  nextPlan: ((i: PlanMealInput) => Promise<PlanMealResult>) | null = null;
  moveCalls: { id: string; date: string }[] = [];
  removeCalls: string[] = [];
  nextMove: (() => Promise<MoveMealResult>) | null = null;
  nextRemove: (() => Promise<RemoveOutcome>) | null = null;
  async moveMeal(i: { id: string; date: string }): Promise<MoveMealResult> {
    this.moveCalls.push(i);
    if (this.nextMove) return this.nextMove();
    const m = this.meals.find(x => x.id === i.id);
    if (!m) return { outcome: 'NOT_FOUND', plannedMeal: null };
    m.date = i.date;
    return { outcome: 'MOVED', plannedMeal: m };
  }
  async removeMeal(id: string): Promise<RemoveOutcome> {
    this.removeCalls.push(id);
    if (this.nextRemove) return this.nextRemove();
    const n = this.meals.length;
    this.meals = this.meals.filter(x => x.id !== id);
    return this.meals.length < n ? 'REMOVED' : 'NOT_FOUND';
  }
  async week(id: string): Promise<Week> {
    this.weekCalls.push(id);
    if (this.weekError) throw new Error('down');
    const monday = [...Array(400).keys()].map(i => addDays('2026-01-01', i)).find(d => mondayOf(d) === d && isoWeek(d) === id)!;
    const days = weekDays(monday);
    return { week: id, startDate: days[0], endDate: days[6], days: days.map(date => ({ date, meals: this.meals.filter(m => m.date === date) })) };
  }
  async recipes() { return RECIPES; }
  async recipe(id: string) {
    this.recipeCalls.push(id);
    if (this.recipeError) throw new Error('down');
    return this.catalogue[id] ?? null;
  }
  async planMeal(i: PlanMealInput): Promise<PlanMealResult> {
    this.planCalls.push(i);
    if (this.nextPlan) return this.nextPlan(i);
    const meal: PlannedMeal = { id: `m${this.meals.length + 1}`, date: i.date, recipeId: i.recipeId, recipeFound: true, recipeName: RECIPES.find(r => r.id === i.recipeId)!.name };
    this.meals.push(meal);
    return { outcome: 'SAVED', plannedMeal: meal };
  }
}

const text = (n: ReactTestInstance): string => n.children.map(c => (typeof c === 'string' ? c : text(c))).join('');
const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => { for (const r of mounted.splice(0)) await act(async () => { r.unmount(); }); });
async function mount(api: PlannerApi, iso = '2027-01-06T10:00:00Z') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  const nav = React.createRef<NavigationContainerRef<RootParams>>();
  await act(async () => { r = ReactTestRenderer.create(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 780 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}><PlannerApp api={api} now={() => new Date(iso)} navigationRef={nav} /></SafeAreaProvider>); });
  mounted.push(r);
  const find = (id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
  const one = (id: string) => { const f = find(id); if (f.length !== 1) throw new Error(`${id}: ${f.length} matches`); return f[0]; };
  const press = async (id: string) => {
    const node = r.root.findAll(n => n.props.testID === id && typeof n.props.onPress === 'function')[0];
    if (!node) throw new Error(`nothing pressable with testID ${id}`);
    await act(async () => { node.props.onPress(); });
  };
  const back = async () => { await act(async () => { nav.current!.goBack(); }); };
  return { r, find, one, press, back, nav, text: (id: string) => text(one(id)) };
}

describe('week view (E01-REQ-01 to 03)', () => {
  it('opens on the ISO week that contains today and lists all seven days as empty', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    expect(ui.text('week-label')).toBe('Week 2027-W01 · 4 Jan – 10 Jan 2027');
    expect(api.weekCalls).toEqual(['2027-W01']);
    for (const d of weekDays('2027-01-04')) expect(ui.text(`empty-${d}`)).toBe('Nothing planned');
  });

  it('opens New Year days on 2026-W53, not 2027-W01', async () => {
    const ui = await mount(new FakeApi(), '2027-01-03T12:00:00Z');
    expect(ui.text('week-label')).toBe('Week 2026-W53 · 28 Dec – 3 Jan 2027');
  });

  it('reads today in Brussels time, not UTC', async () => {
    const ui = await mount(new FakeApi(), '2027-01-03T23:30:00Z'); // 00:30 Monday 4 Jan in Brussels
    expect(ui.text('week-label')).toBe('Week 2027-W01 · 4 Jan – 10 Jan 2027');
  });

  it('steps to the next and the previous week', async () => {
    const api = new FakeApi();
    const ui = await mount(api, '2027-01-03T12:00:00Z');
    await ui.press('next-week');
    expect(ui.text('week-label')).toContain('2027-W01');
    await ui.press('prev-week');
    await ui.press('prev-week');
    expect(ui.text('week-label')).toContain('2026-W52');
    expect(api.weekCalls).toEqual(['2026-W53', '2027-W01', '2026-W53', '2026-W52']);
  });

  it('shows a load error with a retry instead of an empty week when the plan cannot be read', async () => {
    const api = new FakeApi();
    api.weekError = true;
    const ui = await mount(api);
    expect(ui.find('load-error')).toHaveLength(1);
    expect(ui.find('empty-2027-01-04')).toHaveLength(0);
    api.weekError = false;
    await ui.press('retry-load');
    expect(ui.text('empty-2027-01-04')).toBe('Nothing planned');
  });
});

describe('plan a meal (E01-REQ-04 to 11)', () => {
  it('lists the recipes for the chosen day, saves the meal and shows it under that day', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    await ui.press('add-meal-2027-01-05');
    expect(ui.text('recipe-list')).toContain('Pompoenrisotto met pecorino');
    expect(ui.text('recipe-list')).toContain('Camembertkroketjes');
    await ui.press(`recipe-${RISOTTO}`);
    await ui.press('sheet-add');
    expect(api.planCalls).toEqual([{ week: '2027-W01', date: '2027-01-05', recipeId: RISOTTO }]);
    expect(ui.text('day-2027-01-05')).toContain('Pompoenrisotto met pecorino');
    expect(ui.find('empty-2027-01-05')).toHaveLength(0);
    expect(ui.find('empty-2027-01-06')).toHaveLength(1);
    expect(ui.text('snack')).toBe('Added to Tuesday 5 January.');
  });

  it('lets the customer pick another day of the open week in the sheet, and only those seven days', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${CAMEMBERT}`);
    expect(ui.find('chip-2027-01-03')).toHaveLength(0);
    expect(ui.find('chip-2027-01-11')).toHaveLength(0);
    await ui.press('chip-2027-01-10'); // the last day of the week
    expect(ui.text('sheet-add')).toBe('Add to Sunday 10 January');
    await ui.press('sheet-add');
    expect(api.planCalls[0].date).toBe('2027-01-10');
    expect(ui.text('day-2027-01-10')).toContain('Camembertkroketjes');
  });

  it('shows several meals on one day', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    for (const id of [RISOTTO, CAMEMBERT]) {
      await ui.press('add-meal-2027-01-05');
      await ui.press(`recipe-${id}`);
      await ui.press('sheet-add');
    }
    const day = ui.text('day-2027-01-05');
    expect(day).toContain('Pompoenrisotto met pecorino');
    expect(day).toContain('Camembertkroketjes');
  });

  it('TC-020: a double tap on Add saves once, closes the sheet and shows no warning', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    const add = ui.r.root.findAll(n => n.props.testID === 'sheet-add' && typeof n.props.onPress === 'function')[0];
    await act(async () => { add.props.onPress(); await add.props.onPress(); });      // first save succeeds and the sheet closes; the second tap is the same handler again
    expect(api.planCalls).toHaveLength(1);
    expect(ui.find('sheet-message')).toHaveLength(0);
    expect(ui.find('sheet-add')).toHaveLength(0);                                    // sheet closed, no warning reopened it
    expect(text(ui.one('day-2027-01-05')).match(/Pompoenrisotto/g)).toHaveLength(1);
  });

  it('keeps the sheet open with the already-planned message and shows one meal', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    await ui.press('sheet-add');
    api.nextPlan = async i => ({ outcome: 'ALREADY_PLANNED', plannedMeal: api.meals.find(m => m.date === i.date && m.recipeId === i.recipeId)! });
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    await ui.press('sheet-add');
    expect(ui.text('sheet-message')).toBe('Pompoenrisotto met pecorino is already planned for Tuesday 5 January.');
    expect(ui.find('sheet-add')).toHaveLength(1);                       // sheet still open
    await ui.press('sheet-cancel');
    await ui.back();
    expect(text(ui.one('day-2027-01-05')).match(/Pompoenrisotto/g)).toHaveLength(1);
  });

  it('does not show a meal as saved when the save fails, says so, offers Try again and refetches the week', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    api.nextPlan = async () => ({ outcome: 'SAVE_FAILED', plannedMeal: null });
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    const before = api.weekCalls.length;
    await ui.press('sheet-add');
    expect(ui.text('sheet-message')).toBe("Couldn't save. Your plan has not changed.");
    expect(ui.text('sheet-add')).toBe('Try again');
    expect(api.weekCalls.length).toBe(before + 1);                      // AD-15
    await ui.press('sheet-cancel');
    await ui.back();
    expect(ui.text('empty-2027-01-05')).toBe('Nothing planned');
    expect(ui.find('snack')).toHaveLength(0);
  });

  it('Try again after a failed save saves the meal', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    api.nextPlan = async () => ({ outcome: 'SAVE_FAILED', plannedMeal: null });
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    await ui.press('sheet-add');
    api.nextPlan = null;
    await ui.press('sheet-add');
    expect(ui.text('day-2027-01-05')).toContain('Pompoenrisotto met pecorino');
  });

  it.each([
    ['DATE_OUTSIDE_WEEK', 'Tuesday 5 January is not in this week (4 Jan – 10 Jan). Pick a day from this week.'],
    ['RECIPE_NOT_IN_CATALOGUE', 'That recipe is not in the catalogue.'],
  ] as const)('shows the message for %s and saves nothing', async (outcome, message) => {
    const api = new FakeApi();
    const ui = await mount(api);
    api.nextPlan = async () => ({ outcome, plannedMeal: null });
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    await ui.press('sheet-add');
    expect(ui.text('sheet-message')).toBe(message);
    await ui.press('sheet-cancel');
    await ui.back();
    expect(ui.text('empty-2027-01-05')).toBe('Nothing planned');
  });

  it('sends only one save when the button is pressed twice quickly (INV-8 on the client side)', async () => {
    const api = new FakeApi();
    let release!: () => void;
    api.nextPlan = i => new Promise(res => { release = () => res({ outcome: 'SAVED', plannedMeal: { id: 'm1', date: i.date, recipeId: i.recipeId, recipeFound: true, recipeName: 'Pompoenrisotto met pecorino' } }); });
    const ui = await mount(api);
    await ui.press('add-meal-2027-01-05');
    await ui.press(`recipe-${RISOTTO}`);
    const node = ui.r.root.findAll(n => n.props.testID === 'sheet-add' && typeof n.props.onPress === 'function')[0];
    await act(async () => { node.props.onPress(); node.props.onPress(); });
    expect(api.planCalls).toHaveLength(1);
    await act(async () => { release(); });
  });

  it('plans in a different week when the customer has stepped there', async () => {
    const api = new FakeApi();
    const ui = await mount(api);
    await ui.press('next-week');
    await ui.press('add-meal-2027-01-11');
    await ui.press(`recipe-${CAMEMBERT}`);
    await ui.press('sheet-add');
    expect(api.planCalls).toEqual([{ week: '2027-W02', date: '2027-01-11', recipeId: CAMEMBERT }]);
    expect(ui.text('week-label')).toContain('2027-W02');
  });
});

describe('read the recipe of a planned meal (E01-REQ-13 to 15)', () => {
  const planned = (api: FakeApi, date: string, recipeId: string, name: string, found = true) =>
    api.meals.push({ id: `m${api.meals.length + 1}`, date, recipeId, recipeFound: found, recipeName: found ? name : null });

  it('shows name, category, yield, every ingredient and the steps in order, read from the catalogue by @id', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(api.recipeCalls).toEqual([RISOTTO]);
    expect(ui.text('recipe-name')).toBe('Pompoenrisotto met pecorino');
    expect(ui.text('recipe-category')).toBe('Hoofdgerecht');
    expect(ui.text('recipe-yield')).toBe('4 personen');
    expect(ui.text('ingredient-0')).toBe('• 300 g arborio- of carnarolirijst');
    expect(ui.text('ingredient-2')).toBe('• 2 el geraspte pecorino');
    expect(ui.text('step-1')).toBe('1. Fruit sjalot en rijst, blus met wijn en voeg warme bouillon geleidelijk toe.');
    expect(ui.text('step-3')).toContain('Bak de pompoenblokjes apart');
  });

  it('shows the yield exactly as written, even when it is not a number of people', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-06', RUDOLFJES, 'Rudolfjes');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(ui.text('recipe-category')).toBe('Dessert');
    expect(ui.text('recipe-yield')).toBe('25 stuks');
  });

  it('shows the source as plain text that cannot be followed', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(ui.text('recipe-source')).toBe('Source: https://www.libelle-lekker.be/bekijk-recept/1991/pompoenrisotto-met-pecorino-1');
    const node = ui.r.root.findAll(n => n.props.testID === 'recipe-source')[0];
    expect(node.props.onPress).toBeUndefined();
    expect(ui.r.root.findAll(n => n.props.testID === 'recipe-source' && typeof n.props.onPress === 'function')).toHaveLength(0);
  });

  it('shows no source line for a recipe without one', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-06', RUDOLFJES, 'Rudolfjes');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(ui.find('recipe-source')).toHaveLength(0);
  });

  it('reads the catalogue each time it opens: an edited ingredient shows on the next open', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(ui.text('ingredient-1')).toBe('• 400 g hokkaidopompoen');
    await ui.back();
    api.catalogue = { ...FULL, [RISOTTO]: { ...FULL[RISOTTO], ingredients: ['300 g arborio- of carnarolirijst', '500 g butternutpompoen'] } };
    await ui.press('meal-m1');
    expect(ui.text('ingredient-1')).toBe('• 500 g butternutpompoen');
    expect(api.recipeCalls).toEqual([RISOTTO, RISOTTO]);
  });

  it('writes nothing to the plan when a meal is opened', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(api.planCalls).toEqual([]);
    expect(api.meals).toHaveLength(1);
  });

  it('tells the customer when the recipe cannot be found, and the meal stays on its day', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, '', false);
    api.catalogue = {};
    const ui = await mount(api);
    expect(ui.text('meal-m1')).toBe('Recipe not found');
    await ui.press('meal-m1');
    expect(ui.text('recipe-missing')).toBe("We can't find this recipe any more. It is still on your plan.");
    expect(ui.find('recipe-name')).toHaveLength(0);
    await ui.press('recipe-back-to-week');
    expect(ui.find('meal-m1')).toHaveLength(1);
    expect(api.meals).toHaveLength(1);
  });

  it('shows a retry, not a recipe, when the server cannot be reached', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    api.recipeError = true;
    const ui = await mount(api);
    await ui.press('meal-m1');
    expect(ui.text('recipe-error')).toBe("Couldn't load the recipe.");
    api.recipeError = false;
    await ui.press('recipe-retry');
    expect(ui.text('recipe-name')).toBe('Pompoenrisotto met pecorino');
  });

  it('opens the right recipe when a day holds two meals', async () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    planned(api, '2027-01-05', RUDOLFJES, 'Rudolfjes');
    const ui = await mount(api);
    await ui.press('meal-m2');
    expect(ui.text('recipe-name')).toBe('Rudolfjes');
  });
});

describe('move or remove a planned meal (E02-REQ-01 to 08)', () => {
  const planned = (api: FakeApi, date: string, recipeId: string, name: string) =>
    api.meals.push({ id: `m${api.meals.length + 1}`, date, recipeId, recipeFound: true, recipeName: name });
  const open = async (ui: Awaited<ReturnType<typeof mount>>, id: string) => { await ui.press(`meal-${id}`); await ui.press('meal-actions'); };
  const seed = () => {
    const api = new FakeApi();
    planned(api, '2027-01-05', RISOTTO, 'Pompoenrisotto met pecorino');
    planned(api, '2027-01-05', CAMEMBERT, 'Camembertkroketjes');
    planned(api, '2027-01-07', RISOTTO, 'Pompoenrisotto met pecorino');
    return api;
  };

  it('offers Move and Remove from the meal, also when the recipe itself cannot be shown', async () => {
    const api = seed();
    api.catalogue = {};
    const ui = await mount(api);
    await open(ui, 'm1');
    expect(ui.find('action-move')).toHaveLength(1);
    expect(ui.find('action-remove')).toHaveLength(1);
  });

  it('moves a meal to another day of the week, shows it there and not on the old day, and says so', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm2');
    await ui.press('action-move');
    expect(ui.text('move-confirm')).toBe('Pick a day');
    await ui.press('move-chip-2027-01-08');
    expect(ui.text('move-confirm')).toBe('Move to Friday 8 January');
    await ui.press('move-confirm');
    expect(api.moveCalls).toEqual([{ id: 'm2', date: '2027-01-08' }]);
    expect(ui.text('snack')).toBe('Moved to Friday 8 January.');
    expect(ui.find('move-confirm')).toHaveLength(0);                 // sheet closed, back on the week
    expect(ui.text('day-2027-01-08')).toContain('Camembertkroketjes');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
    expect(ui.text('day-2027-01-05')).toContain('Pompoenrisotto met pecorino');
  });

  it('moves a meal to next week and shows that week, with the meal on its new day', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm3');
    await ui.press('action-move');
    await ui.press('move-next-week');
    expect(ui.text('move-week-label')).toBe('11 Jan – 17 Jan 2027');
    await ui.press('move-chip-2027-01-11');
    await ui.press('move-confirm');
    expect(ui.text('week-label')).toBe('Week 2027-W02 · 11 Jan – 17 Jan 2027');
    expect(ui.text('day-2027-01-11')).toContain('Pompoenrisotto met pecorino');
    expect(api.weekCalls).toContain('2027-W02');
  });

  it('moves a meal to the week before, crossing into 2026-W53', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm2');
    await ui.press('action-move');
    await ui.press('move-prev-week');
    await ui.press('move-chip-2027-01-03');
    await ui.press('move-confirm');
    expect(ui.text('week-label')).toBe('Week 2026-W53 · 28 Dec – 3 Jan 2027');
    expect(ui.text('day-2027-01-03')).toContain('Camembertkroketjes');
  });

  it('cannot pick the day the meal is already on', async () => {
    const ui = await mount(seed());
    await open(ui, 'm1');
    await ui.press('action-move');
    const chip = ui.one('move-chip-2027-01-05');
    expect(chip.props.onPress).toBeUndefined();
    expect(chip.props.accessibilityState.disabled).toBe(true);
  });

  it('keeps the sheet open with the already-planned message when the day holds the same recipe, and changes nothing', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextMove = async () => ({ outcome: 'ALREADY_PLANNED', plannedMeal: api.meals[0] });
    await open(ui, 'm3');
    await ui.press('action-move');
    await ui.press('move-chip-2027-01-05');
    await ui.press('move-confirm');
    expect(ui.text('sheet-message')).toBe('Pompoenrisotto met pecorino is already planned for Tuesday 5 January.');
    expect(ui.find('move-confirm')).toHaveLength(1);
    expect(ui.find('snack')).toHaveLength(0);
    await ui.press('move-cancel');
    await ui.back();
    expect(ui.text('day-2027-01-07')).toContain('Pompoenrisotto met pecorino');
  });

  it('says the change did not save, offers Try again, refetches, and Try again moves the meal', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextMove = async () => ({ outcome: 'SAVE_FAILED', plannedMeal: null });
    await open(ui, 'm2');
    await ui.press('action-move');
    await ui.press('move-chip-2027-01-08');
    const before = api.weekCalls.length;
    await ui.press('move-confirm');
    expect(ui.text('sheet-message')).toBe("Couldn't save the change. Your plan is as it was.");
    expect(ui.text('move-confirm')).toBe('Try again');
    expect(api.weekCalls.length).toBe(before + 1);                   // AD-15
    expect(ui.find('snack')).toHaveLength(0);
    api.nextMove = null;
    await ui.press('move-confirm');
    expect(ui.text('day-2027-01-08')).toContain('Camembertkroketjes');
  });

  it('a double press on Move sends one request', async () => {
    const api = seed();
    const ui = await mount(api);
    let release!: () => void;
    api.nextMove = () => new Promise(ok => { release = () => ok({ outcome: 'MOVED', plannedMeal: null }); });
    await open(ui, 'm2');
    await ui.press('action-move');
    await ui.press('move-chip-2027-01-08');
    const btn = ui.r.root.findAll(n => n.props.testID === 'move-confirm' && typeof n.props.onPress === 'function')[0];
    await act(async () => { btn.props.onPress(); btn.props.onPress(); });
    expect(api.moveCalls).toHaveLength(1);
    await act(async () => { release(); });
  });

  it('asks before removing and keeps the meal when the customer chooses Keep it', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm2');
    await ui.press('action-remove');
    expect(text(ui.r.root)).toContain("Remove Camembertkroketjes from Tuesday 5 January?");
    expect(text(ui.r.root)).toContain("This can't be undone. The recipe stays in the list.");
    expect(ui.text('remove-cancel')).toBe('Keep it');
    await ui.press('remove-cancel');
    expect(api.removeCalls).toEqual([]);
    await ui.back();
    expect(ui.text('day-2027-01-05')).toContain('Camembertkroketjes');
  });

  it('removes only that meal after confirming, and the recipe stays in the list', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm2');
    await ui.press('action-remove');
    await ui.press('remove-confirm');
    expect(api.removeCalls).toEqual(['m2']);
    expect(ui.text('snack')).toBe('Removed from your plan.');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
    expect(ui.text('day-2027-01-05')).toContain('Pompoenrisotto met pecorino');
    expect(ui.text('day-2027-01-07')).toContain('Pompoenrisotto met pecorino');
    await ui.press('add-meal-2027-01-06');
    expect(text(ui.one('recipe-list'))).toContain('Camembertkroketjes');
  });

  it('shows a day as empty again after its last meal is removed', async () => {
    const api = seed();
    const ui = await mount(api);
    await open(ui, 'm3');
    await ui.press('action-remove');
    await ui.press('remove-confirm');
    expect(ui.text('empty-2027-01-07')).toBe('Nothing planned');
  });

  it('keeps the meal and says so when the removal does not save, and Try again removes it', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextRemove = async () => 'SAVE_FAILED';
    await open(ui, 'm2');
    await ui.press('action-remove');
    await ui.press('remove-confirm');
    expect(ui.text('sheet-message')).toBe("Couldn't save the change. Your plan is as it was.");
    expect(ui.text('remove-confirm')).toBe('Try again');
    expect(api.meals).toHaveLength(3);
    api.nextRemove = null;
    await ui.press('remove-confirm');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
  });

  it('treats a meal that is already gone as removed and shows the week as the server holds it', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextRemove = async () => { api.meals = api.meals.filter(m => m.id !== 'm2'); return 'NOT_FOUND'; };
    await open(ui, 'm2');
    await ui.press('action-remove');
    await ui.press('remove-confirm');
    expect(ui.text('snack')).toBe('That meal was already removed.');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
  });

  it('says the meal was already removed when a move finds it gone, and shows the server week', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextMove = async () => { api.meals = api.meals.filter(m => m.id !== 'm2'); return { outcome: 'NOT_FOUND', plannedMeal: null }; };
    await open(ui, 'm2');
    await ui.press('action-move');
    await ui.press('move-chip-2027-01-08');
    await ui.press('move-confirm');
    expect(ui.text('snack')).toBe('That meal was already removed.');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
  });

  it('is not locked for good when the api throws: the next save still goes through', async () => {
    const api = seed();
    const ui = await mount(api);
    api.nextRemove = async () => { throw new Error('boom'); };
    await open(ui, 'm2');
    await ui.press('action-remove');
    await ui.press('remove-confirm');
    expect(ui.text('sheet-message')).toBe("Couldn't save the change. Your plan is as it was.");
    api.nextRemove = null;
    await ui.press('remove-confirm');
    expect(ui.text('day-2027-01-05')).not.toContain('Camembertkroketjes');
  });
});

describe('fetchWithTimeout (AD-16)', () => {
  afterEach(() => jest.useRealTimers());

  it('aborts a call that does not answer within the time', async () => {
    jest.useFakeTimers();
    let seen!: AbortSignal;
    const base = ((_i: unknown, init?: RequestInit) => new Promise((_ok, no) => { seen = init!.signal!; seen.addEventListener('abort', () => no(new Error('aborted'))); })) as unknown as typeof fetch;
    const p = fetchWithTimeout(1000, base)('http://x');
    const caught = p.catch(e => e.message);
    jest.advanceTimersByTime(1001);
    expect(await caught).toBe('aborted');
  });

  it('still aborts when the caller (urql) aborts', async () => {
    let seen!: AbortSignal;
    const base = ((_i: unknown, init?: RequestInit) => new Promise((_ok, no) => { seen = init!.signal!; seen.addEventListener('abort', () => no(new Error('aborted'))); })) as unknown as typeof fetch;
    const outer = new AbortController();
    const caught = fetchWithTimeout(10000, base)('http://x', { signal: outer.signal }).catch(e => e.message);
    outer.abort();
    expect(await caught).toBe('aborted');
  });
});
