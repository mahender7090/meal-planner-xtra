using Microsoft.Data.Sqlite;

namespace MealPlanner.Api;

public interface IPlannedMealStore
{
    /// <summary>Inserts a meal. Returns the new row, or the existing row when the customer already planned this recipe on this date.</summary>
    (bool Inserted, StoredMeal Meal) Add(string date, string recipeId);
    IReadOnlyList<StoredMeal> Between(string fromDate, string toDate);
    /// <summary>Changes only the date of one entry (E02). Same id, same recipe.</summary>
    (ChangeOutcome Outcome, StoredMeal? Meal) Move(Guid id, string date);
    /// <summary>Deletes only that entry (E02).</summary>
    bool Remove(Guid id);
}

/// <summary>One SQLite file, one table (epic design: data schema). The unique key decides duplicates (AD-12).</summary>
public sealed class SqlitePlannedMealStore : IPlannedMealStore
{
    private const int CurrentVersion = 1;
    private const int ConstraintUnique = 2067;
    private readonly string _connectionString;
    private readonly string _customerId;

    public SqlitePlannedMealStore(string databasePath, string customerId)
    {
        var dir = Path.GetDirectoryName(Path.GetFullPath(databasePath));
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        _connectionString = new SqliteConnectionStringBuilder { DataSource = databasePath, Pooling = false }.ToString();
        _customerId = customerId;
        Migrate();
    }

    private SqliteConnection Open()
    {
        var c = new SqliteConnection(_connectionString);
        c.Open();
        using var p = c.CreateCommand();
        p.CommandText = "PRAGMA synchronous = FULL;";
        p.ExecuteNonQuery();
        return c;
    }

    private void Migrate()
    {
        using var c = Open();
        using var v = c.CreateCommand();
        v.CommandText = "PRAGMA user_version;";
        var version = Convert.ToInt32(v.ExecuteScalar());
        if (version > CurrentVersion) throw new InvalidOperationException($"Database version {version} is newer than this backend knows ({CurrentVersion}).");
        if (version == CurrentVersion) return;
        using var tx = c.BeginTransaction();
        using var m = c.CreateCommand();
        m.Transaction = tx;
        m.CommandText = """
            CREATE TABLE planned_meal (
              id          TEXT NOT NULL PRIMARY KEY,
              customer_id TEXT NOT NULL,
              date        TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
              recipe_id   TEXT NOT NULL,
              created_at  TEXT NOT NULL,
              UNIQUE (customer_id, date, recipe_id)
            );
            CREATE INDEX ix_planned_meal_customer_date ON planned_meal (customer_id, date);
            PRAGMA user_version = 1;
            """;
        m.ExecuteNonQuery();
        tx.Commit();
    }

    public (bool Inserted, StoredMeal Meal) Add(string date, string recipeId)
    {
        using var c = Open();
        var id = Guid.NewGuid();
        try
        {
            using var cmd = c.CreateCommand();
            cmd.CommandText = "INSERT INTO planned_meal (id, customer_id, date, recipe_id, created_at) VALUES ($id, $c, $d, $r, $t)";
            cmd.Parameters.AddWithValue("$id", id.ToString());
            cmd.Parameters.AddWithValue("$c", _customerId);
            cmd.Parameters.AddWithValue("$d", date);
            cmd.Parameters.AddWithValue("$r", recipeId);
            cmd.Parameters.AddWithValue("$t", DateTime.UtcNow.ToString("o"));
            cmd.ExecuteNonQuery();
            return (true, new StoredMeal(id, date, recipeId));
        }
        catch (SqliteException e) when (e.SqliteExtendedErrorCode == ConstraintUnique)
        {
            using var q = c.CreateCommand();
            q.CommandText = "SELECT id FROM planned_meal WHERE customer_id = $c AND date = $d AND recipe_id = $r";
            q.Parameters.AddWithValue("$c", _customerId);
            q.Parameters.AddWithValue("$d", date);
            q.Parameters.AddWithValue("$r", recipeId);
            if (q.ExecuteScalar() is string existing) return (false, new StoredMeal(Guid.Parse(existing), date, recipeId));
            // The blocking entry was removed between the refusal and this read: the day is free now, so save again.
            return Add(date, recipeId);
        }
    }

    public IReadOnlyList<StoredMeal> Between(string fromDate, string toDate)
    {
        using var c = Open();
        using var q = c.CreateCommand();
        q.CommandText = "SELECT id, date, recipe_id FROM planned_meal WHERE customer_id = $c AND date BETWEEN $a AND $b ORDER BY date, created_at, id";
        q.Parameters.AddWithValue("$c", _customerId);
        q.Parameters.AddWithValue("$a", fromDate);
        q.Parameters.AddWithValue("$b", toDate);
        var list = new List<StoredMeal>();
        using var r = q.ExecuteReader();
        while (r.Read()) list.Add(new StoredMeal(Guid.Parse(r.GetString(0)), r.GetString(1), r.GetString(2)));
        return list;
    }

    public (ChangeOutcome Outcome, StoredMeal? Meal) Move(Guid id, string date)
    {
        using var c = Open();
        try
        {
            using var cmd = c.CreateCommand();
            cmd.CommandText = "UPDATE planned_meal SET date = $d WHERE id = $id AND customer_id = $c RETURNING recipe_id";
            cmd.Parameters.AddWithValue("$d", date);
            cmd.Parameters.AddWithValue("$id", id.ToString());
            cmd.Parameters.AddWithValue("$c", _customerId);
            var recipeId = cmd.ExecuteScalar() as string;
            return recipeId is null ? (ChangeOutcome.NotFound, null) : (ChangeOutcome.Moved, new StoredMeal(id, date, recipeId));
        }
        catch (SqliteException e) when (e.SqliteExtendedErrorCode == ConstraintUnique)
        {
            // The unique key (customer, date, recipe) refused the move: the recipe is already on that day (INV-8). The entry stays where it was.
            using var q = c.CreateCommand();
            q.CommandText = "SELECT id, recipe_id FROM planned_meal WHERE customer_id = $c AND date = $d AND recipe_id = (SELECT recipe_id FROM planned_meal WHERE id = $id)";
            q.Parameters.AddWithValue("$c", _customerId);
            q.Parameters.AddWithValue("$d", date);
            q.Parameters.AddWithValue("$id", id.ToString());
            using var r = q.ExecuteReader();
            return r.Read() ? (ChangeOutcome.AlreadyPlanned, new StoredMeal(Guid.Parse(r.GetString(0)), date, r.GetString(1))) : (ChangeOutcome.AlreadyPlanned, null);
        }
    }

    public bool Remove(Guid id)
    {
        using var c = Open();
        using var cmd = c.CreateCommand();
        cmd.CommandText = "DELETE FROM planned_meal WHERE id = $id AND customer_id = $c";
        cmd.Parameters.AddWithValue("$id", id.ToString());
        cmd.Parameters.AddWithValue("$c", _customerId);
        return cmd.ExecuteNonQuery() > 0;
    }
}
