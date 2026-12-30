# Backend (.NET 10, SQLite)

Owns every rule, the catalogue and the database (spine AD-2..AD-5).

| Task | Command (from `backend/`) |
| --- | --- |
| Start on http://localhost:5000 | `dotnet run --project MealPlanner.Backend` |
| Test | `dotnet test` |

Test the API by hand: start the backend and open http://localhost:5000/swagger (Swagger UI, fed by the contract file `contract.yaml` in the epic's architecture folder). Use "Try it out" on each call.

Configuration (`MealPlanner.Backend/appsettings.json`, override with `Planner__DatabasePath`, `Planner__CatalogueFolder`, `Planner__CustomerId`, `Urls`): the database defaults to `backend/MealPlanner.Backend/data/mealplanner.db` (git-ignored); the catalogue defaults to `initiative-store/exercise/data/recipes`.

If `dotnet restore` fails with 401 from the company NuGet feed, restore from the public feed for this repo: `dotnet restore --source https://api.nuget.org/v3/index.json`, then use `--no-restore` for build and test.
