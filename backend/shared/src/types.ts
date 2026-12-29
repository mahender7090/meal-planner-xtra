/**
 * The state of a planned meal. A suggested meal waits for the approval of the
 * planner, a proposed meal can receive votes, and a chosen meal is decided.
 */
export type MealState = "suggested" | "proposed" | "chosen";

/** A decision to cook one recipe on one date. It points to the recipe and holds no recipe content. */
export interface PlannedMeal {
  id: string;
  /** Calendar date in the form YYYY-MM-DD. */
  date: string;
  /** The @id of the recipe in the recipe catalogue. */
  recipeId: string;
  state: MealState;
}

/** A planned meal as the user app shows it, with the recipe name from the catalogue. */
export interface WeekViewMeal {
  id: string;
  recipeId: string;
  /** The Dutch name of the recipe, or null when the catalogue could not supply it. */
  recipeName: string | null;
  state: MealState;
}

/** One day of the week view. A day without planned meals has an empty list. */
export interface WeekViewDay {
  date: string;
  meals: WeekViewMeal[];
}

/** The seven days of one week, Monday to Sunday. */
export interface WeekView {
  /** ISO year-week, for example 2027-W01. */
  week: string;
  days: WeekViewDay[];
  /** True when the name of at least one recipe is missing. */
  recipeNamesMissing: boolean;
}

/** The part of a catalogue recipe that the services use to find a recipe and to show it in a list. */
export interface CatalogueEntry {
  "@id": string;
  /** The Dutch name of the recipe. */
  name: string;
  /** The Dutch category, for example Hoofdgerecht. */
  recipeCategory: string;
}

/** A recipe in the list from which the user chooses. */
export interface RecipeSummary {
  id: string;
  name: string;
  category: string;
}
