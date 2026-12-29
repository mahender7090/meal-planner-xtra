// A fake BFF for screen tests. Response shapes follow bff/src/schema.graphql.
import { createApi } from '../src/api';

export const RISOTTO = { id: 'urn:risotto', name: 'Pompoenrisotto met pecorino', category: 'Hoofdgerecht', yield: '4 personen' };
export const KROKET = { id: 'urn:kroket', name: 'Camembertkroketjes', category: 'Hapje', yield: '4 personen' };
export const CAKE = { id: 'urn:cake', name: 'Marmercake met chocoladeglazuur', category: 'Dessert', yield: '8 stukken' };
const RECIPES = [KROKET, RISOTTO, CAKE];
const DATES = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];

const week = (id: string, isoYear: number, weekNumber: number, previousWeek: string, nextWeek: string, dates: string[], meals: any[]) => ({
  id, isoYear, weekNumber, previousWeek, nextWeek,
  days: dates.map(date => ({ date, meals: meals.filter(m => m.date === date) })),
});

export function fakeBff() {
  const meals: any[] = [];
  const requests: { op: string; variables: any }[] = [];
  const mode: { loadFails: boolean; failWeekId: string | null; saveFails: null | { code: string; message: string } | 'network' } = { loadFails: false, failWeekId: null, saveFails: null };
  let n = 0;

  const handlers: Record<string, (v: any) => any> = {
    weekContaining: () => ({ weekContaining: week('2026-W53', 2026, 53, '2026-W52', '2027-W01', DATES, meals) }),
    week: v => v.id === '2027-W01'
      ? { week: week('2027-W01', 2027, 1, '2026-W53', '2027-W02', ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10'], []) }
      : { week: week('2026-W53', 2026, 53, '2026-W52', '2027-W01', DATES, meals) },
    recipes: () => ({ recipes: RECIPES }),
    recipe: v => ({ recipe: v.id === RISOTTO.id ? { ...RISOTTO, ingredients: ['1 pompoen'], steps: ['Kook.'] } : null }),
    addPlannedMeal: v => {
      const i = v.input;
      const prior = meals.find(m => m.key === i.idempotencyKey);
      if (prior) return { addPlannedMeal: prior };
      const meal = { id: `m${++n}`, date: i.date, recipeId: i.recipeId, recipe: RECIPES.find(r => r.id === i.recipeId), key: i.idempotencyKey };
      meals.push(meal);
      return { addPlannedMeal: meal };
    },
  };

  const fetchFn = async (_url: string, init: any) => {
    const { query, variables } = JSON.parse(init.body);
    const op = Object.keys(handlers).find(k => new RegExp(`\\b${k}\\(|\\{ ${k} \\{`).test(query))!;
    requests.push({ op, variables });
    if ((mode.loadFails && (op === 'week' || op === 'weekContaining')) || (op === 'week' && variables.id === mode.failWeekId))
      return { json: async () => ({ errors: [{ message: 'x', extensions: { code: 'BACKEND_UNAVAILABLE' } }], data: null }) };
    const fail = mode.saveFails;
    if (op === 'addPlannedMeal' && fail) {
      if (fail === 'network') throw new Error('offline');
      return { json: async () => ({ errors: [{ message: fail.message, extensions: { code: fail.code } }], data: null }) };
    }
    return { json: async () => ({ data: handlers[op](variables) }) };
  };
  return { api: createApi(fetchFn as any, 'http://test/api'), requests, mode, meals };
}
