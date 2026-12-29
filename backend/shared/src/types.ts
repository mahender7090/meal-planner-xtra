/**
 * The state of a planned meal. A suggested meal waits for the approval of the
 * planner, a proposed meal can receive votes, and a chosen meal is decided.
 */
export type MealState = "suggested" | "proposed" | "chosen";

/** The three meal slots of a day, in the order in which the week view shows them. */
export const MEAL_SLOTS = ["breakfast", "lunch", "dinner"] as const;

/** The part of the day for which a meal is planned. */
export type MealSlot = (typeof MEAL_SLOTS)[number];

/** A decision to cook one recipe on one date. It points to the recipe and holds no recipe content. */
export interface PlannedMeal {
  id: string;
  /** Calendar date in the form YYYY-MM-DD. */
  date: string;
  slot: MealSlot;
  /** The @id of the recipe in the recipe catalogue. */
  recipeId: string;
  state: MealState;
}

/** The new place of a planned meal. A part that is missing stays as it is. */
export interface MealMove {
  date?: string;
  slot?: MealSlot;
}

/** A planned meal as the user app shows it, with the recipe name from the catalogue. */
export interface WeekViewMeal {
  id: string;
  recipeId: string;
  /** The Dutch name of the recipe, or null when the catalogue could not supply it. */
  recipeName: string | null;
  /** The Dutch category of the recipe, or null when the catalogue could not supply it. */
  category: string | null;
  state: MealState;
}

/** One meal slot of a day. A slot without planned meals has an empty list. */
export interface WeekViewSlot {
  slot: MealSlot;
  meals: WeekViewMeal[];
}

/** One day of the week view. It always has the three slots: breakfast, lunch and dinner. */
export interface WeekViewDay {
  date: string;
  slots: WeekViewSlot[];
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
  /** The yield as text, for example "4 personen" or "25 stuks". */
  recipeYield: string;
}

/** A recipe in the list from which the user chooses. */
export interface RecipeSummary {
  id: string;
  name: string;
  category: string;
  yield: string;
}

/** A complete recipe, as the catalogue stores it. The recipe is never copied into a plan. */
export interface CatalogueRecipe extends CatalogueEntry {
  recipeIngredient: string[];
  /** The preparation steps. The position gives their order. */
  recipeInstructions: { position: number; text: string }[];
  /** The web address of the original recipe. It is shown as text and never opened. */
  isBasedOn: string;
}

/** The details of one recipe, as the user app shows them. All texts are in Dutch, as in the catalogue. */
export interface RecipeDetails extends RecipeSummary {
  ingredients: string[];
  /** The preparation steps, in the order in which the user does them. */
  steps: string[];
  /** The web address of the original recipe, only to show as text. */
  source: string;
}
