using System.Text.Json;
using System.Text.Json.Serialization;
using MealPlanner.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    o.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.Never;
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
});

string Resolve(string key, string fallback) =>
    Path.GetFullPath(builder.Configuration[key] ?? fallback, builder.Environment.ContentRootPath);

builder.Services.AddSingleton<ICatalogue>(sp => new FileCatalogue(Resolve("Catalogue:Path", "recipes"), sp.GetRequiredService<ILogger<FileCatalogue>>()));
builder.Services.AddSingleton<IPlannedMealStore>(_ => new SqlitePlannedMealStore(Resolve("Database:Path", "meal-planner.db"), builder.Configuration["Customer:Id"] ?? "customer-1"));
builder.Services.AddSingleton<PlannerService>();

var app = builder.Build();
_ = app.Services.GetRequiredService<IPlannedMealStore>(); // apply the migration at startup (fails fast on an unknown version)

app.MapGet("/recipes", (ICatalogue c) => c.All().Select(r => new RecipeSummary(r.Id, r.Name, r.Category)));

app.MapGet("/recipes/{recipeId}", (string recipeId, ICatalogue c) =>
    c.All().FirstOrDefault(r => r.Id == recipeId) is { } r ? Results.Ok(r) : Results.NotFound());

app.MapGet("/weeks/{week}", (string week, PlannerService s) =>
    s.GetWeek(week) is { } w ? Results.Ok(w) : Results.BadRequest());

app.MapPost("/planned-meals", (PlanMealRequest request, PlannerService s) =>
{
    var result = s.PlanMeal(request);
    if (result is null) return Results.BadRequest();
    return result.Outcome switch
    {
        PlanOutcome.Saved => Results.Json(result, statusCode: StatusCodes.Status201Created),
        PlanOutcome.AlreadyPlanned => Results.Ok(result),
        PlanOutcome.SaveFailed => Results.Json(result, statusCode: StatusCodes.Status500InternalServerError),
        _ => Results.Json(result, statusCode: StatusCodes.Status422UnprocessableEntity),
    };
});

app.MapPatch("/planned-meals/{id}", (string id, MoveMealRequest? request, PlannerService s) =>
{
    if (!Guid.TryParse(id, out var guid)) return Results.NotFound(new ChangeResult(ChangeOutcome.NotFound, null));
    var result = request is null ? null : s.MoveMeal(guid, request);
    if (result is null) return Results.BadRequest();
    return result.Outcome switch
    {
        ChangeOutcome.Moved or ChangeOutcome.AlreadyPlanned => Results.Ok(result),
        ChangeOutcome.NotFound => Results.Json(result, statusCode: StatusCodes.Status404NotFound),
        _ => Results.Json(result, statusCode: StatusCodes.Status500InternalServerError),
    };
});

app.MapDelete("/planned-meals/{id}", (string id, PlannerService s) =>
{
    if (!Guid.TryParse(id, out var guid)) return Results.NotFound(new ChangeResult(ChangeOutcome.NotFound, null));
    var result = s.RemoveMeal(guid);
    return result.Outcome switch
    {
        ChangeOutcome.Removed => Results.Ok(result),
        ChangeOutcome.NotFound => Results.Json(result, statusCode: StatusCodes.Status404NotFound),
        _ => Results.Json(result, statusCode: StatusCodes.Status500InternalServerError),
    };
});

app.Run();

public partial class Program;
