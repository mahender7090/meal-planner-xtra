import type { MealSlot, WeekView, WeekViewMeal } from "@meal-planner/shared";
import type { MealChoice } from "./api.ts";

/** The names of the meal times on the screen. */
export const SLOT_NAMES: Record<MealSlot, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

const COURSES = ["Hapje", "Voorgerecht", "Hoofdgerecht", "Dessert"];

/**
 * Compares two courses in the order in which people eat them. An unknown course comes last.
 *
 * @param a The Dutch name of the first course, or null when it is not known.
 * @param b The Dutch name of the second course, or null when it is not known.
 * @returns A negative number when the first course comes first, and a positive number when it comes last.
 */
export function compareCourses(a: string | null, b: string | null): number {
  const [first, second] = [a, b].map((course) => (COURSES.indexOf(course ?? "") + 1 || COURSES.length + 1));
  return first! - second!;
}

/**
 * Lists the meals of one day, from breakfast to dinner.
 *
 * @param view The open week.
 * @param date The date in the form YYYY-MM-DD.
 * @returns The meals of that day.
 */
export function mealsOfDay(view: WeekView, date: string): WeekViewMeal[] {
  return view.days.find((day) => day.date === date)?.slots.flatMap((slot) => slot.meals) ?? [];
}

/**
 * Tells if a recipe is already planned for the chosen meal time of the chosen day.
 *
 * @param view The open week.
 * @param choice The recipe, the day and the meal time.
 * @returns True when the recipe is already there.
 */
export function isPlanned(view: WeekView, { recipe, date, slot }: MealChoice): boolean {
  const day = view.days.find((candidate) => candidate.date === date);
  return Boolean(day?.slots.some((part) => part.slot === slot && part.meals.some((meal) => meal.recipeId === recipe.id)));
}

/**
 * Adds a meal that the backend saved to the week on the screen.
 *
 * @param view The open week.
 * @param mealId The id of the saved meal.
 * @param choice The recipe, the day and the meal time of the saved meal.
 * @returns The week with the meal. The original week does not change.
 */
export function withSavedMeal(view: WeekView, mealId: string, { recipe, date, slot }: MealChoice): WeekView {
  const meal: WeekViewMeal = {
    id: mealId,
    recipeId: recipe.id,
    recipeName: recipe.name,
    category: recipe.category,
    state: "chosen",
  };
  return {
    ...view,
    days: view.days.map((day) => ({
      ...day,
      slots: day.slots.map((part) =>
        day.date === date && part.slot === slot && !part.meals.some(({ id }) => id === mealId)
          ? { ...part, meals: [...part.meals, meal] }
          : part,
      ),
    })),
  };
}
