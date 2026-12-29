import { datesOfWeek, MEAL_SLOTS, type RecipeDetails, type WeekView, type WeekViewMeal } from "@meal-planner/shared";
import { vi } from "vitest";

export const RISOTTO: RecipeDetails = {
  id: "urn:risotto",
  name: "Pompoenrisotto",
  category: "Hoofdgerecht",
  yield: "4 personen",
  ingredients: ["1 pompoen", "300 g rijst"],
  steps: ["Snij de pompoen.", "Kook de rijst."],
  source: "https://example.com/risotto",
};
export const CAKE: RecipeDetails = { ...RISOTTO, id: "urn:cake", name: "Marmercake", category: "Dessert" };

/** A request that the user app sent to add a meal. */
export interface SentMeal {
  week: string;
  mealId: string;
  body: { date: string; slot: string; recipeId: string };
}

/** The simulated BFF. A test changes these fields to simulate a failure. */
export interface SimulatedBff {
  /** The meals in the plan. The key has the form "2027-01-05 dinner". */
  meals: Map<string, WeekViewMeal[]>;
  sent: SentMeal[];
  /** The addresses that give status 503. */
  down: RegExp | null;
  /** The addresses that answer only after a moment, and the promise that decides when. */
  slow: { path: RegExp; until: Promise<void> } | null;
  /** What happens to a new meal: it is saved, refused with a status, or saved without an answer to the app. */
  onSave: "save" | "save-without-answer" | number;
  recipes: RecipeDetails[];
}

/**
 * Makes a planned meal.
 *
 * @param id The id of the meal.
 * @param recipe The recipe, or null for a recipe that the catalogue does not have.
 * @returns The meal, which is chosen.
 */
export function plannedMeal(id: string, recipe: RecipeDetails | null): WeekViewMeal {
  return {
    id,
    recipeId: recipe?.id ?? "urn:gone",
    recipeName: recipe?.name ?? null,
    category: recipe?.category ?? null,
    state: "chosen",
  };
}

/**
 * Replaces the calls to the BFF by answers from memory.
 *
 * @returns The simulated BFF, with an empty plan and two recipes.
 */
export function simulateBff(): SimulatedBff {
  const bff: SimulatedBff = {
    meals: new Map(),
    sent: [],
    down: null,
    slow: null,
    onSave: "save",
    recipes: [RISOTTO, CAKE],
  };

  /**
   * Shows a week as the BFF does.
   *
   * @param week The ISO year-week.
   * @returns The week view.
   */
  function weekView(week: string): WeekView {
    const days = datesOfWeek(week).map((date) => ({
      date,
      slots: MEAL_SLOTS.map((slot) => ({ slot, meals: bff.meals.get(`${date} ${slot}`) ?? [] })),
    }));
    const meals = days.flatMap((day) => day.slots.flatMap((slot) => slot.meals));
    return { week, days, recipeNamesMissing: meals.some((meal) => meal.recipeName === null) };
  }

  /**
   * Answers a request as the BFF does.
   *
   * @param path The address.
   * @param init The other settings of the request.
   * @returns The answer.
   */
  async function answer(path: string, init: RequestInit): Promise<Response> {
    if (bff.down?.test(path)) {
      return Response.json({ message: "Not available." }, { status: 503 });
    }
    const [, , kind, name, , mealId] = path.split("/").map(decodeURIComponent);
    if (init.method === "PUT") {
      const body = JSON.parse(String(init.body)) as SentMeal["body"];
      bff.sent.push({ week: name!, mealId: mealId!, body });
      if (typeof bff.onSave === "number") {
        return Response.json({ message: "Refused." }, { status: bff.onSave });
      }
      const place = `${body.date} ${body.slot}`;
      const recipe = bff.recipes.find(({ id }) => id === body.recipeId)!;
      bff.meals.set(place, [...(bff.meals.get(place) ?? []), plannedMeal(mealId!, recipe)]);
      if (bff.onSave === "save-without-answer") {
        throw new TypeError("The connection is lost.");
      }
      return Response.json({ id: mealId, ...body });
    }
    if (kind === "weeks") {
      return Response.json(weekView(name!));
    }
    if (name === undefined) {
      return Response.json(bff.recipes.map(({ id, name, category, yield: portions }) => ({ id, name, category, yield: portions })));
    }
    const recipe = bff.recipes.find(({ id }) => id === name);
    return recipe ? Response.json(recipe) : Response.json({ message: "Not in the catalogue." }, { status: 404 });
  }

  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}): Promise<Response> => {
    const slow = bff.slow?.path.test(path) ? bff.slow : null;
    // The answer shows the plan at the moment of the request, and only arrives later.
    const response = await answer(path, init);
    await slow?.until;
    return response;
  });
  return bff;
}

/**
 * Gives the window of the test a width, because the simulated browser has none.
 *
 * @param width The width in pixels.
 */
export function setWindowWidth(width: number): void {
  // The simulated browser cannot scroll.
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: width >= Number(/\d+/.exec(query)![0]),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}
