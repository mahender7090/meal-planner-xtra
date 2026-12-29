import { beforeEach, describe, expect, it } from "vitest";
import type { Backend, BackendRecipe } from "./backend-client.js";
import { buildServer } from "./server.js";

const R: BackendRecipe = {
  id: "urn:r1", name: "Pompoenrisotto met pecorino", category: "Hoofdgerecht", yield: "4 personen",
  ingredients: ["1 sjalot"], steps: ["Fruit sjalot"], source: "https://example.test/x",
};
let addCalls: any[];
let addResult: any;
const backend: Backend = {
  weekByDate: async () => week(),
  weekById: async () => week(),
  recipes: async () => [{ id: R.id, name: R.name }],
  recipe: async (id) => (id === R.id ? R : null),
  addMeal: async (_w, body) => { addCalls.push(body); return addResult; },
  moveMeal: async (_w, id, body) => { addCalls.push({ id, ...body }); return addResult; },
  removeMeal: async (_w, id) => { addCalls.push({ id }); return addResult; },
  restoreMeal: async (_w, id, body) => { addCalls.push({ id, ...body }); return addResult; },
};
const week = () => ({
  id: "2026-W53", startDate: "2026-12-28", endDate: "2027-01-03", previousWeekId: "2026-W52", nextWeekId: "2027-W01",
  meals: [
    { id: "b", date: "2027-01-03", slot: "dinner", recipeId: R.id },
    { id: "a", date: "2027-01-03", slot: "breakfast", recipeId: R.id },
    { id: "c", date: "2026-12-30", slot: "lunch", recipeId: "urn:gone" },
  ],
});
const gql = async (query: string, variables?: object) =>
  (await (await buildServer(backend)).inject({ method: "POST", url: "/graphql", payload: { query, variables } })).json();

beforeEach(() => { addCalls = []; });

