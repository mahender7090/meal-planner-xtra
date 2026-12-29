# backend

Node.js + TypeScript + Fastify service. It owns the meal-plan rules and stores plans in SQLite (`node:sqlite`). It reads the recipe catalogue from `initiative-store/exercise/data/recipes/`.

Runs on `http://127.0.0.1:4001`.

## Prerequisites

- Node.js **22.13 or newer** (`node -v`). `node:sqlite` is built in; there is nothing extra to install for it.

## Run

```bash
cd backend
npm install
npm run dev     # watch mode
# or
npm start       # single run
```

The database file `data/mealplanner.sqlite` is created on first start (git-ignored).

## Test and typecheck

```bash
npm test
npm run typecheck
```

## Settings (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `4001` | Port to listen on |
| `DB_PATH` | `backend/data/mealplanner.sqlite` | SQLite file location |
| `CATALOGUE_DIR` | `initiative-store/exercise/data/recipes` | Recipe catalogue folder |

## Look at the stored data

```bash
sqlite3 -header -column data/mealplanner.sqlite "SELECT * FROM planned_meal ORDER BY date, slot;"
```

To start with an empty plan, stop the backend and delete `data/mealplanner.sqlite`.
