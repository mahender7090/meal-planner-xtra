namespace MealPlanner.Backend;

public enum PlanOutcome { Saved, AlreadyPlanned, DateOutsideWeek, RecipeNotInCatalogue, SaveFailed }

public sealed record PlannedMealDto(string Id, string Date, string RecipeId, bool RecipeFound, string? RecipeName);

public sealed record DayDto(string Date, IReadOnlyList<PlannedMealDto> Meals);

public sealed record WeekDto(string Week, string StartDate, string EndDate, IReadOnlyList<DayDto> Days);

public sealed record PlanMealRequest(string? Week, string? Date, string? RecipeId);

public sealed record PlanMealResult(PlanOutcome Outcome, PlannedMealDto? PlannedMeal);

/// <summary>Business rules (AD-2). Validation order is fixed by AD-11 so one input has one outcome.</summary>
public sealed class PlanningService(ICatalogue catalogue, IPlannedMealStore store, string customerId)
{
    /// <summary>Null means the request is not well formed (HTTP 400, nothing saved).</summary>
    public PlanMealResult? Plan(PlanMealRequest request)
    {
        if (!IsoWeeks.TryParseWeek(request.Week, out var monday, out var sunday)) return null;
        if (!IsoWeeks.TryParseDate(request.Date, out var date)) return null;
        if (request.RecipeId is null) return null;

        if (date < monday || date > sunday) return new(PlanOutcome.DateOutsideWeek, null);

        try
        {
            var recipes = catalogue.ReadAll();
            var recipe = recipes.FirstOrDefault(r => r.Id == request.RecipeId);
            if (recipe is null) return new(PlanOutcome.RecipeNotInCatalogue, null);

            var (result, meal) = store.Insert(customerId, IsoWeeks.Format(date), recipe.Id);
            var dto = new PlannedMealDto(meal.Id, meal.Date, meal.RecipeId, true, recipe.Name);
            return new(result == InsertResult.Inserted ? PlanOutcome.Saved : PlanOutcome.AlreadyPlanned, dto);
        }
        catch (Exception)
        {
            // Storage or catalogue unavailable: nothing was committed (AD-3), report honestly (INV-5).
            return new(PlanOutcome.SaveFailed, null);
        }
    }

    /// <summary>Null means the week is not a valid ISO week.</summary>
    public WeekDto? GetWeek(string? week)
    {
        if (!IsoWeeks.TryParseWeek(week, out var monday, out var sunday)) return null;
        var meals = store.GetBetween(customerId, IsoWeeks.Format(monday), IsoWeeks.Format(sunday));
        var names = catalogue.ReadAll().ToDictionary(r => r.Id, r => r.Name, StringComparer.Ordinal);

        var days = Enumerable.Range(0, 7).Select(offset =>
        {
            var day = IsoWeeks.Format(monday.AddDays(offset));
            var dayMeals = meals.Where(m => m.Date == day)
                .Select(m => names.TryGetValue(m.RecipeId, out var name)
                    ? new PlannedMealDto(m.Id, m.Date, m.RecipeId, true, name)
                    : new PlannedMealDto(m.Id, m.Date, m.RecipeId, false, null))
                .ToList();
            return new DayDto(day, dayMeals);
        }).ToList();

        return new WeekDto(week!, IsoWeeks.Format(monday), IsoWeeks.Format(sunday), days);
    }

    public IReadOnlyList<RecipeSummary> ListRecipes() =>
        catalogue.ReadAll().Select(r => new RecipeSummary(r.Id, r.Name, r.Category)).ToList();

    public Recipe? GetRecipe(string id) => catalogue.ReadAll().FirstOrDefault(r => r.Id == id);
}
