# Meal planner: how to run the backend

You need Node 22.13 or newer. Run all commands in the main folder of the repository.

1. Install the packages one time: `npm install`
2. Start the three programs: `npm start`
3. Open the week view: <http://127.0.0.1:3000/api/weeks/2027-W01>

Press Ctrl+C to stop.

| Command | What it does |
|---|---|
| `npm test` | Runs all tests |
| `npm run typecheck` | Checks the TypeScript types |

| Program | Folder | Port | Task |
|---|---|---|---|
| BFF | `bff/` | 3000 | The only program that the user app calls |
| Planning | `backend/planning/` | 3001 | Keeps the plans in `backend/planning/data/planning.sqlite` |
| Mocks | `backend/mocks/` | 3002 | Stands in for the identity service and the recipe catalogue |

`backend/shared/` holds the week calculation and the types that all programs use.
