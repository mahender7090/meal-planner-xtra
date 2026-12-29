using System.Text.Json;

namespace MealPlanner.Api;

public interface ICatalogue
{
    IReadOnlyList<Recipe> All();
}

/// <summary>Reads the read-only recipe fixtures on every call (spine AD-5, epic AD-14). Only *.recipe.jsonld files are read.</summary>
public sealed class FileCatalogue(string folder, ILogger<FileCatalogue> log) : ICatalogue
{
    public IReadOnlyList<Recipe> All()
    {
        if (!Directory.Exists(folder)) return [];
        var list = new List<Recipe>();
        foreach (var file in Directory.EnumerateFiles(folder, "*.recipe.jsonld").Order(StringComparer.Ordinal))
        {
            try
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(file));
                var r = doc.RootElement;
                string? Str(string p) => r.TryGetProperty(p, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
                var id = Str("@id");
                var name = Str("name");
                if (id is null || name is null) continue;
                var ingredients = r.TryGetProperty("recipeIngredient", out var ing) && ing.ValueKind == JsonValueKind.Array
                    ? ing.EnumerateArray().Select(e => e.GetString() ?? "").ToList() : [];
                var steps = r.TryGetProperty("recipeInstructions", out var ins) && ins.ValueKind == JsonValueKind.Array
                    ? ins.EnumerateArray()
                        .Select((e, i) => new Step(
                            e.TryGetProperty("position", out var p) && p.TryGetInt32(out var n) ? n : i + 1,
                            e.TryGetProperty("text", out var t) ? t.GetString() ?? "" : ""))
                        .OrderBy(s => s.Position).ToList() : [];
                if (list.Any(x => x.Id == id)) { log.LogWarning("Skipping {File}: the @id is already used by another catalogue file", Path.GetFileName(file)); continue; }
                list.Add(new Recipe(id, name, Str("recipeCategory") ?? "", Str("recipeYield") ?? "", ingredients, steps, Str("isBasedOn")));
            }
            catch (Exception ex) when (ex is JsonException or IOException or InvalidOperationException or UnauthorizedAccessException)
            {
                log.LogWarning(ex, "Skipping unreadable catalogue file {File}", Path.GetFileName(file));
            }
        }
        return list.OrderBy(r => r.Name, StringComparer.OrdinalIgnoreCase).ThenBy(r => r.Id, StringComparer.Ordinal).ToList();
    }
}
