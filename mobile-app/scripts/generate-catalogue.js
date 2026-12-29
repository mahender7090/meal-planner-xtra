// Generates src/catalogue/generated/recipes.json from the read-only fixtures (AD-2).
// Only recipes/*.recipe.jsonld are read; pending/ is never touched. Never edit the output by hand.
const fs = require("fs");
const path = require("path");

const SOURCE_DIR = path.resolve(__dirname, "../../initiative-store/exercise/data/recipes");
const OUT_FILE = path.resolve(__dirname, "../src/catalogue/generated/recipes.json");

const files = fs
  .readdirSync(SOURCE_DIR)
  .filter((f) => f.endsWith(".recipe.jsonld"))
  .sort();

const recipes = files.map((file) => {
  const json = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, file), "utf8"));
  return {
    id: json["@id"],
    name: json.name,
    category: json.recipeCategory,
    yield: json.recipeYield,
    ingredients: json.recipeIngredient,
    steps: [...json.recipeInstructions]
      .sort((a, b) => a.position - b.position)
      .map((s) => s.text),
    source: json.isBasedOn,
  };
});

recipes.sort((a, b) => a.name.localeCompare(b.name, "nl"));

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(recipes, null, 2) + "\n");
console.log(`catalogue: wrote ${recipes.length} recipes`);
