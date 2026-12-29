using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Data.Sqlite;

namespace MealPlanner.Api.Tests;

public class WeekTests
{
    [Fact]
    public async Task Week_2027_W01_runs_monday_4_to_sunday_10_january_and_is_empty()
    {
        using var api = new Api();
        var w = await api.Week("2027-W01");
        Assert.Equal("2027-01-04", w.GetProperty("startDate").GetString());
        Assert.Equal("2027-01-10", w.GetProperty("endDate").GetString());
        var days = w.GetProperty("days").EnumerateArray().ToList();
        Assert.Equal(7, days.Count);
        Assert.All(days, d => Assert.Empty(d.GetProperty("meals").EnumerateArray()));      // INV-3: empty days are valid
    }

    [Fact]
    public async Task New_year_days_belong_to_2026_W53_not_2027_W01()
    {
        using var api = new Api();
        var w = await api.Week("2026-W53");
        Assert.Equal("2026-12-28", w.GetProperty("startDate").GetString());
        Assert.Equal("2027-01-03", w.GetProperty("endDate").GetString());
    }

    [Theory]
    [InlineData("2027-W53")]   // 2027 has 52 ISO weeks
    [InlineData("2027-W00")]
    [InlineData("2027-1")]
    [InlineData("abcd-W01")]
    [InlineData("%D9%A2%D9%A0%D9%A2%D9%A6-W%D9%A0%D9%A1")]   // Arabic-Indic digits: must be 400, not a crash
    [InlineData("2027-W01%0A")]                                // trailing newline
    public async Task Invalid_week_is_400(string week)
    {
        using var api = new Api();
        var r = await api.Client.GetAsync($"/weeks/{week}");
        Assert.Equal(400, (int)r.StatusCode);
    }
}

public class PlanMealTests
{
    private static List<JsonElement> Meals(JsonElement week, string date) =>
        week.GetProperty("days").EnumerateArray().Single(d => d.GetProperty("date").GetString() == date)
            .GetProperty("meals").EnumerateArray().ToList();

    [Fact]
    public async Task Saving_on_the_first_and_last_day_of_the_week_works()
    {
        using var api = new Api();
        var (s1, b1) = await api.Plan("2027-W01", "2027-01-04", Ids.Risotto);
        var (s2, b2) = await api.Plan("2027-W01", "2027-01-10", Ids.Risotto);
        Assert.Equal((201, "saved"), (s1, b1.GetProperty("outcome").GetString()));
        Assert.Equal((201, "saved"), (s2, b2.GetProperty("outcome").GetString()));
        var w = await api.Week("2027-W01");
        Assert.Single(Meals(w, "2027-01-04"));
        Assert.Single(Meals(w, "2027-01-10"));
    }

    [Theory]
    [InlineData("2027-W01", "2027-01-03")]   // Sunday before: belongs to 2026-W53
    [InlineData("2027-W01", "2027-01-11")]   // Monday after
    public async Task Date_outside_the_week_is_refused_and_nothing_is_saved(string week, string date)
    {
        using var api = new Api();
        var (status, body) = await api.Plan(week, date, Ids.Risotto);
        Assert.Equal((422, "dateOutsideWeek"), (status, body.GetProperty("outcome").GetString()));
        foreach (var d in (await api.Week(week)).GetProperty("days").EnumerateArray())
            Assert.Empty(d.GetProperty("meals").EnumerateArray());
    }

    [Fact]
    public async Task Sunday_3_january_2027_is_valid_in_2026_W53()
    {
        using var api = new Api();
        var (status, body) = await api.Plan("2026-W53", "2027-01-03", Ids.Risotto);
        Assert.Equal((201, "saved"), (status, body.GetProperty("outcome").GetString()));
        Assert.Single(Meals(await api.Week("2026-W53"), "2027-01-03"));
        Assert.Empty((await api.Week("2027-W01")).GetProperty("days").EnumerateArray().SelectMany(d => d.GetProperty("meals").EnumerateArray()));
    }

