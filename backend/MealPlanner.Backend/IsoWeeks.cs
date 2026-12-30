using System.Globalization;
using System.Text.RegularExpressions;

namespace MealPlanner.Backend;

/// <summary>ISO 8601 weeks (AD-6). Strict formats only: YYYY-Www and YYYY-MM-DD.</summary>
public static partial class IsoWeeks
{
    [GeneratedRegex(@"^[0-9]{4}-W[0-9]{2}$")]
    private static partial Regex WeekPattern();

    [GeneratedRegex(@"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")]
    private static partial Regex DatePattern();

    /// <summary>Returns the Monday and Sunday of the week, or false when the text is not a real ISO week.</summary>
    public static bool TryParseWeek(string? text, out DateOnly monday, out DateOnly sunday)
    {
        monday = sunday = default;
        if (text is null || !WeekPattern().IsMatch(text)) return false;
        var year = int.Parse(text.AsSpan(0, 4), CultureInfo.InvariantCulture);
        var week = int.Parse(text.AsSpan(6, 2), CultureInfo.InvariantCulture);
        if (year < 1 || year > 9998) return false;
        if (week < 1 || week > ISOWeek.GetWeeksInYear(year)) return false;
        var start = ISOWeek.ToDateTime(year, week, DayOfWeek.Monday);
        monday = DateOnly.FromDateTime(start);
        sunday = monday.AddDays(6);
        return true;
    }

    /// <summary>Strict calendar date YYYY-MM-DD; rejects other layouts that a lenient parser would accept.</summary>
    public static bool TryParseDate(string? text, out DateOnly date)
    {
        date = default;
        if (text is null || !DatePattern().IsMatch(text)) return false;
        return DateOnly.TryParseExact(text, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date);
    }

    public static string Format(DateOnly date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}
