import { PlannedMeal, validateNewMeal } from './validation';

const POMPOEN = 'urn:xtra:mealplanner:fixture:libelle-lekker-1991';
const LAMS = 'urn:xtra:mealplanner:fixture:libelle-lekker-82250';
const RUDOLF = 'urn:xtra:mealplanner:fixture:libelle-lekker-75380';
const known = new Set([POMPOEN, LAMS, RUDOLF]);
const isKnownRecipe = (id: string) => known.has(id);
const openWeek = '2027-01-04'; // 2027-W01

const meal = (id: string, date: string, recipeId: string): PlannedMeal => ({ id, date, recipeId });

const check = (date: string, recipeId: string, plannedMeals: PlannedMeal[] = []) =>
  validateNewMeal({ openWeek, date, recipeId, plannedMeals, isKnownRecipe });

describe('validateNewMeal', () => {
  it('saves the first and last day of the open week (BR1)', () => {
    expect(check('2027-01-04', POMPOEN)).toEqual({ ok: true });
    expect(check('2027-01-10', LAMS)).toEqual({ ok: true });
  });

  it('refuses the day before and the day after the week (REQ-05)', () => {
    expect(check('2027-01-03', POMPOEN)).toEqual({ ok: false, reason: 'date-outside-week' });
    expect(check('2027-01-11', POMPOEN)).toEqual({ ok: false, reason: 'date-outside-week' });
  });

  it('refuses a recipe that is not in the catalogue (REQ-06)', () => {
    expect(check('2027-01-05', 'urn:xtra:mealplanner:fixture:libelle-lekker-buche')).toEqual({
      ok: false,
      reason: 'recipe-not-in-catalogue',
    });
  });

  it('allows several different meals on one day (REQ-08, Q1)', () => {
    const planned = [meal('a', '2027-01-05', POMPOEN)];
    expect(check('2027-01-05', RUDOLF, planned)).toEqual({ ok: true });
  });

  it('refuses the same recipe twice on one day (REQ-09, Q2)', () => {
    const planned = [meal('a', '2027-01-05', POMPOEN)];
    expect(check('2027-01-05', POMPOEN, planned)).toEqual({
      ok: false,
      reason: 'duplicate-on-day',
    });
  });

  it('allows the same recipe on other days (REQ-10)', () => {
    const planned = [meal('a', '2027-01-05', POMPOEN)];
    expect(check('2027-01-07', POMPOEN, planned)).toEqual({ ok: true });
  });

  it('reports date errors before recipe errors', () => {
    expect(check('2027-02-01', 'unknown')).toEqual({ ok: false, reason: 'date-outside-week' });
  });
});
