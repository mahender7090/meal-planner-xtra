using System.Text.Json;

namespace MealPlanner.Api.Tests;

/// <summary>P1 gap cases from initiative-store/test-cases.md: TC-001, TC-004, TC-005.</summary>
public class GapTests
{
    private const string Buche = "urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein";

    private static int Count(JsonElement week) =>
        week.GetProperty("days").EnumerateArray().Sum(d => d.GetProperty("meals").GetArrayLength());

    [Fact] // TC-001
    public async Task Sunday_27_Dec_2026_belongs_to_W52_and_Monday_28_Dec_to_W53()
    {
        using var api = new Api();
        var (s1, b1) = await api.Plan("2026-W52", "2026-12-27", Ids.Risotto);
        Assert.Equal((201, "saved"), (s1, b1.GetProperty("outcome").GetString()));
        var (s2, b2) = await api.Plan("2026-W52", "2026-12-28", Ids.Risotto);
        Assert.Equal((422, "dateOutsideWeek"), (s2, b2.GetProperty("outcome").GetString()));
        var (s3, b3) = await api.Plan("2026-W53", "2026-12-28", Ids.Risotto);
        Assert.Equal((201, "saved"), (s3, b3.GetProperty("outcome").GetString()));
        Assert.Equal(1, Count(await api.Week("2026-W52")));
        Assert.Equal(1, Count(await api.Week("2026-W53")));
    }

    [Theory] // TC-004
    [InlineData("' OR 1=1 --")]
    [InlineData("\"; DROP TABLE planned_meal;--")]
    public async Task Sql_characters_in_a_recipe_id_are_refused_and_the_table_is_intact(string recipeId)
    {
        using var api = new Api();
        await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        var (status, body) = await api.Plan("2027-W01", "2027-01-05", recipeId);
        Assert.Equal((422, "recipeNotInCatalogue"), (status, body.GetProperty("outcome").GetString()));
        Assert.Equal(1, Count(await api.Week("2027-W01")));      // the earlier meal is still there: the table exists and was not emptied
        var (again, _) = await api.Plan("2027-W01", "2027-01-06", Ids.Camembert);
        Assert.Equal(201, again);                                 // and it still accepts writes
    }

    [Fact] // TC-005
    public async Task The_pending_buche_is_not_in_the_catalogue_and_cannot_be_planned()
    {
        using var api = new Api();
        var (status, body) = await api.Plan("2027-W01", "2027-01-05", Buche);
        Assert.Equal((422, "recipeNotInCatalogue"), (status, body.GetProperty("outcome").GetString()));
        Assert.Equal(0, Count(await api.Week("2027-W01")));
        var list = JsonDocument.Parse(await api.Client.GetStringAsync("/recipes")).RootElement.EnumerateArray().Select(r => r.GetProperty("id").GetString());
        Assert.DoesNotContain(Buche, list);
    }
}
