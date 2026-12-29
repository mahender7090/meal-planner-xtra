# Meal planner: how to run it

You need Node 22.13 or newer. The lowest version on which the tests ran is 26.5.0. Run all commands in the main folder of the repository.

1. Install the packages one time: `npm install`
2. Start everything: `npm start`. This first builds the user app and then starts the three programs.
3. Open the user app: <http://localhost:3003>

Press Ctrl+C to stop.

| Call | What it does |
|---|---|
| `GET /api/weeks/2027-W01` | Shows the seven days of a week, with the meals at breakfast, lunch and dinner |
| `GET /api/recipes` | Lists the recipes with their name, category and yield |
| `GET /api/recipes/{recipeId}` | Shows the yield, the ingredients and the preparation steps of one recipe |
| `PUT /api/weeks/2027-W01/meals/{id}` | Adds a chosen or a proposed meal to a slot of a day |
| `PATCH /api/weeks/2027-W01/meals/{id}` | Moves a meal to another day or slot of the same week |
| `POST /api/weeks/2027-W01/meals/{id}/choose` | Marks a proposed meal as chosen |
| `DELETE /api/weeks/2027-W01/meals/{id}` | Removes a meal |

To add a meal, the user app makes a new id (a UUID in lower case) and sends a date, a slot (`breakfast`, `lunch` or `dinner`) and a recipe. If the user presses Save again, the user app sends the same id, and the plan keeps one meal. To propose a meal, the user app also sends the state `proposed`. Without a state, the meal is chosen. This example adds the risotto to dinner on Tuesday 5 January:

```bash
curl -X PUT http://127.0.0.1:3003/api/weeks/2027-W01/meals/$(uuidgen | tr A-Z a-z) -H 'content-type: application/json' -d '{"date":"2027-01-05","slot":"dinner","recipeId":"urn:xtra:mealplanner:fixture:libelle-lekker-1991"}'
```

| Command | What it does |
|---|---|
| `npm test` | Runs all tests |
| `npx vite mobile-app` | Shows each change of the screens at once, on the address that it prints. `npm start` must also run |
| `npm run typecheck` | Checks the TypeScript types |

| Program | Folder | Port | Task |
|---|---|---|---|
| BFF | `bff/` | 3003 | Gives the user app to the browser, and is the only program that the user app calls |
| Planning | `backend/planning/` | 3001 | Keeps the plans in `backend/planning/data/planning.sqlite` |
| Mocks | `backend/mocks/` | 3002 | Stands in for the identity service and the recipe catalogue |

`mobile-app/` holds the screens (React). `backend/shared/` holds the week calculation and the types that all programs use.

If the program says that the database file is from an older version, delete that file and start again. That file has no meal slots, so the new version cannot use it. The planned meals in it are lost.
