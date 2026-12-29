using System.Globalization;
using System.Text.RegularExpressions;

namespace MealPlanner.Api;

/// <summary>ISO weeks (Monday to Sunday) and calendar dates as plain strings (spine AD-6).</summary>
public static partial class IsoWeeks
{
    [GeneratedRegex(@"^([0-9]{4})-W([0-9]{2})\z")]
    private static partial Regex WeekPattern();

    public static bool TryParseWeek(string? value, out DateOnly monday)
    {
        monday = default;
        if (value is null) return false;
        var m = WeekPattern().Match(value);
        if (!m.Success) return false;
        var year = int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture);
        var week = int.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture);
        if (year < 1 || year > 9998 || week < 1 || week > ISOWeek.GetWeeksInYear(year)) return false;
        var d = ISOWeek.ToDateTime(year, week, DayOfWeek.Monday);
        monday = DateOnly.FromDateTime(d);
        return true;
    }

    public static bool TryParseDate(string? value, out DateOnly date) =>
        DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date)
        && value!.Length == 10;

    public static string Format(DateOnly d) => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    public static string WeekOf(DateOnly monday)
    {
        var dt = monday.ToDateTime(TimeOnly.MinValue);
        return $"{ISOWeek.GetYear(dt):D4}-W{ISOWeek.GetWeekOfYear(dt):D2}";
    }
}
