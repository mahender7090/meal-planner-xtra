using System.Security.Cryptography;
using System.Text.Json;

namespace MealPlanner.Api.Tests;

/// <summary>Story: customers move or remove a planned meal (E02-REQ-01 to 08). Starting plan from the story, week of 4 January 2027.</summary>
public class ChangeTests
{
    private sealed record Seeded(Api Api, string RisottoTue, string CamembertTue, string RisottoThu);

    private static async Task<Seeded> Seed(bool flaky = false, string? db = null)
    {
        var api = new Api(db, flaky: flaky);
        string Id(JsonElement b) => b.GetProperty("plannedMeal").GetProperty("id").GetString()!;
        var (_, a) = await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
        var (_, b) = await api.Plan("2027-W01", "2027-01-05", Ids.Camembert);
        var (_, c) = await api.Plan("2027-W01", "2027-01-07", Ids.Risotto);
        return new Seeded(api, Id(a), Id(b), Id(c));
    }

    private static List<(string Id, string Name)> Day(JsonElement week, string date) =>
        week.GetProperty("days").EnumerateArray().Single(d => d.GetProperty("date").GetString() == date)
            .GetProperty("meals").EnumerateArray().Select(m => (m.GetProperty("id").GetString()!, m.GetProperty("recipeName").GetString()!)).ToList();

    private static string[] All(JsonElement week) =>
        week.GetProperty("days").EnumerateArray().SelectMany(d => d.GetProperty("meals").EnumerateArray().Select(m => $"{d.GetProperty("date").GetString()}|{m.GetProperty("id").GetString()}")).ToArray();

    [Fact]
    public async Task Moving_to_another_day_of_the_week_shows_it_there_and_no_longer_on_the_old_day()
    {
        var s = await Seed(); using var api = s.Api;
        var (status, body) = await api.Move(s.CamembertTue, "2027-01-08");
        Assert.Equal((200, "moved"), (status, body.GetProperty("outcome").GetString()));
        var w = await api.Week("2027-W01");
        Assert.Equal([s.CamembertTue], Day(w, "2027-01-08").Select(m => m.Id));
        Assert.Equal([s.RisottoTue], Day(w, "2027-01-05").Select(m => m.Id));
    }

    [Fact]
    public async Task Moving_to_next_week_and_to_the_week_before_both_work()
    {
        var s = await Seed(); using var api = s.Api;
        await api.Move(s.RisottoThu, "2027-01-11");
        await api.Move(s.CamembertTue, "2027-01-03");
        Assert.Equal([s.RisottoThu], Day(await api.Week("2027-W02"), "2027-01-11").Select(m => m.Id));
        Assert.Equal([s.CamembertTue], Day(await api.Week("2026-W53"), "2027-01-03").Select(m => m.Id));
        var w = await api.Week("2027-W01");
        Assert.Empty(Day(w, "2027-01-07"));
        Assert.DoesNotContain(Day(w, "2027-01-05"), m => m.Id == s.CamembertTue);
    }

    [Fact]
    public async Task A_move_keeps_identity_and_recipe_and_changes_only_the_date()
    {
        var s = await Seed(); using var api = s.Api;
        var (_, body) = await api.Move(s.CamembertTue, "2027-01-08");
        var meal = body.GetProperty("plannedMeal");
        Assert.Equal(s.CamembertTue, meal.GetProperty("id").GetString());
        Assert.Equal(Ids.Camembert, meal.GetProperty("recipeId").GetString());
        Assert.Equal("2027-01-08", meal.GetProperty("date").GetString());
    }

    [Fact]
    public async Task Moving_to_a_day_that_holds_a_different_recipe_shows_both()
    {
        var s = await Seed(); using var api = s.Api;
        await api.Move(s.RisottoThu, "2027-01-08");
        await api.Move(s.CamembertTue, "2027-01-08");
        Assert.Equal(2, Day(await api.Week("2027-W01"), "2027-01-08").Count);
    }

