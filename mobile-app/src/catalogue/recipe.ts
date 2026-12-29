export interface Recipe {
  /** The catalogue @id, unchanged. The only way a planned meal refers to a recipe. */
  id: string;
  name: string;
  category: string;
  yield: string;
  ingredients: readonly string[];
  steps: readonly string[];
  /** Attribution only. Shown as plain text, never opened or fetched (INV-6). */
  source: string;
}
