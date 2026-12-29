using Microsoft.AspNetCore.TestHost;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using MealPlanner.Api;

namespace MealPlanner.Api.Tests;

public static class Repo
{
    public static string Catalogue
    {
        get
        {
            var dir = new DirectoryInfo(AppContext.BaseDirectory);
            while (dir is not null && !Directory.Exists(Path.Combine(dir.FullName, "initiative-store"))) dir = dir.Parent;
            return Path.Combine(dir!.FullName, "initiative-store", "exercise", "data", "recipes");
        }
    }
}

public sealed class FlakyStore(IPlannedMealStore inner) : IPlannedMealStore
{
    public bool FailOnAdd { get; set; }
    public (bool Inserted, StoredMeal Meal) Add(string date, string recipeId) =>
        FailOnAdd ? throw new Microsoft.Data.Sqlite.SqliteException("disk I/O error", 10) : inner.Add(date, recipeId);
    public IReadOnlyList<StoredMeal> Between(string a, string b) => inner.Between(a, b);
    public bool FailOnChange { get; set; }
    public (ChangeOutcome Outcome, StoredMeal? Meal) Move(Guid id, string date) =>
        FailOnChange ? throw new Microsoft.Data.Sqlite.SqliteException("disk I/O error", 10) : inner.Move(id, date);
    public bool Remove(Guid id) =>
        FailOnChange ? throw new Microsoft.Data.Sqlite.SqliteException("disk I/O error", 10) : inner.Remove(id);
}

/// <summary>A real backend on a temp SQLite file and the real catalogue (or a copy).</summary>
public sealed class Api : IDisposable
{
    public string Db { get; }
    public string CataloguePath { get; }
    public HttpClient Client { get; private set; }
    public FlakyStore? Flaky { get; private set; }
    private WebApplicationFactory<Program> _factory;
    private readonly bool _ownsDb;

    public Api(string? db = null, string? catalogue = null, bool flaky = false)
    {
        _ownsDb = db is null;
        Db = db ?? Path.Combine(Path.GetTempPath(), $"mp-test-{Guid.NewGuid():N}.db");
        CataloguePath = catalogue ?? Repo.Catalogue;
        (_factory, Client) = Start(flaky);
    }

    private (WebApplicationFactory<Program>, HttpClient) Start(bool flaky)
    {
        var f = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseSetting("Database:Path", Db);
            b.UseSetting("Catalogue:Path", CataloguePath);
            if (flaky)
                b.ConfigureTestServices(s =>
                {
                    var real = s.First(d => d.ServiceType == typeof(IPlannedMealStore));
                    s.Remove(real);
                    s.AddSingleton<IPlannedMealStore>(sp =>
                    {
                        var inner = (IPlannedMealStore)real.ImplementationFactory!(sp);
                        return Flaky = new FlakyStore(inner);
                    });
                });
        });
        return (f, f.CreateClient());
    }

    public void Restart()
    {
        Client.Dispose();
        _factory.Dispose();
        (_factory, Client) = Start(false);
    }

    public async Task<(int Status, JsonElement Body)> Plan(string week, string date, string recipeId)
    {
        var r = await Client.PostAsJsonAsync("/planned-meals", new { week, date, recipeId });
        var text = await r.Content.ReadAsStringAsync();
        return ((int)r.StatusCode, text.Length > 0 ? JsonDocument.Parse(text).RootElement.Clone() : default);
    }

    public async Task<(int Status, JsonElement Body)> Move(string id, string? date)
    {
        var r = await Client.PatchAsJsonAsync($"/planned-meals/{id}", new { date });
        var text = await r.Content.ReadAsStringAsync();
        return ((int)r.StatusCode, text.Length > 0 ? JsonDocument.Parse(text).RootElement.Clone() : default);
    }

    public async Task<(int Status, JsonElement Body)> Remove(string id)
    {
        var r = await Client.DeleteAsync($"/planned-meals/{id}");
        var text = await r.Content.ReadAsStringAsync();
        return ((int)r.StatusCode, text.Length > 0 ? JsonDocument.Parse(text).RootElement.Clone() : default);
    }

    public async Task<JsonElement> Week(string week)
    {
        var r = await Client.GetAsync($"/weeks/{week}");
        r.EnsureSuccessStatusCode();
        return JsonDocument.Parse(await r.Content.ReadAsStringAsync()).RootElement.Clone();
    }

    public void Dispose()
    {
        Client.Dispose();
        _factory.Dispose();
        if (_ownsDb) foreach (var f in Directory.GetFiles(Path.GetTempPath(), Path.GetFileName(Db) + "*")) try { File.Delete(f); } catch { }
    }
}

public static class Ids
{
    public const string Risotto = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
    public const string Camembert = "urn:xtra:mealplanner:fixture:libelle-lekker-90338";
    public const string Marmercake = "urn:xtra:mealplanner:fixture:libelle-lekker-14473";
    public const string Unknown = "urn:xtra:mealplanner:fixture:does-not-exist";
}
