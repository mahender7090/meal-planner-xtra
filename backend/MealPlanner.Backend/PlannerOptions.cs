namespace MealPlanner.Backend;

/// <summary>Configuration (spine AD-8, AD-9): customer id, database file and catalogue folder.</summary>
public sealed class PlannerOptions
{
    public string CustomerId { get; set; } = "customer-1";

    /// <summary>SQLite file. Relative paths resolve against the content root.</summary>
    public string DatabasePath { get; set; } = "data/mealplanner.db";

    /// <summary>
    /// Folder with *.recipe.jsonld files. Empty means the repository fixture
    /// initiative-store/exercise/data/recipes, found by walking up from the content root.
    /// </summary>
    public string CatalogueFolder { get; set; } = "";
}
