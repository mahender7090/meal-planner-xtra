import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createCatalogue } from "./catalogue";
import { rawRecipes } from "./data";

const SOURCE = join(__dirname, "..", "..", "..", "initiative-store", "exercise", "data", "recipes");
const BUCHE = "urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein";

describe("recipe catalogue (REQ-03, REQ-07, AD-7)", () => {
  const catalogue = createCatalogue();

  it("lists exactly 11 recipes", () => {
    expect(catalogue.list()).toHaveLength(11);
  });

  it("includes Pompoenrisotto met pecorino (Hoofdgerecht) and Rudolfjes (Dessert)", () => {
    const list = catalogue.list();
    expect(list).toContainEqual({
      id: "urn:xtra:mealplanner:fixture:libelle-lekker-1991",
      name: "Pompoenrisotto met pecorino",
      category: "Hoofdgerecht",
    });
    expect(list.find((recipe) => recipe.name === "Rudolfjes")?.category).toBe("Dessert");
  });

  it("does not hold the Buche recipe from pending/", () => {
    expect(catalogue.list().map((recipe) => recipe.name)).not.toContain("Buche met kerstboompjes van marsepein");
    expect(catalogue.get(BUCHE)).toBeUndefined();
  });

  it("covers the four catalogue categories", () => {
    const categories = new Set(catalogue.list().map((recipe) => recipe.category));
    expect(categories).toEqual(new Set(["Hapje", "Voorgerecht", "Hoofdgerecht", "Dessert"]));
  });

  it("returns a recipe's details by @id, with steps in order", () => {
    const recipe = catalogue.get("urn:xtra:mealplanner:fixture:libelle-lekker-1991");
    expect(recipe?.yield).toBe("4 personen");
    expect(recipe?.ingredients).toContain("300 g arborio- of carnarolirijst");
    expect(recipe?.steps[0]).toBe("Fruit sjalot en rijst, blus met wijn en voeg warme bouillon geleidelijk toe.");
    expect(recipe?.steps).toHaveLength(3);
  });

  it("returns undefined for an unknown @id", () => {
    expect(catalogue.get("urn:xtra:mealplanner:fixture:nope")).toBeUndefined();
  });
});

describe("bundled copy matches the source recipes (drift test, AD-7)", () => {
  const sourceFiles = readdirSync(SOURCE).filter((name) => name.endsWith(".recipe.jsonld"));

  it("bundles every source recipe unchanged", () => {
    expect(sourceFiles).toHaveLength(11);
    const source = sourceFiles.map((name) => JSON.parse(readFileSync(join(SOURCE, name), "utf8")));
    const byId = (list: Array<{ "@id": string }>) => [...list].sort((a, b) => a["@id"].localeCompare(b["@id"]));
    expect(byId(rawRecipes as Array<{ "@id": string }>)).toEqual(byId(source));
  });
});