    [Fact]
    public async Task Moving_onto_a_day_that_already_holds_the_same_recipe_is_refused_and_the_meal_stays()
    {
        var s = await Seed(); using var api = s.Api;
        var before = All(await api.Week("2027-W01"));
        var (status, body) = await api.Move(s.RisottoThu, "2027-01-05");
        Assert.Equal((200, "alreadyPlanned"), (status, body.GetProperty("outcome").GetString()));
        Assert.Equal(s.RisottoTue, body.GetProperty("plannedMeal").GetProperty("id").GetString());   // the entry that blocks it
        Assert.Equal(before, All(await api.Week("2027-W01")));                                        // nothing changed
    }

    [Fact]
    public async Task Moving_to_the_day_it_is_already_on_changes_nothing()
    {
        var s = await Seed(); using var api = s.Api;
        var before = All(await api.Week("2027-W01"));
        var (status, body) = await api.Move(s.RisottoThu, "2027-01-07");
        Assert.Equal((200, "moved"), (status, body.GetProperty("outcome").GetString()));
        Assert.Equal(before, All(await api.Week("2027-W01")));
    }

    [Fact]
    public async Task Removing_deletes_only_that_entry_and_the_recipe_and_its_file_are_untouched()
    {
        var s = await Seed(); using var api = s.Api;
        string Hash() => Convert.ToHexString(SHA256.HashData(Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld").OrderBy(f => f).SelectMany(File.ReadAllBytes).ToArray()));
        var fileHash = Hash();
        var (status, body) = await api.Remove(s.CamembertTue);
        Assert.Equal((200, "removed"), (status, body.GetProperty("outcome").GetString()));
        var w = await api.Week("2027-W01");
        Assert.Equal([s.RisottoTue], Day(w, "2027-01-05").Select(m => m.Id));
        Assert.Equal([s.RisottoThu], Day(w, "2027-01-07").Select(m => m.Id));
        var recipes = JsonDocument.Parse(await api.Client.GetStringAsync("/recipes")).RootElement.EnumerateArray().Select(r => r.GetProperty("id").GetString()).ToList();
        Assert.Contains(Ids.Camembert, recipes);
        Assert.Equal(fileHash, Hash());
    }

    [Fact]
    public async Task A_move_or_remove_leaves_every_other_meal_exactly_as_it_was()
    {
        var s = await Seed(); using var api = s.Api;
        var others = All(await api.Week("2027-W01")).Where(x => !x.EndsWith(s.CamembertTue)).ToArray();
        await api.Move(s.CamembertTue, "2027-01-09");
        Assert.Equal(others, All(await api.Week("2027-W01")).Where(x => !x.EndsWith(s.CamembertTue)).ToArray());
        await api.Remove(s.CamembertTue);
        Assert.Equal(others, All(await api.Week("2027-W01")));
    }

    [Fact]
    public async Task Removing_the_same_meal_twice_or_an_unknown_one_is_404_not_found()
    {
        var s = await Seed(); using var api = s.Api;
        await api.Remove(s.CamembertTue);
        foreach (var id in new[] { s.CamembertTue, Guid.NewGuid().ToString() })
        {
            var (status, body) = await api.Remove(id);
            Assert.Equal((404, "notFound"), (status, body.GetProperty("outcome").GetString()));
        }
        var (ms, mb) = await api.Move(Guid.NewGuid().ToString(), "2027-01-08");
        Assert.Equal((404, "notFound"), (ms, mb.GetProperty("outcome").GetString()));
        Assert.Equal(404, (await api.Remove("not-a-guid")).Status);
        Assert.Equal(2, All(await api.Week("2027-W01")).Length);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("08-01-2027")]
    [InlineData("2027-02-30")]
    [InlineData("2027-1-8")]
    public async Task A_malformed_date_is_400_and_the_meal_does_not_move(string? date)
    {
        var s = await Seed(); using var api = s.Api;
        var before = All(await api.Week("2027-W01"));
        Assert.Equal(400, (await api.Move(s.RisottoThu, date)).Status);
        Assert.Equal(before, All(await api.Week("2027-W01")));
    }

    [Fact]
    public async Task A_failed_move_or_remove_is_reported_and_the_plan_stays_as_last_saved()
    {
        var s = await Seed(flaky: true); using var api = s.Api;
        var before = All(await api.Week("2027-W01"));
        api.Flaky!.FailOnChange = true;
        var (ms, mb) = await api.Move(s.CamembertTue, "2027-01-08");
        var (rs, rb) = await api.Remove(s.CamembertTue);
        Assert.Equal((500, "saveFailed"), (ms, mb.GetProperty("outcome").GetString()));
        Assert.Equal((500, "saveFailed"), (rs, rb.GetProperty("outcome").GetString()));
        Assert.Equal(before, All(await api.Week("2027-W01")));
    }

    [Fact]
    public async Task Moves_and_removals_survive_a_full_restart_of_the_backend()
    {
        var db = Path.Combine(Path.GetTempPath(), $"mp-change-{Guid.NewGuid():N}.db");
        try
        {
            var s = await Seed(db: db); using var api = s.Api;
            await api.Move(s.CamembertTue, "2027-01-08");
            await api.Move(s.RisottoThu, "2027-01-11");
            await api.Remove(s.RisottoTue);
            api.Restart();
            var w1 = await api.Week("2027-W01");
            Assert.Equal([s.CamembertTue], Day(w1, "2027-01-08").Select(m => m.Id));
            Assert.Empty(Day(w1, "2027-01-05"));
            Assert.Empty(Day(w1, "2027-01-07"));
            Assert.Equal([s.RisottoThu], Day(await api.Week("2027-W02"), "2027-01-11").Select(m => m.Id));
        }
        finally { foreach (var f in Directory.GetFiles(Path.GetTempPath(), Path.GetFileName(db) + "*")) File.Delete(f); }
    }

    [Fact]
    public async Task A_moved_meal_can_be_planned_again_on_the_day_it_left()
    {
        var s = await Seed(); using var api = s.Api;
        await api.Move(s.RisottoThu, "2027-01-08");
        var (status, body) = await api.Plan("2027-W01", "2027-01-07", Ids.Risotto);
        Assert.Equal((201, "saved"), (status, body.GetProperty("outcome").GetString()));
    }

    [Fact]
    public async Task A_bad_id_on_move_is_404_even_without_a_body_and_a_good_id_without_a_body_is_400()
    {
        var s = await Seed(); using var api = s.Api;
        var bad = await api.Client.PatchAsync("/planned-meals/not-a-guid", null);
        Assert.Equal(404, (int)bad.StatusCode);
        var noBody = await api.Client.PatchAsync($"/planned-meals/{s.RisottoThu}", null);
        Assert.Equal(400, (int)noBody.StatusCode);
    }

    [Fact]
    public async Task One_odd_or_duplicate_catalogue_file_does_not_take_the_rest_down()
    {
        var copy = Path.Combine(Path.GetTempPath(), $"mp-cat-{Guid.NewGuid():N}");
        Directory.CreateDirectory(copy);
        try
        {
            foreach (var f in Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld")) File.Copy(f, Path.Combine(copy, Path.GetFileName(f)));
            File.WriteAllText(Path.Combine(copy, "odd.recipe.jsonld"), """{"@id":"urn:odd","name":"Odd","recipeIngredient":[1],"recipeInstructions":["x"]}""");
            var first = Directory.GetFiles(Repo.Catalogue, "*.recipe.jsonld").First();
            File.Copy(first, Path.Combine(copy, "zz-duplicate.recipe.jsonld"));
            using var api = new Api(catalogue: copy);
            var list = JsonDocument.Parse(await api.Client.GetStringAsync("/recipes")).RootElement.EnumerateArray().Select(r => r.GetProperty("id").GetString()).ToList();
            Assert.Equal(list.Count, list.Distinct().Count());
            Assert.DoesNotContain("urn:odd", list);
            Assert.Equal(200, (int)(await api.Client.GetAsync("/weeks/2027-W01")).StatusCode);
            var (status, _) = await api.Plan("2027-W01", "2027-01-05", Ids.Risotto);
            Assert.Equal(201, status);
        }
        finally { Directory.Delete(copy, true); }
    }
}
