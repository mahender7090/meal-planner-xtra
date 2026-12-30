using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace MealPlanner.Backend.Tests;

/// <summary>Real backend over HTTP with its own SQLite file; each instance can be "restarted" on the same file.</summary>
public sealed class PlannerApi : IDisposable
{
    public const string Risotto = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
    public const string Camembert = "urn:xtra:mealplanner:fixture:libelle-lekker-90338";

    private readonly WebApplicationFactory<Program> _factory;
    public HttpClient Client { get; }
    public string DatabasePath { get; }

    public PlannerApi(string? databasePath = null, string? catalogueFolder = null, Action<IServiceCollection>? services = null)
    {
        DatabasePath = databasePath ?? Path.Combine(Path.GetTempPath(), $"mealplanner-test-{Guid.NewGuid():N}.db");
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseSetting("Planner:DatabasePath", DatabasePath);
            if (catalogueFolder is not null) b.UseSetting("Planner:CatalogueFolder", catalogueFolder);
            if (services is not null) b.ConfigureTestServices(services);
        });
        Client = _factory.CreateClient();
    }

    public Task<HttpResponseMessage> Plan(string week, string date, string recipeId) =>
        Client.PostAsJsonAsync("/planned-meals", new { week, date, recipeId });

    public static async Task<JsonElement> Json(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>());

    public async Task<JsonElement> Week(string week)
    {
        var response = await Client.GetAsync($"/weeks/{week}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await Json(response);
    }

    /// <summary>Recipe ids listed under one date of a week response.</summary>
    public static List<string> RecipesOn(JsonElement week, string date) =>
        week.GetProperty("days").EnumerateArray()
            .Single(d => d.GetProperty("date").GetString() == date)
            .GetProperty("meals").EnumerateArray()
            .Select(m => m.GetProperty("recipeId").GetString()!).ToList();

    public void Dispose()
    {
        Client.Dispose();
        _factory.Dispose();
    }

    public void DeleteDatabase()
    {
        foreach (var f in new[] { DatabasePath, DatabasePath + "-journal", DatabasePath + "-wal", DatabasePath + "-shm" })
            if (File.Exists(f)) File.Delete(f);
    }

    public static void ReplaceStore(IServiceCollection s, IPlannedMealStore store) =>
        s.Replace(ServiceDescriptor.Singleton(store));
}