describe("bff", () => {
  it("builds 7 days Mon..Sun, joins recipes at read time, orders by slot", async () => {
    const { data } = await gql(`{ weekContaining(date:"2027-01-03"){ id previousWeekId nextWeekId
      days{ date meals{ id slot recipe{ name category yield ingredients steps source } } } } }`);
    const w = data.weekContaining;
    expect(w.days.map((d: any) => d.date)).toEqual(["2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03"]);
    expect(w.days[0].meals).toEqual([]);
    expect(w.days[6].meals.map((m: any) => [m.id, m.slot])).toEqual([["a", "BREAKFAST"], ["b", "DINNER"]]);
    expect(w.days[6].meals[1].recipe).toMatchObject({ name: R.name, category: "Hoofdgerecht", yield: "4 personen", source: R.source });
    expect(w.days[2].meals[0].recipe).toBeNull(); // recipe left the catalogue
  });
  it("maps slot enums and returns the saved meal", async () => {
    addResult = { status: "saved", meal: { id: "n", date: "2027-01-05", slot: "dinner", recipeId: R.id } };
    const { data } = await gql(`mutation($i:AddPlannedMealInput!){ addPlannedMeal(input:$i){ meal{ id slot recipe{name} } needsConfirmation userErrors{code message} } }`,
      { i: { weekId: "2027-W01", recipeId: R.id, date: "2027-01-05", slot: "DINNER" } });
    expect(addCalls[0]).toMatchObject({ slot: "dinner", recipeId: R.id });
    expect(data.addPlannedMeal).toEqual({ meal: { id: "n", slot: "DINNER", recipe: { name: R.name } }, needsConfirmation: false, userErrors: [] });
  });
  it("turns codes into English messages, with the covered dates", async () => {
    addResult = { status: "rejected", errors: [{ code: "DATE_OUTSIDE_WEEK", params: { startDate: "2027-01-04", endDate: "2027-01-10" } }] };
    const { data } = await gql(`mutation{ addPlannedMeal(input:{weekId:"2027-W01",recipeId:"x",date:"2027-01-11",slot:LUNCH}){ meal{id} userErrors{code message} } }`);
    expect(data.addPlannedMeal.meal).toBeNull();
    expect(data.addPlannedMeal.userErrors[0]).toEqual({
      code: "DATE_OUTSIDE_WEEK",
      message: "This week covers 4 Jan 2027 to 10 Jan 2027. Choose a day in that range.",
    });
  });
  it("asks for a slot and reports a failed save without a meal", async () => {
    addResult = { status: "rejected", errors: [{ code: "SLOT_REQUIRED" }] };
    let r = await gql(`mutation{ addPlannedMeal(input:{weekId:"w",recipeId:"x",date:"2027-01-05"}){ meal{id} userErrors{message} } }`);
    expect(addCalls[0].slot).toBeNull();
    expect(r.data.addPlannedMeal.userErrors[0].message).toMatch(/Choose a slot/);
    addResult = { status: "failed", errors: [{ code: "SAVE_FAILED" }] };
    r = await gql(`mutation{ addPlannedMeal(input:{weekId:"w",recipeId:"x",date:"2027-01-05",slot:LUNCH}){ meal{id} userErrors{code message} } }`);
    expect(r.data.addPlannedMeal.meal).toBeNull();
    expect(r.data.addPlannedMeal.userErrors[0].code).toBe("SAVE_FAILED");
  });
  it("surfaces needsConfirmation", async () => {
    addResult = { status: "needs-confirmation", reason: "SAME_RECIPE_SAME_DATE" };
    const { data } = await gql(`mutation{ addPlannedMeal(input:{weekId:"w",recipeId:"x",date:"2027-01-05",slot:LUNCH}){ meal{id} needsConfirmation } }`);
    expect(data.addPlannedMeal).toEqual({ meal: null, needsConfirmation: true });
  });
  it("moves, removes and restores through the contract with change-specific wording", async () => {
    addResult = { status: "saved", meal: { id: "a", date: "2027-01-08", slot: "dinner", recipeId: R.id } };
    let r = await gql(`mutation{ movePlannedMeal(input:{weekId:"w",mealId:"a",date:"2027-01-08",slot:DINNER,confirmed:true}){ meal{id date slot} needsConfirmation userErrors{code} } }`);
    expect(addCalls[0]).toEqual({ id: "a", date: "2027-01-08", slot: "dinner", confirmed: true });
    expect(r.data.movePlannedMeal.meal).toEqual({ id: "a", date: "2027-01-08", slot: "DINNER" });
    addResult = { status: "needs-confirmation", reason: "SAME_RECIPE_SAME_DATE" };
    r = await gql(`mutation{ movePlannedMeal(input:{weekId:"w",mealId:"a",date:"2027-01-08",slot:DINNER}){ meal{id} needsConfirmation } }`);
    expect(r.data.movePlannedMeal).toEqual({ meal: null, needsConfirmation: true });
    addResult = { status: "failed", errors: [{ code: "SAVE_FAILED" }] };
    r = await gql(`mutation{ removePlannedMeal(input:{weekId:"w",mealId:"a"}){ removedMealId userErrors{message} } }`);
    expect(r.data.removePlannedMeal).toEqual({ removedMealId: null, userErrors: [{ message: "We couldn't save the change. Your plan is as it was." }] });
    r = await gql(`mutation{ restorePlannedMeal(input:{weekId:"w",mealId:"a",recipeId:"r",date:"2027-01-05",slot:DINNER}){ meal{id} userErrors{message} } }`);
    expect(r.data.restorePlannedMeal.userErrors[0].message).toBe("We couldn't undo that. Your plan is as it was.");
    addResult = { status: "removed", mealId: "a" };
    r = await gql(`mutation{ removePlannedMeal(input:{weekId:"w",mealId:"a"}){ removedMealId userErrors{code} } }`);
    expect(r.data.removePlannedMeal).toEqual({ removedMealId: "a", userErrors: [] });
    addResult = { status: "rejected", errors: [{ code: "MEAL_NOT_FOUND" }] };
    r = await gql(`mutation{ removePlannedMeal(input:{weekId:"w",mealId:"zz"}){ userErrors{message} } }`);
    expect(r.data.removePlannedMeal.userErrors[0].message).toBe("This meal is no longer planned.");
  });
});
