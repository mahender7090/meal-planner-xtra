import { BFF_URL } from "./config";

export type Slot = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
export const SLOTS: Slot[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];
export const slotLabel = (s: Slot) => s.charAt(0) + s.slice(1).toLowerCase();

export interface Recipe {
  id: string; name: string; category: string | null; yield: string | null;
  ingredients: string[]; steps: string[]; source: string | null;
}
export interface PlannedMeal { id: string; date: string; slot: Slot; recipe: { id: string; name: string } | null }
export interface Day { date: string; meals: PlannedMeal[] }
export interface Week { id: string; startDate: string; endDate: string; previousWeekId: string; nextWeekId: string; days: Day[] }
export interface AddResult { meal: { id: string } | null; needsConfirmation: boolean; userErrors: { code: string; message: string }[] }

async function gql<T>(query: string, variables?: object): Promise<T> {
  const res = await fetch(`${BFF_URL}/graphql`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (body.errors?.length) throw new Error(body.errors[0].message);
  return body.data as T;
}

const WEEK_FIELDS = `id startDate endDate previousWeekId nextWeekId
  days { date meals { id date slot recipe { id name } } }`;

export const fetchWeekContaining = (date: string) =>
  gql<{ weekContaining: Week }>(`query($d:Date!){ weekContaining(date:$d){ ${WEEK_FIELDS} } }`, { d: date }).then((d) => d.weekContaining);
export const fetchWeek = (id: string) =>
  gql<{ week: Week }>(`query($id:ID!){ week(id:$id){ ${WEEK_FIELDS} } }`, { id }).then((d) => d.week);
export const fetchRecipes = () =>
  gql<{ recipes: { id: string; name: string }[] }>(`{ recipes { id name } }`).then((d) => d.recipes);
export const fetchRecipe = (id: string) =>
  gql<{ recipe: Recipe | null }>(`query($id:ID!){ recipe(id:$id){ id name category yield ingredients steps source } }`, { id }).then((d) => d.recipe);
export const addPlannedMeal = (input: { weekId: string; recipeId: string; date: string; slot: Slot | null; confirmed?: boolean }) =>
  gql<{ addPlannedMeal: AddResult }>(
    `mutation($i:AddPlannedMealInput!){ addPlannedMeal(input:$i){ meal{ id } needsConfirmation userErrors{ code message } } }`, { i: input },
  ).then((d) => d.addPlannedMeal);

export interface MoveResult { meal: { id: string } | null; needsConfirmation: boolean; userErrors: { code: string; message: string }[] }
export const movePlannedMeal = (input: { weekId: string; mealId: string; date: string; slot: Slot; confirmed?: boolean }) =>
  gql<{ movePlannedMeal: MoveResult }>(
    `mutation($i:MovePlannedMealInput!){ movePlannedMeal(input:$i){ meal{ id } needsConfirmation userErrors{ code message } } }`, { i: input },
  ).then((d) => d.movePlannedMeal);
export const removePlannedMeal = (input: { weekId: string; mealId: string }) =>
  gql<{ removePlannedMeal: { removedMealId: string | null; userErrors: { code: string; message: string }[] } }>(
    `mutation($i:RemovePlannedMealInput!){ removePlannedMeal(input:$i){ removedMealId userErrors{ code message } } }`, { i: input },
  ).then((d) => d.removePlannedMeal);
export const restorePlannedMeal = (input: { weekId: string; mealId: string; recipeId: string; date: string; slot: Slot }) =>
  gql<{ restorePlannedMeal: { meal: { id: string } | null; userErrors: { code: string; message: string }[] } }>(
    `mutation($i:RestorePlannedMealInput!){ restorePlannedMeal(input:$i){ meal{ id } userErrors{ code message } } }`, { i: input },
  ).then((d) => d.restorePlannedMeal);
