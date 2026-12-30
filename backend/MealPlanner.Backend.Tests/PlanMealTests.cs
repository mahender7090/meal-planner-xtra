using System.Net;
using Microsoft.Data.Sqlite;

namespace MealPlanner.Backend.Tests;

public class PlanMealTests : IDisposable
{
    private readonly PlannerApi _api = new();
    public void Dispose() { _api.Dispose(); _api.DeleteDatabase(); }

    [Fact] // E01-REQ-05
    public async Task Saves_a_meal_on_its_date_with_its_own_identity()
    {
        var response = await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await PlannerApi.Json(response);
        Assert.Equal("saved", body.GetProperty("outcome").GetString());
        var meal = body.GetProperty("plannedMeal");
        Assert.True(Guid.TryParse(meal.GetProperty("id").GetString(), out _));
        Assert.Equal("Pompoenrisotto met pecorino", meal.GetProperty("recipeName").GetString());

        var week = await _api.Week("2027-W01");
        Assert.Equal([PlannerApi.Risotto], PlannerApi.RecipesOn(week, "2027-01-05"));
        foreach (var other in new[] { "04", "06", "07", "08", "09", "10" })
            Assert.Empty(PlannerApi.RecipesOn(week, $"2027-01-{other}"));
    }

    [Fact] // E01-REQ-05: stored data holds identity, date and recipe @id and no recipe fields
    public async Task Stores_only_identity_date_and_recipe_reference()
    {
        await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
        using var connection = new SqliteConnection($"Data Source={_api.DatabasePath};Pooling=False");
        connection.Open();
        using var columns = connection.CreateCommand();
        columns.CommandText = "SELECT name FROM pragma_table_info('planned_meal') ORDER BY cid";
        var names = new List<string>();
        using (var r = columns.ExecuteReader()) while (r.Read()) names.Add(r.GetString(0));
        Assert.Equal(["id", "customer_id", "date", "recipe_id", "created_at"], names);

        using var row = connection.CreateCommand();
        row.CommandText = "SELECT date, recipe_id FROM planned_meal";
        using var rr = row.ExecuteReader();
        Assert.True(rr.Read());
        Assert.Equal("2027-01-05", rr.GetString(0));
        Assert.Equal(PlannerApi.Risotto, rr.GetString(1));
    }

    [Fact] // E01-REQ-06, AD-13
    public async Task Keeps_the_existing_meal_and_lists_both_in_planning_order()
    {
        await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
        await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Camembert);
        for (var i = 0; i < 3; i++) // a reload must look the same
            Assert.Equal([PlannerApi.Risotto, PlannerApi.Camembert], PlannerApi.RecipesOn(await _api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact] // E01-REQ-07
    public async Task Same_recipe_on_other_dates_gives_separate_meals()
    {
        var first = await PlannerApi.Json(await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto));
        var second = await PlannerApi.Json(await _api.Plan("2027-W01", "2027-01-07", PlannerApi.Risotto));
        Assert.Equal("saved", second.GetProperty("outcome").GetString());
        Assert.NotEqual(first.GetProperty("plannedMeal").GetProperty("id").GetString(),
                        second.GetProperty("plannedMeal").GetProperty("id").GetString());
        var week = await _api.Week("2027-W01");
        Assert.Single(PlannerApi.RecipesOn(week, "2027-01-05"));
        Assert.Single(PlannerApi.RecipesOn(week, "2027-01-07"));
    }

