import { datesOfWeek, MEAL_SLOTS, type PlannedMeal, type WeekView } from "@meal-planner/shared";

/**
 * Puts the planned meals of a week in the meal slots of their days.
 *
 * @param week The ISO year-week, for example 2027-W01.
 * @param meals The planned meals of that week, in the order in which they were added.
 * @param recipeNames The recipe names, found by the @id of the recipe.
 * @returns Seven days, Monday to Sunday, each with the three slots. A slot without meals has an empty list.
 * @throws InvalidWeekError when the week does not exist.
 */
export function toWeekView(week: string, meals: PlannedMeal[], recipeNames: Map<string, string>): WeekView {
  return {
    week,
    days: datesOfWeek(week).map((date) => ({
      date,
      slots: MEAL_SLOTS.map((slot) => ({
        slot,
        meals: meals
          .filter((meal) => meal.date === date && meal.slot === slot)
          .map(({ id, recipeId, state }) => ({ id, recipeId, recipeName: recipeNames.get(recipeId) ?? null, state })),
      })),
    })),
    recipeNamesMissing: meals.some((meal) => !recipeNames.has(meal.recipeId)),
  };
}
