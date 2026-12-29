using Microsoft.Data.Sqlite;

namespace MealPlanner.Api;

/// <summary>Business rules INV-1 to INV-8 live here and nowhere else (spine AD-2).</summary>
public sealed class PlannerService(ICatalogue catalogue, IPlannedMealStore store, ILogger<PlannerService> log)
{
    public WeekView? GetWeek(string week)
    {
        if (!IsoWeeks.TryParseWeek(week, out var monday)) return null;
        var byId = catalogue.All().ToDictionary(r => r.Id, StringComparer.Ordinal);
        var meals = store.Between(IsoWeeks.Format(monday), IsoWeeks.Format(monday.AddDays(6)));
        var days = Enumerable.Range(0, 7).Select(i =>
        {
            var date = IsoWeeks.Format(monday.AddDays(i));
            var day = meals.Where(m => m.Date == date).Select(m => ToView(m, byId)).ToList();
            return new DayView(date, day);
        }).ToList();
        return new WeekView(week, IsoWeeks.Format(monday), IsoWeeks.Format(monday.AddDays(6)), days);
    }

    /// <summary>Returns null when the request is malformed (HTTP 400, nothing saved).</summary>
    public PlanMealResult? PlanMeal(PlanMealRequest request)
    {
        if (!IsoWeeks.TryParseWeek(request.Week, out var monday) || !IsoWeeks.TryParseDate(request.Date, out var date) || string.IsNullOrEmpty(request.RecipeId))
            return null;                                                                   // AD-11 step 1
        if (date < monday || date > monday.AddDays(6))
            return new PlanMealResult(PlanOutcome.DateOutsideWeek, null);                  // INV-1
        var byId = catalogue.All().ToDictionary(r => r.Id, StringComparer.Ordinal);
        if (!byId.ContainsKey(request.RecipeId))
            return new PlanMealResult(PlanOutcome.RecipeNotInCatalogue, null);             // INV-2
        try
        {
            var (inserted, meal) = store.Add(IsoWeeks.Format(date), request.RecipeId);
            return new PlanMealResult(inserted ? PlanOutcome.Saved : PlanOutcome.AlreadyPlanned, ToView(meal, byId));
        }
        catch (Exception ex) when (ex is SqliteException or IOException or InvalidOperationException)
        {
            log.LogError(ex, "Saving a planned meal failed");
            return new PlanMealResult(PlanOutcome.SaveFailed, null);                       // INV-5
        }
    }

    /// <summary>Moves one entry to any date, in the same or another week (E02). Null means a malformed request (HTTP 400).</summary>
    public ChangeResult? MoveMeal(Guid id, MoveMealRequest request)
    {
        if (!IsoWeeks.TryParseDate(request.Date, out var date)) return null;
        var byId = catalogue.All().ToDictionary(r => r.Id, StringComparer.Ordinal);
        try
        {
            var (outcome, meal) = store.Move(id, IsoWeeks.Format(date));
            return new ChangeResult(outcome, meal is null ? null : ToView(meal, byId));
        }
        catch (Exception ex) when (ex is SqliteException or IOException or InvalidOperationException)
        {
            log.LogError(ex, "Moving a planned meal failed");
            return new ChangeResult(ChangeOutcome.SaveFailed, null);
        }
    }

    public ChangeResult RemoveMeal(Guid id)
    {
        try
        {
            return new ChangeResult(store.Remove(id) ? ChangeOutcome.Removed : ChangeOutcome.NotFound, null);
        }
        catch (Exception ex) when (ex is SqliteException or IOException or InvalidOperationException)
        {
            log.LogError(ex, "Removing a planned meal failed");
            return new ChangeResult(ChangeOutcome.SaveFailed, null);
        }
    }

    private static PlannedMeal ToView(StoredMeal m, Dictionary<string, Recipe> byId) =>
        byId.TryGetValue(m.RecipeId, out var r)
            ? new PlannedMeal(m.Id, m.Date, m.RecipeId, true, r.Name)
            : new PlannedMeal(m.Id, m.Date, m.RecipeId, false, null);
}
