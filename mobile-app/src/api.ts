import type { MealSlot, RecipeDetails, RecipeSummary, WeekView } from "@meal-planner/shared";

/** The longest time to wait for the BFF. The BFF itself waits at most a few seconds for each service. */
const TIMEOUT_MS = 10_000;

/** The choices of the user for a new meal. */
export interface MealChoice {
  recipe: RecipeSummary;
  date: string;
  slot: MealSlot;
}

/**
 * The result of an attempt to save a meal. "unconfirmed" means that nobody
 * knows if the meal is saved, because the BFF gave no clear answer.
 */
export type SaveResult = "saved" | "recipe-gone" | "failed" | "unconfirmed";

/**
 * Sends a request to the BFF, the only server that the user app calls.
 *
 * @param path The address in the BFF, for example /api/recipes.
 * @param init The other settings of the request.
 * @returns The answer.
 * @throws Error when the BFF gives no answer in time.
 */
function callBff(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(path, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

/**
 * Reads JSON from the BFF.
 *
 * @param path The address in the BFF.
 * @returns The content of the answer.
 * @throws Error when the BFF gives no answer or an error status.
 */
async function readJson<Body>(path: string): Promise<Body> {
  const response = await callBff(path);
  if (!response.ok) {
    throw new Error(`Status ${response.status} from ${path}`);
  }
  return (await response.json()) as Body;
}

/**
 * Reads the seven days of a week with their meals.
 *
 * @param week The ISO year-week, for example 2027-W01.
 * @returns The week view.
 * @throws Error when the plan is not available.
 */
export function readWeek(week: string): Promise<WeekView> {
  return readJson<WeekView>(`/api/weeks/${week}`);
}

/**
 * Reads the recipes from which the user can choose.
 *
 * @returns The recipes.
 * @throws Error when the recipes are not available.
 */
export function readRecipes(): Promise<RecipeSummary[]> {
  return readJson<RecipeSummary[]>("/api/recipes");
}

/**
 * Reads the details of one recipe.
 *
 * @param recipeId The @id of the recipe.
 * @returns The details, or null when the recipe is not in the catalogue.
 * @throws Error when the recipes are not available.
 */
export async function readRecipe(recipeId: string): Promise<RecipeDetails | null> {
  const response = await callBff(`/api/recipes/${encodeURIComponent(recipeId)}`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Status ${response.status} for a recipe`);
  }
  return (await response.json()) as RecipeDetails;
}

/**
 * Saves a new meal. After an answer that is not clear, this function reads the
 * week again, because the plan itself shows if the meal is saved.
 *
 * @param week The ISO year-week of the open week.
 * @param mealId The id of the new meal. A second attempt with the same id never makes a second meal.
 * @param choice The recipe, the day and the meal time.
 * @returns The result, and the week as it is now when this function had to read it.
 */
export async function saveMeal(
  week: string,
  mealId: string,
  { recipe, date, slot }: MealChoice,
): Promise<{ result: SaveResult; view?: WeekView }> {
  try {
    const response = await callBff(`/api/weeks/${week}/meals/${mealId}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date, slot, recipeId: recipe.id }),
    });
    if (response.ok) {
      return { result: "saved" };
    }
    // The screen offers only valid days and meal times, so status 400 means that the catalogue lost the recipe.
    if (response.status === 400) {
      return { result: "recipe-gone" };
    }
  } catch {
    // Without an answer, the meal can still be saved. The plan below gives the certainty.
  }
  try {
    const view = await readWeek(week);
    const isSaved = view.days.some((day) => day.slots.some(({ meals }) => meals.some((meal) => meal.id === mealId)));
    return { result: isSaved ? "saved" : "failed", view };
  } catch {
    return { result: "unconfirmed" };
  }
}
