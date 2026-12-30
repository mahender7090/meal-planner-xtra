using System.Text.Json;

namespace MealPlanner.Backend;

public sealed record RecipeSummary(string Id, string Name, string? Category);

public sealed record RecipeStep(int Position, string Text);

public sealed record Recipe(
    string Id, string Name, string Category, string Yield,
    IReadOnlyList<string> Ingredients, IReadOnlyList<RecipeStep> Steps, string? Source);

public interface ICatalogue
{
    IReadOnlyList<Recipe> ReadAll();
}

/// <summary>
/// Reads the recipe files on every call (AD-14), read-only, only *.recipe.jsonld directly in the
/// catalogue folder (never pending/). Throws when the folder is missing; callers treat that as a fault.
/// </summary>
public sealed class FileCatalogue(string folder) : ICatalogue
{
    public IReadOnlyList<Recipe> ReadAll()
    {
        if (!Directory.Exists(folder))
            throw new DirectoryNotFoundException("Catalogue folder not found.");

        var recipes = new List<Recipe>();
        var seen = new HashSet<string>(StringComparer.Ordinal);
        foreach (var file in Directory.EnumerateFiles(folder, "*.recipe.jsonld", SearchOption.TopDirectoryOnly).Order(StringComparer.Ordinal))
        {
            var recipe = TryParse(file);
            if (recipe is not null && seen.Add(recipe.Id)) recipes.Add(recipe);
        }
        recipes.Sort((a, b) => string.Compare(a.Name, b.Name, StringComparison.Ordinal));
        return recipes;
    }

    private static Recipe? TryParse(string file)
    {
        try
        {
            using var doc = JsonDocument.Parse(File.ReadAllBytes(file));
            var root = doc.RootElement;
            var id = Str(root, "@id");
            var name = Str(root, "name");
            if (string.IsNullOrEmpty(id) || string.IsNullOrEmpty(name)) return null;

            var ingredients = root.TryGetProperty("recipeIngredient", out var ing) && ing.ValueKind == JsonValueKind.Array
                ? ing.EnumerateArray().Where(e => e.ValueKind == JsonValueKind.String).Select(e => e.GetString()!).ToList()
                : [];
            var steps = new List<RecipeStep>();
            if (root.TryGetProperty("recipeInstructions", out var ins) && ins.ValueKind == JsonValueKind.Array)
            {
                var index = 0;
                foreach (var step in ins.EnumerateArray())
                {
                    index++;
                    var text = Str(step, "text");
                    if (text is null) continue;
                    var position = step.TryGetProperty("position", out var p) && p.ValueKind == JsonValueKind.Number && p.TryGetInt32(out var n) ? n : index;
                    steps.Add(new RecipeStep(position, text));
                }
                steps.Sort((a, b) => a.Position.CompareTo(b.Position));
            }
            return new Recipe(id, name, Str(root, "recipeCategory") ?? "", Str(root, "recipeYield") ?? "",
                ingredients, steps, Str(root, "isBasedOn"));
        }
        catch (JsonException) { return null; }
        catch (IOException) { return null; }
        catch (UnauthorizedAccessException) { return null; }
    }

    private static string? Str(JsonElement e, string property) =>
        e.ValueKind == JsonValueKind.Object && e.TryGetProperty(property, out var v) && v.ValueKind == JsonValueKind.String
            ? v.GetString() : null;
}
