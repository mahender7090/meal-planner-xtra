# backend (.NET 10 API)

Owns every business rule (week bounds, catalogue check, no duplicate on a day, honest saving) and the SQLite file. Contract: `initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml`.

```
cd backend
dotnet test                      # 27 tests, real SQLite file + the real recipe catalogue
cd src/MealPlanner.Api && dotnet run --no-launch-profile
```

Defaults are in `src/MealPlanner.Api/appsettings.json` and can be overridden with environment variables (`Database__Path`, `Catalogue__Path`, `Customer__Id`, `Urls`). The database defaults to `backend/data/` (git-ignored). Delete that file to start with an empty plan. The recipe files are only ever read.
