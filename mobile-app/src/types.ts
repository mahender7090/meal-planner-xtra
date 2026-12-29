export interface RecipeSummary { id: string; name: string; category: string; yield: string }
export interface Recipe extends RecipeSummary { ingredients: string[]; steps: string[] }
export interface PlannedMeal { id: string; date: string; recipeId: string; recipe: RecipeSummary | null }
export interface Day { date: string; meals: PlannedMeal[] }
export interface Week {
  id: string; isoYear: number; weekNumber: number; previousWeek: string; nextWeek: string; days: Day[];
}
