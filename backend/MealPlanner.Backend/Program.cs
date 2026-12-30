using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Serialization;
using MealPlanner.Backend;
using Microsoft.AspNetCore.Http.Json;
using Swashbuckle.AspNetCore.SwaggerUI;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<JsonOptions>(o =>
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)));

var options = builder.Configuration.GetSection("Planner").Get<PlannerOptions>() ?? new PlannerOptions();
var contentRoot = builder.Environment.ContentRootPath;
var databasePath = Path.IsPathRooted(options.DatabasePath) ? options.DatabasePath : Path.Combine(contentRoot, options.DatabasePath);
var catalogueFolder = string.IsNullOrWhiteSpace(options.CatalogueFolder) ? FindFixtureFolder(contentRoot) : options.CatalogueFolder;

builder.Services.AddSingleton<ICatalogue>(new FileCatalogue(catalogueFolder));
builder.Services.AddSingleton<IPlannedMealStore>(_ => new SqlitePlannedMealStore(databasePath));
builder.Services.AddSingleton(sp => new PlanningService(
    sp.GetRequiredService<ICatalogue>(), sp.GetRequiredService<IPlannedMealStore>(), options.CustomerId));

var app = builder.Build();

// One structured log line per request with a request id; no recipe bodies (spine, Consistency conventions).
app.Use(async (context, next) =>
{
    var requestId = context.Request.Headers.TryGetValue("x-request-id", out var h) && h.Count > 0
        ? h[0]! : Guid.NewGuid().ToString("N")[..12];
    context.Response.Headers["x-request-id"] = requestId;
    var watch = Stopwatch.StartNew();
    var failed = false;
    try { await next(); }
    catch { failed = true; throw; }
    finally
    {
        Console.WriteLine(JsonSerializer.Serialize(new
        {
            time = DateTime.UtcNow.ToString("O"), tier = "backend", requestId,
            method = context.Request.Method, path = context.Request.Path.Value,
            status = failed ? 500 : context.Response.StatusCode, ms = watch.ElapsedMilliseconds,
        }));
    }
});

// Swagger UI at /swagger, fed by the published contract. Local use only (AD-8).
var contractFile = Path.Combine(AppContext.BaseDirectory, "openapi", "contract.yaml");
app.MapGet("/openapi/contract.yaml", () => File.Exists(contractFile)
    ? Results.File(contractFile, "application/yaml") : Results.NotFound());
app.UseSwaggerUI(o =>
{
    o.RoutePrefix = "swagger";
    o.SwaggerEndpoint("/openapi/contract.yaml", "Meal Planner backend API");
});

app.MapGet("/recipes", (PlanningService planning) => Results.Ok(planning.ListRecipes()));

app.MapGet("/recipes/{recipeId}", (string recipeId, PlanningService planning) =>
    planning.GetRecipe(recipeId) is { } recipe ? Results.Ok(recipe) : Results.NotFound());

app.MapGet("/weeks/{week}", (string week, PlanningService planning) =>
    planning.GetWeek(week) is { } result ? Results.Ok(result) : Results.BadRequest());

app.MapPost("/planned-meals", (PlanMealRequest? request, PlanningService planning) =>
{
    if (request is null) return Results.BadRequest();
    var result = planning.Plan(request);
    if (result is null) return Results.BadRequest();
    var status = result.Outcome switch
    {
        PlanOutcome.Saved => StatusCodes.Status201Created,
        PlanOutcome.AlreadyPlanned => StatusCodes.Status200OK,
        PlanOutcome.DateOutsideWeek or PlanOutcome.RecipeNotInCatalogue => StatusCodes.Status422UnprocessableEntity,
        _ => StatusCodes.Status500InternalServerError,
    };
    return Results.Json(result, statusCode: status);
});

app.Run();

static string FindFixtureFolder(string start)
{
    for (var dir = new DirectoryInfo(start); dir is not null; dir = dir.Parent)
    {
        var candidate = Path.Combine(dir.FullName, "initiative-store", "exercise", "data", "recipes");
        if (Directory.Exists(candidate)) return candidate;
    }
    throw new InvalidOperationException("Catalogue folder not found; set Planner:CatalogueFolder.");
}

public partial class Program;