    [Fact]
    public async Task Unknown_recipe_is_refused_and_nothing_is_saved()
    {
        using var api = new Api();
        var (status, body) = await api.Plan("2027-W01", "2027-01-05", Ids.Unknown);
        Assert.Equal((422, "recipeNotInCatalogue"), (status, body.GetProperty("outcome").GetString()));
        Assert.Empty(Meals(await api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact]
    public async Task The_pending_buche_is_not_in_the_catalogue()
    {
        using var api = new Api();
        var (status, body) = await api.Plan("2027-W01", "2027-01-05", "urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein");
        Assert.Equal((422, "recipeNotInCatalogue"), (status, body.GetProperty("outcome").GetString()));
    }

    [Fact]
    public async Task Same_recipe_on_two_dates_gives_two_meals_with_their_own_ids()
    {
        using var api = new Api();
        var (_, a) = await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        var (_, b) = await api.Plan("2027-W01", "2027-01-07", Ids.Risotto);
        Assert.NotEqual(a.GetProperty("plannedMeal").GetProperty("id").GetString(), b.GetProperty("plannedMeal").GetProperty("id").GetString());
        var w = await api.Week("2027-W01");
        Assert.Single(Meals(w, "2027-01-05"));
        Assert.Single(Meals(w, "2027-01-07"));
    }

    [Fact]
    public async Task Saving_the_same_recipe_on_the_same_day_twice_keeps_one_meal_and_returns_the_first()
    {
        using var api = new Api();
        var (s1, first) = await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        var (s2, second) = await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        Assert.Equal(201, s1);
        Assert.Equal((200, "alreadyPlanned"), (s2, second.GetProperty("outcome").GetString()));
        Assert.Equal(first.GetProperty("plannedMeal").GetProperty("id").GetString(), second.GetProperty("plannedMeal").GetProperty("id").GetString());
        Assert.Single(Meals(await api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact]
    public async Task Two_simultaneous_saves_of_the_same_meal_store_exactly_one()
    {
        using var api = new Api();
        var results = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => api.Plan("2027-W01", "2027-01-05", Ids.Risotto)));
        Assert.Equal(1, results.Count(r => r.Status == 201));
        Assert.All(results.Where(r => r.Status != 201), r => Assert.Equal(200, r.Status));
        Assert.Single(Meals(await api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact]
    public async Task Different_recipes_on_one_day_are_listed_in_planning_order_with_catalogue_names()
    {
        using var api = new Api();
        await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        await api.Plan("2027-W01", "2027-01-05", Ids.Camembert);
        var day = Meals(await api.Week("2027-W01"), "2027-01-05");
        Assert.Equal(["Pompoenrisotto met pecorino", "Camembertkroketjes"], day.Select(m => m.GetProperty("recipeName").GetString()));
        Assert.All(day, m => Assert.True(m.GetProperty("recipeFound").GetBoolean()));
    }

    [Theory]
    [InlineData(null, "2027-01-05", Ids.Risotto)]
    [InlineData("2027-W01", "05-01-2027", Ids.Risotto)]
    [InlineData("2027-W01", "2027-1-5", Ids.Risotto)]
    [InlineData("2027-W01", "2027-02-30", Ids.Risotto)]
    [InlineData("2027-W01", "2027-01-05", "")]
    public async Task Malformed_requests_are_400_and_save_nothing(string? week, string? date, string recipe)
    {
        using var api = new Api();
        var r = await api.Client.PostAsJsonAsync("/planned-meals", new { week, date, recipeId = recipe });
        Assert.Equal(400, (int)r.StatusCode);
        foreach (var d in (await api.Week("2027-W01")).GetProperty("days").EnumerateArray())
            Assert.Empty(d.GetProperty("meals").EnumerateArray());
    }

    [Fact]
    public async Task A_failed_save_is_reported_and_the_last_saved_plan_stays_intact()
    {
        using var api = new Api(flaky: true);
        await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        api.Flaky!.FailOnAdd = true;
        var (status, body) = await api.Plan("2027-W01", "2027-01-05", Ids.Camembert);
        Assert.Equal((500, "saveFailed"), (status, body.GetProperty("outcome").GetString()));
        var day = Meals(await api.Week("2027-W01"), "2027-01-05");
        Assert.Equal("Pompoenrisotto met pecorino", Assert.Single(day).GetProperty("recipeName").GetString());
    }

    [Fact]
    public async Task Saved_meals_survive_a_full_restart_of_the_backend()
    {
        var db = Path.Combine(Path.GetTempPath(), $"mp-restart-{Guid.NewGuid():N}.db");
        try
        {
            using var api = new Api(db);
            await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
            await api.Plan("2027-W01", "2027-01-05", Ids.Camembert);
            await api.Plan("2027-W01", "2027-01-07", Ids.Risotto);
            api.Restart();
            var w = await api.Week("2027-W01");
            Assert.Equal(2, Meals(w, "2027-01-05").Count);
            Assert.Single(Meals(w, "2027-01-07"));
        }
        finally { foreach (var f in Directory.GetFiles(Path.GetTempPath(), Path.GetFileName(db) + "*")) File.Delete(f); }
    }

    [Fact]
    public async Task The_plan_stores_only_identity_date_and_recipe_reference()
    {
        var db = Path.Combine(Path.GetTempPath(), $"mp-schema-{Guid.NewGuid():N}.db");
        try
        {
            using (var api = new Api(db)) { await api.Plan("2027-W01", "2027-01-05", Ids.Risotto); }
            using var c = new SqliteConnection(new SqliteConnectionStringBuilder { DataSource = db, Pooling = false }.ToString());
            c.Open();
            using var cols = c.CreateCommand();
            cols.CommandText = "SELECT name FROM pragma_table_info('planned_meal')";
            var names = new List<string>();
            using (var r = cols.ExecuteReader()) while (r.Read()) names.Add(r.GetString(0));
            Assert.Equal(["id", "customer_id", "date", "recipe_id", "created_at"], names);
            using var all = c.CreateCommand();
            all.CommandText = "SELECT group_concat(id || date || recipe_id || customer_id) FROM planned_meal";
            var text = (string)all.ExecuteScalar()!;
            Assert.DoesNotContain("arborio", text);
            Assert.Contains(Ids.Risotto, text);
        }
        finally { foreach (var f in Directory.GetFiles(Path.GetTempPath(), Path.GetFileName(db) + "*")) File.Delete(f); }
    }
}

public class CatalogueTests
{
    [Fact]
    public async Task Lists_the_eleven_catalogue_recipes_by_name_and_never_the_pending_buche()
    {
        using var api = new Api();
        var list = JsonDocument.Parse(await api.Client.GetStringAsync("/recipes")).RootElement.EnumerateArray().ToList();
        Assert.Equal(11, list.Count);
        var names = list.Select(r => r.GetProperty("name").GetString()!).ToList();
        Assert.Equal(names.OrderBy(n => n, StringComparer.OrdinalIgnoreCase), names);
        Assert.DoesNotContain(names, n => n.StartsWith("Buche", StringComparison.OrdinalIgnoreCase));
        Assert.Contains("Pompoenrisotto met pecorino", names);
    }

    [Fact]
    public async Task Recipe_details_come_from_the_file_and_unknown_ids_are_404()
    {
        using var api = new Api();
        var r = JsonDocument.Parse(await api.Client.GetStringAsync($"/recipes/{Uri.EscapeDataString(Ids.Risotto)}")).RootElement;
        Assert.Equal("Hoofdgerecht", r.GetProperty("category").GetString());
        Assert.Equal("4 personen", r.GetProperty("yield").GetString());
        Assert.Equal(13, r.GetProperty("ingredients").GetArrayLength());
        Assert.Equal([1, 2, 3], r.GetProperty("steps").EnumerateArray().Select(s => s.GetProperty("position").GetInt32()));
        Assert.StartsWith("https://", r.GetProperty("source").GetString());
        Assert.Equal(404, (int)(await api.Client.GetAsync($"/recipes/{Uri.EscapeDataString(Ids.Unknown)}")).StatusCode);
    }


    [Fact]
    public async Task An_edited_ingredient_shows_on_the_next_recipe_request_and_nothing_is_copied_into_the_plan()
    {
        var copy = Path.Combine(Path.GetTempPath(), $"mp-cat-{Guid.NewGuid():N}");
        Directory.CreateDirectory(copy);
        foreach (var f in Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld")) File.Copy(f, Path.Combine(copy, Path.GetFileName(f)));
        try
        {
            using var api = new Api(catalogue: copy);
            await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
            var url = $"/recipes/{Uri.EscapeDataString(Ids.Risotto)}";
            var before = JsonDocument.Parse(await api.Client.GetStringAsync(url)).RootElement;
            Assert.Equal("400 g hokkaidopompoen", before.GetProperty("ingredients")[1].GetString());
            var file = Path.Combine(copy, "pompoenrisotto-met-pecorino.recipe.jsonld");
            File.WriteAllText(file, File.ReadAllText(file).Replace("400 g hokkaidopompoen", "500 g butternutpompoen"));
            var after = JsonDocument.Parse(await api.Client.GetStringAsync(url)).RootElement;
            Assert.Equal("500 g butternutpompoen", after.GetProperty("ingredients")[1].GetString());
        }
        finally { Directory.Delete(copy, true); }
    }

    [Fact]
    public async Task Yield_is_returned_as_written_and_a_missing_source_is_null()
    {
        var copy = Path.Combine(Path.GetTempPath(), $"mp-cat-{Guid.NewGuid():N}");
        Directory.CreateDirectory(copy);
        foreach (var f in Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld")) File.Copy(f, Path.Combine(copy, Path.GetFileName(f)));
        try
        {
            var file = Path.Combine(copy, "rudolfjes.recipe.jsonld");
            var json = JsonDocument.Parse(File.ReadAllText(file)).RootElement;
            var text = File.ReadAllText(file);
            var source = json.GetProperty("isBasedOn").GetString()!;
            File.WriteAllText(file, text.Replace($"\"isBasedOn\": \"{source}\",", ""));
            using var api = new Api(catalogue: copy);
            var r = JsonDocument.Parse(await api.Client.GetStringAsync("/recipes/urn%3Axtra%3Amealplanner%3Afixture%3Alibelle-lekker-75380")).RootElement;
            Assert.Equal("25 stuks", r.GetProperty("yield").GetString());
            Assert.Equal("Dessert", r.GetProperty("category").GetString());
            Assert.Equal(JsonValueKind.Null, r.GetProperty("source").ValueKind);
        }
        finally { Directory.Delete(copy, true); }
    }

    [Fact]
    public async Task An_edited_catalogue_file_shows_on_the_next_request_and_a_removed_recipe_is_reported_not_dropped()
    {
        var copy = Path.Combine(Path.GetTempPath(), $"mp-cat-{Guid.NewGuid():N}");
        Directory.CreateDirectory(copy);
        foreach (var f in Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld")) File.Copy(f, Path.Combine(copy, Path.GetFileName(f)));
        try
        {
            using var api = new Api(catalogue: copy);
            await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
            var file = Path.Combine(copy, "pompoenrisotto-met-pecorino.recipe.jsonld");
            File.WriteAllText(file, File.ReadAllText(file).Replace("Pompoenrisotto met pecorino", "Pompoenrisotto TEST"));
            var day = (await api.Week("2027-W01")).GetProperty("days").EnumerateArray().Single(d => d.GetProperty("date").GetString() == "2027-01-05").GetProperty("meals")[0];
            Assert.Equal("Pompoenrisotto TEST", day.GetProperty("recipeName").GetString());
            File.Delete(file);
            day = (await api.Week("2027-W01")).GetProperty("days").EnumerateArray().Single(d => d.GetProperty("date").GetString() == "2027-01-05").GetProperty("meals")[0];
            Assert.False(day.GetProperty("recipeFound").GetBoolean());
            Assert.Equal(JsonValueKind.Null, day.GetProperty("recipeName").ValueKind);
            Assert.Equal(Ids.Risotto, day.GetProperty("recipeId").GetString());
        }
        finally { Directory.Delete(copy, true); }
    }
}
