using System.Net;

namespace MealPlanner.Backend.Tests;

public class DurabilityAndFaultTests
{
    [Fact] // E01-REQ-12: stop the backend, start it again on the same file
    public async Task Saved_meals_survive_a_full_restart()
    {
        var path = Path.Combine(Path.GetTempPath(), $"mealplanner-restart-{Guid.NewGuid():N}.db");
        try
        {
            using (var first = new PlannerApi(path))
            {
                await first.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
                await first.Plan("2027-W01", "2027-01-05", PlannerApi.Camembert);
                await first.Plan("2027-W01", "2027-01-07", PlannerApi.Risotto);
            }
            using var second = new PlannerApi(path);
            var week = await second.Week("2027-W01");
            Assert.Equal([PlannerApi.Risotto, PlannerApi.Camembert], PlannerApi.RecipesOn(week, "2027-01-05"));
            Assert.Equal([PlannerApi.Risotto], PlannerApi.RecipesOn(week, "2027-01-07"));
        }
        finally { new PlannerApi(path).DeleteDatabase(); }
    }

    private sealed class FailingStore : IPlannedMealStore
    {
        public (InsertResult Result, StoredMeal Meal) Insert(string customerId, string date, string recipeId) =>
            throw new IOException("disk unavailable");
        public IReadOnlyList<StoredMeal> GetBetween(string customerId, string fromDate, string toDate) => [];
    }

    [Fact] // E01-REQ-11: storage unavailable, the save is reported as failed
    public async Task When_storage_fails_the_save_is_reported_failed_and_returns_no_meal()
    {
        using var api = new PlannerApi(services: s => PlannerApi.ReplaceStore(s, new FailingStore()));
        var response = await api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        var body = await PlannerApi.Json(response);
        Assert.Equal("saveFailed", body.GetProperty("outcome").GetString());
        Assert.True(body.GetProperty("plannedMeal").ValueKind is System.Text.Json.JsonValueKind.Null);
    }

    [Fact] // E01-REQ-11: earlier meals stay intact when a later save fails (real file locked by another writer)
    public async Task A_failed_save_leaves_earlier_meals_unchanged()
    {
        var path = Path.Combine(Path.GetTempPath(), $"mealplanner-fault-{Guid.NewGuid():N}.db");
        try
        {
            using var api = new PlannerApi(path);
            await api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);

            // Another connection holds the write lock, so the backend's insert cannot commit.
            using var blocker = new Microsoft.Data.Sqlite.SqliteConnection($"Data Source={path};Pooling=False;Default Timeout=1");
            blocker.Open();
            using (var begin = blocker.CreateCommand()) { begin.CommandText = "BEGIN IMMEDIATE"; begin.ExecuteNonQuery(); }

            var failed = await api.Plan("2027-W01", "2027-01-06", PlannerApi.Camembert);
            Assert.Equal(HttpStatusCode.InternalServerError, failed.StatusCode);
            Assert.Equal("saveFailed", (await PlannerApi.Json(failed)).GetProperty("outcome").GetString());

            using (var rollback = blocker.CreateCommand()) { rollback.CommandText = "ROLLBACK"; rollback.ExecuteNonQuery(); }
            var week = await api.Week("2027-W01");
            Assert.Equal([PlannerApi.Risotto], PlannerApi.RecipesOn(week, "2027-01-05"));
            Assert.Empty(PlannerApi.RecipesOn(week, "2027-01-06"));
        }
        finally { new PlannerApi(path).DeleteDatabase(); }
    }

    [Fact] // E01-REQ-15 groundwork / AD-14: a planned meal whose recipe disappeared is still listed
    public async Task A_meal_whose_recipe_file_was_removed_is_listed_with_recipe_not_found()
    {
        var folder = Path.Combine(Path.GetTempPath(), $"catalogue-{Guid.NewGuid():N}");
        Directory.CreateDirectory(folder);
        var fixture = Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "initiative-store", "exercise", "data", "recipes");
        var source = Directory.EnumerateFiles(fixture, "pompoenrisotto*.jsonld").Single();
        var copy = Path.Combine(folder, Path.GetFileName(source));
        File.Copy(source, copy);
        var path = Path.Combine(Path.GetTempPath(), $"mealplanner-gone-{Guid.NewGuid():N}.db");
        try
        {
            using var api = new PlannerApi(path, folder);
            await api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
            File.Delete(copy);
            var week = await api.Week("2027-W01");
            var meal = week.GetProperty("days").EnumerateArray().Single(d => d.GetProperty("date").GetString() == "2027-01-05")
                .GetProperty("meals").EnumerateArray().Single();
            Assert.False(meal.GetProperty("recipeFound").GetBoolean());
            Assert.True(meal.GetProperty("recipeName").ValueKind is System.Text.Json.JsonValueKind.Null);
            Assert.Equal(PlannerApi.Risotto, meal.GetProperty("recipeId").GetString());
        }
        finally { new PlannerApi(path, folder).DeleteDatabase(); Directory.Delete(folder, true); }
    }

    [Fact] // one odd recipe file must not take the catalogue down
    public async Task A_recipe_file_with_a_text_position_is_still_read()
    {
        var folder = Path.Combine(Path.GetTempPath(), $"catalogue-odd-{Guid.NewGuid():N}");
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, "odd.recipe.jsonld"),
            """{"@id":"urn:odd","name":"Odd","recipeInstructions":[{"position":"1","text":"Stir"}]}""");
        var path = Path.Combine(Path.GetTempPath(), $"mealplanner-odd-{Guid.NewGuid():N}.db");
        try
        {
            using var api = new PlannerApi(path, folder);
            var response = await api.Client.GetAsync("/recipes/urn%3Aodd");
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Equal("Stir", (await PlannerApi.Json(response)).GetProperty("steps")[0].GetProperty("text").GetString());
        }
        finally { new PlannerApi(path, folder).DeleteDatabase(); Directory.Delete(folder, true); }
    }
}
