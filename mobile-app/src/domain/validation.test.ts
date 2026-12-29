import { weekDays } from "./dates";
import { PlannedMeal, validateSchedule } from "./validation";

const POMPOEN = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const RUDOLF = "urn:xtra:mealplanner:fixture:libelle-lekker-75380";
const LAMS = "urn:xtra:mealplanner:fixture:libelle-lekker-82250";
const known = new Set([POMPOEN, RUDOLF, LAMS]);
const week = weekDays("2027-01-04");
const check = (date: string, recipeId: string, plannedMeals: PlannedMeal[] = []) =>
  validateSchedule({ openWeekDays: week, date, recipeId, plannedMeals, isInCatalogue: (id) => known.has(id) });

describe("validateSchedule", () => {
  it("accepts the first and last day of the week (BR1)", () => {
    expect(check("2027-01-04", POMPOEN).ok).toBe(true);
    expect(check("2027-01-10", LAMS).ok).toBe(true);
  });
  it("refuses the day before and the day after (REQ-05)", () => {
    expect(check("2027-01-03", POMPOEN)).toEqual({ ok: false, reason: "date-outside-week" });
    expect(check("2027-01-11", POMPOEN)).toEqual({ ok: false, reason: "date-outside-week" });
  });
  it("refuses a malformed or impossible date", () => {
    expect(check("2027-01-5", POMPOEN)).toEqual({ ok: false, reason: "date-outside-week" });
    expect(check("2027-02-30", POMPOEN)).toEqual({ ok: false, reason: "date-outside-week" });
  });
  it("refuses a recipe that is not in the catalogue, such as the pending buche (REQ-06)", () => {
    expect(check("2027-01-05", "urn:xtra:mealplanner:fixture:libelle-lekker-99999")).toEqual({
      ok: false,
      reason: "recipe-not-in-catalogue",
    });
  });
  it("allows two different recipes on one day (REQ-08)", () => {
    const planned = [{ id: "a", date: "2027-01-05", recipeId: POMPOEN }];
    expect(check("2027-01-05", RUDOLF, planned).ok).toBe(true);
  });
  it("refuses the same recipe twice on one day (REQ-09)", () => {
    const planned = [{ id: "a", date: "2027-01-05", recipeId: POMPOEN }];
    expect(check("2027-01-05", POMPOEN, planned)).toEqual({ ok: false, reason: "duplicate-on-day" });
  });
  it("allows the same recipe on another day (REQ-10)", () => {
    const planned = [{ id: "a", date: "2027-01-05", recipeId: POMPOEN }];
    expect(check("2027-01-07", POMPOEN, planned).ok).toBe(true);
  });
});
