using System.Net;

namespace MealPlanner.Backend.Tests;

public class ReadTests : IDisposable
{
    private readonly PlannerApi _api = new();
    public void Dispose() { _api.Dispose(); _api.DeleteDatabase(); }

    [Fact] // E01-REQ-04: 11 recipes by their Dutch names; the pending buche is not listed
    public async Task Lists_the_eleven_catalogue_recipes()
    {
        var body = await PlannerApi.Json(await _api.Client.GetAsync("/recipes"));
        var names = body.EnumerateArray().Select(r => r.GetProperty("name").GetString()!).ToList();
        Assert.Equal(11, names.Count);
        Assert.Contains("Pompoenrisotto met pecorino", names);
        Assert.Contains("Camembertkroketjes", names);
        Assert.DoesNotContain(names, n => n.Contains("buche", StringComparison.OrdinalIgnoreCase));
        Assert.Equal(names.Order(StringComparer.Ordinal).ToList(), names);
    }

    [Fact] // E01-REQ-01/03: a week has seven days Monday to Sunday and empty days are empty
    public async Task A_week_has_seven_empty_days_when_nothing_is_saved()
    {
        var week = await _api.Week("2027-W01");
        Assert.Equal("2027-01-04", week.GetProperty("startDate").GetString());
        Assert.Equal("2027-01-10", week.GetProperty("endDate").GetString());
        var days = week.GetProperty("days").EnumerateArray().ToList();
        Assert.Equal(7, days.Count);
        Assert.Equal("2027-01-04", days[0].GetProperty("date").GetString());
        Assert.Equal("2027-01-10", days[6].GetProperty("date").GetString());
        Assert.All(days, d => Assert.Empty(d.GetProperty("meals").EnumerateArray()));
    }

    [Fact] // E01-REQ-01/02: the New Year week is 2026-W53, Mon 28 Dec to Sun 3 Jan
    public async Task Week_53_of_2026_runs_from_28_December_to_3_January()
    {
        var week = await _api.Week("2026-W53");
        Assert.Equal("2026-12-28", week.GetProperty("startDate").GetString());
        Assert.Equal("2027-01-03", week.GetProperty("endDate").GetString());
    }

    [Theory] // 2027 has 52 ISO weeks
    [InlineData("2027-W53")]
    [InlineData("2027-W00")]
    [InlineData("27-W01")]
    [InlineData("2027W01")]
    public async Task An_invalid_week_is_a_400(string week) =>
        Assert.Equal(HttpStatusCode.BadRequest, (await _api.Client.GetAsync($"/weeks/{week}")).StatusCode);

    [Fact]
    public async Task Reads_one_recipe_by_its_encoded_id_and_404s_for_an_unknown_one()
    {
        var ok = await _api.Client.GetAsync($"/recipes/{Uri.EscapeDataString(PlannerApi.Risotto)}");
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        var recipe = await PlannerApi.Json(ok);
        Assert.Equal("4 personen", recipe.GetProperty("yield").GetString());
        Assert.Equal(3, recipe.GetProperty("steps").GetArrayLength());
        Assert.Equal(HttpStatusCode.NotFound, (await _api.Client.GetAsync("/recipes/urn%3Anope")).StatusCode);
    }
}
