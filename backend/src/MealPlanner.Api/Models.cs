using System.Text.Json.Serialization;

namespace MealPlanner.Api;

[JsonConverter(typeof(JsonStringEnumConverter<PlanOutcome>))]
public enum PlanOutcome { Saved, AlreadyPlanned, DateOutsideWeek, RecipeNotInCatalogue, SaveFailed }

[JsonConverter(typeof(JsonStringEnumConverter<ChangeOutcome>))]
public enum ChangeOutcome { Moved, Removed, AlreadyPlanned, NotFound, SaveFailed }

public sealed record RecipeSummary(string Id, string Name, string? Category);
public sealed record Step(int Position, string Text);
public sealed record Recipe(string Id, string Name, string Category, string Yield, IReadOnlyList<string> Ingredients, IReadOnlyList<Step> Steps, string? Source);
public sealed record StoredMeal(Guid Id, string Date, string RecipeId);
public sealed record PlannedMeal(Guid Id, string Date, string RecipeId, bool RecipeFound, string? RecipeName);
public sealed record DayView(string Date, IReadOnlyList<PlannedMeal> Meals);
public sealed record WeekView(string Week, string StartDate, string EndDate, IReadOnlyList<DayView> Days);
public sealed record PlanMealRequest(string? Week, string? Date, string? RecipeId);
public sealed record PlanMealResult(PlanOutcome Outcome, PlannedMeal? PlannedMeal);
public sealed record MoveMealRequest(string? Date);
public sealed record ChangeResult(ChangeOutcome Outcome, PlannedMeal? PlannedMeal);
