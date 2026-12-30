using Microsoft.Data.Sqlite;

namespace MealPlanner.Backend;

public sealed record StoredMeal(string Id, string Date, string RecipeId);

public enum InsertResult { Inserted, Duplicate }

public interface IPlannedMealStore
{
    /// <summary>Inserts one row and commits. A unique-key violation returns Duplicate and the existing row (AD-12).</summary>
    (InsertResult Result, StoredMeal Meal) Insert(string customerId, string date, string recipeId);

    /// <summary>Meals between two dates inclusive, ordered by date, created_at, id (AD-13).</summary>
    IReadOnlyList<StoredMeal> GetBetween(string customerId, string fromDate, string toDate);
}

/// <summary>The one SQLite file (AD-3). Schema version lives in PRAGMA user_version; unknown versions refuse to start.</summary>
public sealed class SqlitePlannedMealStore : IPlannedMealStore
{
    private const int CurrentVersion = 1;
    private const int SqliteConstraint = 19;
    private readonly string _connectionString;
    private readonly object _clock = new();
    private long _lastTicks;

    public SqlitePlannedMealStore(string databasePath)
    {
        var dir = Path.GetDirectoryName(Path.GetFullPath(databasePath));
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        _connectionString = new SqliteConnectionStringBuilder
        {
            DataSource = databasePath,
            Mode = SqliteOpenMode.ReadWriteCreate,
            Pooling = false,
        }.ToString();
        Migrate();
    }

    private SqliteConnection Open()
    {
        var connection = new SqliteConnection(_connectionString);
        connection.Open();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = "PRAGMA synchronous = FULL;";
        cmd.ExecuteNonQuery();
        return connection;
    }

    private void Migrate()
    {
        using var connection = Open();
        long version;
        using (var cmd = connection.CreateCommand())
        {
            cmd.CommandText = "PRAGMA user_version;";
            version = (long)cmd.ExecuteScalar()!;
        }
        if (version == CurrentVersion) return;
        if (version != 0)
            throw new InvalidOperationException($"Database version {version} is not known to this backend.");

        using var tx = connection.BeginTransaction();
        using var create = connection.CreateCommand();
        create.Transaction = tx;
        create.CommandText = """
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
        create.ExecuteNonQuery();
        tx.Commit();
    }

    /// <summary>UTC timestamp that strictly increases, so planning order survives equal clock readings.</summary>
    private string NextCreatedAt()
    {
        lock (_clock)
        {
            var ticks = Math.Max(DateTime.UtcNow.Ticks, _lastTicks + 1);
            _lastTicks = ticks;
            return new DateTime(ticks, DateTimeKind.Utc).ToString("O");
        }
    }

    public (InsertResult Result, StoredMeal Meal) Insert(string customerId, string date, string recipeId)
    {
        using var connection = Open();
        var id = Guid.NewGuid().ToString();
        using var tx = connection.BeginTransaction();
        try
        {
            using var insert = connection.CreateCommand();
            insert.Transaction = tx;
            insert.CommandText = "INSERT INTO planned_meal (id, customer_id, date, recipe_id, created_at) VALUES ($id, $c, $d, $r, $t)";
            insert.Parameters.AddWithValue("$id", id);
            insert.Parameters.AddWithValue("$c", customerId);
            insert.Parameters.AddWithValue("$d", date);
            insert.Parameters.AddWithValue("$r", recipeId);
            insert.Parameters.AddWithValue("$t", NextCreatedAt());
            insert.ExecuteNonQuery();
            tx.Commit();
            return (InsertResult.Inserted, new StoredMeal(id, date, recipeId));
        }
        catch (SqliteException e) when (e.SqliteErrorCode == SqliteConstraint && e.SqliteExtendedErrorCode == 2067)
        {
            // SQLITE_CONSTRAINT_UNIQUE: same customer, date and recipe already stored.
            tx.Rollback();
            using var select = connection.CreateCommand();
            select.CommandText = "SELECT id FROM planned_meal WHERE customer_id = $c AND date = $d AND recipe_id = $r";
            select.Parameters.AddWithValue("$c", customerId);
            select.Parameters.AddWithValue("$d", date);
            select.Parameters.AddWithValue("$r", recipeId);
            var existing = (string)select.ExecuteScalar()!;
            return (InsertResult.Duplicate, new StoredMeal(existing, date, recipeId));
        }
    }

    public IReadOnlyList<StoredMeal> GetBetween(string customerId, string fromDate, string toDate)
    {
        using var connection = Open();
        using var cmd = connection.CreateCommand();
        cmd.CommandText = """
            SELECT id, date, recipe_id FROM planned_meal
            WHERE customer_id = $c AND date BETWEEN $from AND $to
            ORDER BY date, created_at, id
            """;
        cmd.Parameters.AddWithValue("$c", customerId);
        cmd.Parameters.AddWithValue("$from", fromDate);
        cmd.Parameters.AddWithValue("$to", toDate);
        var meals = new List<StoredMeal>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read()) meals.Add(new StoredMeal(reader.GetString(0), reader.GetString(1), reader.GetString(2)));
        return meals;
    }
}
