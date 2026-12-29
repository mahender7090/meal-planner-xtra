import * as fs from "fs";
import * as path from "path";
import { getRecipe, hasRecipe, listRecipes } from "./catalogue";

const dataDir = path.resolve(__dirname, "../../../initiative-store/exercise/data");

describe("catalogue (AD-2, REQ-03)", () => {
  it("lists exactly the recipes/*.recipe.jsonld files, 11 in total", () => {
    const files = fs.readdirSync(path.join(dataDir, "recipes")).filter((f) => f.endsWith(".recipe.jsonld"));
    expect(files).toHaveLength(11);
    expect(listRecipes()).toHaveLength(11);
  });
  it("never lists the pending buche", () => {
    expect(listRecipes().some((r) => /buche/i.test(r.name))).toBe(false);
    const pending = JSON.parse(
      fs.readFileSync(path.join(dataDir, "pending", "buche-met-kerstboompjes-van-marsepein.recipe.jsonld"), "utf8"),
    );
    expect(hasRecipe(pending["@id"])).toBe(false);
  });
  it("shows recipe details exactly as the catalogue file holds them (REQ-14, INV-1)", () => {
    const file = JSON.parse(
      fs.readFileSync(path.join(dataDir, "recipes", "pompoenrisotto-met-pecorino.recipe.jsonld"), "utf8"),
    );
    const recipe = getRecipe(file["@id"])!;
    expect(recipe.name).toBe(file.name);
    expect(recipe.category).toBe(file.recipeCategory);
    expect(recipe.yield).toBe(file.recipeYield);
    expect(recipe.ingredients).toEqual(file.recipeIngredient);
    expect(recipe.steps).toEqual(file.recipeInstructions.map((s: { text: string }) => s.text));
  });
  it("returns undefined for an unknown id", () => {
    expect(getRecipe("nope")).toBeUndefined();
  });
});