    [Fact] // E01-REQ-08, INV-8
    public async Task A_repeated_save_adds_no_second_entry_and_returns_the_first()
    {
        var first = await PlannerApi.Json(await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto));
        var again = await _api.Plan("2027-W01", "2027-01-05", PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.OK, again.StatusCode);
        var body = await PlannerApi.Json(again);
        Assert.Equal("alreadyPlanned", body.GetProperty("outcome").GetString());
        Assert.Equal(first.GetProperty("plannedMeal").GetProperty("id").GetString(),
                     body.GetProperty("plannedMeal").GetProperty("id").GetString());
        Assert.Single(PlannerApi.RecipesOn(await _api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact] // AD-12: simultaneous saves of the same meal give exactly one row
    public async Task Simultaneous_saves_store_one_row()
    {
        var results = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => _api.Plan("2027-W01", "2027-01-06", PlannerApi.Risotto)));
        var outcomes = new List<string>();
        foreach (var r in results) outcomes.Add((await PlannerApi.Json(r)).GetProperty("outcome").GetString()!);
        Assert.Equal(1, outcomes.Count(o => o == "saved"));
        Assert.Equal(7, outcomes.Count(o => o == "alreadyPlanned"));
        Assert.Single(PlannerApi.RecipesOn(await _api.Week("2027-W01"), "2027-01-06"));
    }

    [Theory] // E01-REQ-09: the day before and after the week; 3 Jan 2027 belongs to 2026-W53
    [InlineData("2027-W01", "2027-01-03")]
    [InlineData("2027-W01", "2027-01-11")]
    [InlineData("2026-W53", "2027-01-04")]
    public async Task A_date_outside_the_week_is_refused_and_nothing_is_saved(string week, string date)
    {
        var response = await _api.Plan(week, date, PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("dateOutsideWeek", (await PlannerApi.Json(response)).GetProperty("outcome").GetString());
        Assert.All((await _api.Week(week)).GetProperty("days").EnumerateArray(),
            d => Assert.Empty(d.GetProperty("meals").EnumerateArray()));
    }

    [Theory] // E01-REQ-09: both ends of the week are inside it; New Year week
    [InlineData("2027-W01", "2027-01-04")]
    [InlineData("2027-W01", "2027-01-10")]
    [InlineData("2026-W53", "2027-01-03")]
    public async Task The_first_and_last_day_of_a_week_are_accepted(string week, string date)
    {
        var response = await _api.Plan(week, date, PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal([PlannerApi.Risotto], PlannerApi.RecipesOn(await _api.Week(week), date));
    }

    [Theory] // E01-REQ-10 and the pending recipe is not part of the catalogue
    [InlineData("urn:xtra:mealplanner:fixture:does-not-exist")]
    [InlineData("urn:xtra:mealplanner:fixture:LIBELLE-LEKKER-1991")]
    public async Task An_unknown_recipe_is_refused(string recipeId)
    {
        var response = await _api.Plan("2027-W01", "2027-01-05", recipeId);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("recipeNotInCatalogue", (await PlannerApi.Json(response)).GetProperty("outcome").GetString());
        Assert.Empty(PlannerApi.RecipesOn(await _api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact] // AD-11: first failing check decides
    public async Task Date_outside_week_wins_over_unknown_recipe()
    {
        var body = await PlannerApi.Json(await _api.Plan("2027-W01", "2027-01-03", "urn:nope"));
        Assert.Equal("dateOutsideWeek", body.GetProperty("outcome").GetString());
    }

    [Theory] // malformed input is a 400, never saved; includes formats a lenient parser would accept
    [InlineData("2027-W53", "2027-01-05")]
    [InlineData("2027-W00", "2027-01-05")]
    [InlineData("2027-1", "2027-01-05")]
    [InlineData("2027-W01", "5/1/2027")]
    [InlineData("2027-W01", "2027-1-5")]
    [InlineData("2027-W01", "2027-01-05T10:00:00")]
    [InlineData("2027-W01", "2027-02-30")]
    [InlineData("2027-W01", "")]
    public async Task A_malformed_week_or_date_is_a_400_and_saves_nothing(string week, string date)
    {
        var response = await _api.Plan(week, date, PlannerApi.Risotto);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(PlannerApi.RecipesOn(await _api.Week("2027-W01"), "2027-01-05"));
    }

    [Fact] // empty recipe id is an unknown recipe (E01-REQ-10), and the date check still comes first (AD-11)
    public async Task An_empty_recipe_id_is_an_unknown_recipe()
    {
        var unknown = await _api.Plan("2027-W01", "2027-01-05", "");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, unknown.StatusCode);
        Assert.Equal("recipeNotInCatalogue", (await PlannerApi.Json(unknown)).GetProperty("outcome").GetString());
        var outside = await _api.Plan("2027-W01", "2027-01-03", "");
        Assert.Equal("dateOutsideWeek", (await PlannerApi.Json(outside)).GetProperty("outcome").GetString());
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("{\"week\":\"2027-W01\",\"date\":\"2027-01-05\"}")]
    [InlineData("not json")]
    public async Task A_missing_field_or_bad_body_is_a_400(string json)
    {
        var response = await _api.Client.PostAsync("/planned-meals", new StringContent(json, System.Text.Encoding.UTF8, "application/json"));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
