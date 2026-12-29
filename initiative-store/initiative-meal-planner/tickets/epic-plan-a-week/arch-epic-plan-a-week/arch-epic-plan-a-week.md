---
title: "Plan a week and find it again: epic technical design"
template: arch-epic
label: "Epic Technical Design"
version: 1.1.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../epic-plan-a-week.md
  - ../tickets/story-customer-plans-a-recipe-on-a-day-and-finds-it-again.md
  - ../../../arch-spine-meal-planner/arch-spine-meal-planner.md
  - ../../../../exercise/04-business-rules.md
  - ../../../../exercise/data/recipes/pompoenrisotto-met-pecorino.recipe.jsonld
---

# Plan a week and find it again: epic technical design

## Table of Contents

- [Context and inherited spine](#context-and-inherited-spine)
- [Codebase grounding](#codebase-grounding)
- [Story seam contracts](#story-seam-contracts)
- [Data schema and migrations](#data-schema-and-migrations)
- [Component and state flows](#component-and-state-flows)
- [Invariants and decisions](#invariants-and-decisions)
- [Stack](#stack)
- [Spine impact and deferred](#spine-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited spine

Epic ticket: [epic-plan-a-week](../epic-plan-a-week.md). Parent spine: [arch-spine-meal-planner](../../../arch-spine-meal-planner/arch-spine-meal-planner.md). Owned capability: CAP-1 (plan a week and find it again). Requirements: E01-REQ-01 to E01-REQ-14, split over S1 (first slice) and S2 (several meals, repeat confirm, snack limit).

| Target | Bound | Design consequence |
| --- | --- | --- |
| OKR-1 | Passable: 8 of 10 schedule 3 meals in 3 min | One GraphQL query per screen; no optimistic UI (AD-11). |
| OKR-2 | Passable: 9 of 10 find a day's meal in 30 s | The week screen needs one query that returns the week, its meals and each recipe name. |
| INV-1, INV-2 | Reference, never copy; catalogue read-only | The plan table has no recipe text; the catalogue is only read. |
| INV-3, INV-4, INV-5 | Valid recipe; date in week; saved means saved | One validate-and-insert transaction (AD-13). |
| INV-6 | ISO week; Brussels today | Backend computes weeks (spine AD-5). |
| INV-8, INV-9, INV-10 | English UI, Dutch content; text only; own identity | See the recipe type and the table below. |

Binding parent decisions, inherited read-only: spine AD-1 (three components), AD-2 (backend is the rule authority), AD-3 (BFF joins recipes), AD-4 (planned meal shape), AD-5 (backend computes weeks), AD-6 (SQLite), AD-7 (typed errors), AD-8 (schema-first), AD-9 (strict TypeScript), AD-10 (Expo, web and phone). Local decisions start at AD-11.

## Codebase grounding

No code exists yet: `backend/`, `bff/` and `mobile-app/` are not created. There are no conventions to ratify and no tests to follow. The only live inputs are the catalogue files.

Catalogue facts, checked on all 11 files in `initiative-store/exercise/data/recipes/`: each has the same fields. They are `@id`, `name`, `recipeCategory`, `recipeYield`, `recipeIngredient` (list of strings), `recipeInstructions` (list of `HowToStep` with `position` and `text`) and `isBasedOn` (a URL, shown as text only). There is no image field. The `@id` values look like `urn:xtra:mealplanner:fixture:libelle-lekker-1991`, so they contain colons and must be URL-encoded in paths.

## Story seam contracts

Three seams are shared by S1, S2 and the sibling epic `epic-change-your-mind`. The canonical GraphQL contract is `bff/schema.graphql` (spine AD-8). The block below is its first version, so that S1 and S2 are built against one schema. No `contract.yaml` is written, because the GraphQL file serves as the contract.

### Seam 1: GraphQL (mobile-app to bff)

```graphql
scalar Date                       # "YYYY-MM-DD", no time

enum Slot { BREAKFAST LUNCH DINNER SNACK }

type Query {
  weekContaining(date: Date!): Week!   # app sends today, read in Europe/Brussels
  week(id: ID!): Week!                 # id like "2026-W53"
  recipes: [RecipeSummary!]!           # sorted by name
  recipe(id: ID!): Recipe              # null when not in the catalogue
}

type Week {
  id: ID!
  startDate: Date!                     # Monday
  endDate: Date!                       # Sunday
  previousWeekId: ID!
  nextWeekId: ID!
  days: [Day!]!                        # always 7, Monday to Sunday
}

type Day { date: Date!  meals: [PlannedMeal!]! }   # sorted: slot order, then created order

type PlannedMeal {
  id: ID!
  date: Date!
  slot: Slot!
  recipe: Recipe                       # null only if the recipe left the catalogue
}

type RecipeSummary { id: ID!  name: String! }

type Recipe {
  id: ID!                              # the catalogue @id
  name: String!
  category: String
  yield: String
  ingredients: [String!]!
  steps: [String!]!                    # in position order
  source: String                       # text only, never a link target (INV-9)
}

type Mutation { addPlannedMeal(input: AddPlannedMealInput!): AddPlannedMealPayload! }

input AddPlannedMealInput {
  weekId: ID!
  recipeId: ID!
  date: Date!
  slot: Slot                           # nullable on purpose: the backend returns SLOT_REQUIRED
  confirmed: Boolean                   # true after the customer accepts a repeat prompt (S2)
}

type AddPlannedMealPayload {
  meal: PlannedMeal                    # set only when saved
  needsConfirmation: Boolean!          # true: nothing saved, ask, then resend with confirmed
  userErrors: [UserError!]!
}

type UserError { code: String!  message: String! }   # message in English, built by the BFF
```

### Seam 2: HTTP JSON (bff to backend)

| Call | Success | Notes |
| --- | --- | --- |
| `GET /weeks/by-date/{date}` | `200` week with meals | The week that contains `date`. `400 INVALID_DATE` if not a real calendar date. |
| `GET /weeks/{weekId}` | `200` week with meals | `400 INVALID_WEEK` if the id is not a real ISO week. |
| `GET /recipes` | `200` list of `{id, name}` | Sorted by name. |
| `GET /recipes/{id}` | `200` full recipe | `id` is URL-encoded. `404 RECIPE_NOT_FOUND`. |
| `POST /weeks/{weekId}/meals` | `201` saved, `200` needs confirmation, `422` rejected | Body `{recipeId, date, slot, confirmed}`. See below. |

Week body (both `GET /weeks` calls):

```json
{ "id": "2026-W53", "startDate": "2026-12-28", "endDate": "2027-01-03",
  "previousWeekId": "2026-W52", "nextWeekId": "2027-W01",
  "meals": [ { "id": "uuid", "date": "2027-01-03", "slot": "dinner", "recipeId": "urn:..." } ] }
```

The BFF builds the seven `days` from `startDate` and the meals list, so the backend does not repeat date arithmetic.

`POST /weeks/{weekId}/meals` outcomes:

| Status | Body | When |
| --- | --- | --- |
| `201` | `{ "status": "saved", "meal": {...} }` | Saved. |
| `200` | `{ "status": "needs-confirmation", "reason": "SAME_RECIPE_SAME_DATE" }` | The recipe is already planned on that date and `confirmed` is not true. Nothing is saved. |
| `422` | `{ "status": "rejected", "errors": [ { "code": "...", "params": {...} } ] }` | A rule failed. Nothing is saved. |
| `500` | `{ "status": "failed", "errors": [ { "code": "SAVE_FAILED" } ] }` | The write failed. The last saved plan is unchanged (INV-5). |

Error codes, shared by backend and BFF:

| Code | Rule | `params` | Requirement |
| --- | --- | --- | --- |
| `SLOT_REQUIRED` | `slot` missing | none | E01-REQ-06 |
| `DATE_OUTSIDE_WEEK` | date not in the week | `startDate`, `endDate` | E01-REQ-14 |
| `RECIPE_NOT_FOUND` | `recipeId` not in the catalogue | none | INV-3 |
| `INVALID_WEEK`, `INVALID_DATE` | malformed input | none | defensive |
| `SNACK_LIMIT_REACHED` | 3 snacks already on that date | `limit: 3` | E01-REQ-10 (S2) |
| `SAVE_FAILED` | the write failed | none | E01-REQ-13 |

The backend sends codes and `params` only. The BFF turns them into English messages, for example "That date is outside this week. Choose a day from 28 Dec 2026 to 3 Jan 2027." This keeps wording in one place (INV-8).

### Seam 3: shared rule function

The backend has one function, `validateMeal(weekId, date, slot, recipeId, existingMeals)`, that returns rule errors or an "ok" result. `addPlannedMeal` uses it now. The move flow in `epic-change-your-mind` must use the same function, so the same-day repeat prompt and the snack limit behave the same way (ticket decision: a move triggers the same rules as an add).

## Data schema and migrations

Persistent data is one table in the SQLite file `backend/data/mealplanner.sqlite` (path from config; git-ignored).

```sql
CREATE TABLE planned_meal (
  id           TEXT PRIMARY KEY,                       -- UUID v4, own identity (INV-10)
  customer_id  TEXT NOT NULL,                          -- always 'demo-customer'
  week_id      TEXT NOT NULL,                          -- '2026-W53'
  date         TEXT NOT NULL,                          -- 'YYYY-MM-DD', inside week_id
  slot         TEXT NOT NULL CHECK (slot IN ('breakfast','lunch','dinner','snack')),
  recipe_id    TEXT NOT NULL,                          -- catalogue @id; no recipe text (INV-1)
  created_at   TEXT NOT NULL                           -- ISO timestamp; orders meals within a slot
);
CREATE INDEX planned_meal_week ON planned_meal (customer_id, week_id);
CREATE INDEX planned_meal_date ON planned_meal (customer_id, date);
```

```mermaid
erDiagram
  PLANNED_MEAL {
    text id PK
    text customer_id
    text week_id
    text date
    text slot
    text recipe_id
    text created_at
  }
```

Notes:
- There is no separate plan table. A plan is the set of rows for one customer and one week. A week with no rows is a valid empty plan (BR3). The spine's `MEAL_PLAN` entity is therefore a logical view, not a table.
- There is no foreign key to the recipe, because the catalogue is a set of files. The backend checks the recipe on write (INV-3).
- Migration: the database starts at `PRAGMA user_version = 0`. At startup the backend applies numbered migrations in order and sets the version. Migration 1 creates the table and indexes above. Each migration runs in a transaction.
- Rollback: this is local demo data only. To roll back, stop the backend and delete the file. No migration needs a down step.

## Component and state flows

The add flow, including the repeat prompt and a failed save:

```mermaid
sequenceDiagram
  participant A as mobile-app
  participant B as bff
  participant K as backend
  A->>B: addPlannedMeal(weekId, recipeId, date, slot)
  B->>K: POST /weeks/{weekId}/meals
  K->>K: BEGIN IMMEDIATE, validate, count, insert
  alt rule fails
    K-->>B: 422 errors with codes
    B-->>A: userErrors with English messages, meal null
  else same recipe on the same date, not confirmed (S2)
    K-->>B: 200 needs-confirmation
    B-->>A: needsConfirmation true
    A->>B: customer confirms, resend with confirmed true
  else saved
    K-->>B: 201 saved
    B-->>A: meal set
    A->>B: week(id) refetch
  else write fails
    K-->>B: 500 SAVE_FAILED
    B-->>A: userErrors SAVE_FAILED, meal null
  end
```

Validation order inside the backend transaction. Each step stops at the first failure:
1. `weekId` is a real ISO week, and `date` is a real calendar date (`INVALID_WEEK`, `INVALID_DATE`).
2. `date` is inside the week (`DATE_OUTSIDE_WEEK`).
3. `recipeId` is in the catalogue (`RECIPE_NOT_FOUND`).
4. `slot` is present and valid (`SLOT_REQUIRED`).
5. Snack limit: for `snack`, fewer than 3 snacks already on that date (`SNACK_LIMIT_REACHED`).
6. Repeat: the same recipe is already on that date, in any slot, and `confirmed` is not true (`needs-confirmation`).
7. Insert, and commit.

After any mutation the app refetches the week and shows only what the backend returns.

Restart (E01-REQ-11) needs no flow of its own: the app loads `weekContaining(today)` on start, and the plan lives in the backend's SQLite file. Reloading or restarting the app or browser never touches stored plans.

## Invariants and decisions

### AD-11 — No optimistic UI: show a meal only after the backend confirms it

- **Binds:** E01
- **Prevents:** a failed save appearing as saved (INV-5, E01-REQ-13).
- **Rule:** The app shows a new meal only after the mutation returns `meal`, and then refetches the week. It shows no placeholder meal while a request is pending.
- **Why:** Local calls are fast, so OKR-1 is not at risk, and the rule is simple to verify.

### AD-12 — A plan is the set of `planned_meal` rows; there is no plan table

- **Binds:** E01, `epic-change-your-mind`
- **Prevents:** a plan record that must be created before the first meal, and "empty plan" special cases.
- **Rule:** The backend stores only `planned_meal` rows. An empty week is a week with no rows.

### AD-13 — Validate and insert in one immediate transaction

- **Binds:** E01, `epic-change-your-mind`
- **Prevents:** two quick saves both passing the snack check, or a half-saved meal (INV-5, INV-10).
- **Rule:** The add operation begins an immediate transaction, runs the validation order above, inserts and commits. Any failure rolls back.
- **Why:** The ticket asks what happens when Save is pressed twice. Two identical requests give the second one a repeat prompt. A double-tap with `confirmed: true` is the one case the backend cannot tell apart from two intended meals. The app must disable the Save button while a request is pending.

### AD-14 — The contract carries S2 fields from the first story

- **Binds:** E01
- **Prevents:** a breaking schema change between S1 and S2.
- **Rule:** `confirmed`, `needsConfirmation`, `SNACK_LIMIT_REACHED` and the `200 needs-confirmation` response exist in the contract from S1. S1 builds the transport and the error path. S2 builds the rules behind them.

### AD-15 — Week navigation ids come from the backend

- **Binds:** E01
- **Prevents:** the app computing "next week" and disagreeing around 2026-W53 (INV-6).
- **Rule:** The app uses `previousWeekId` and `nextWeekId` from the `Week` and never computes week ids. There is no limit on how far the customer can step.

### AD-16 — The catalogue loads once at startup and the backend refuses to start without it

- **Binds:** E01
- **Prevents:** a running backend that rejects every recipe as invalid (INV-3).
- **Rule:** At startup the backend reads every `*.recipe.jsonld` file in the configured folder into memory, keyed by `@id`. It does not read `pending/`. If the folder is missing or holds no valid recipe, the backend stops with a clear message. The files are never written (INV-2).

## Stack

None. This epic adds no dependency beyond the spine's [Stack](../../../arch-spine-meal-planner/arch-spine-meal-planner.md#stack). IDs come from `node:crypto` `randomUUID`, which is built in.

## Spine impact and deferred

Spine impact:
- Add a Contract index section to the spine with these rows:

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| GraphQL schema (app to BFF) | draft | E01 | `bff/schema.graphql` (first version in this document) |
| Backend HTTP JSON (BFF to backend) | draft | E01 | this document, Seam 2 |

- Spine convention "Naming" says enums are lowercase strings. The GraphQL enum uses uppercase values (`DINNER`) by GraphQL custom, and the backend and the database use lowercase (`dinner`). The BFF maps between them. The spine row should say this.
- Epic ticket impact: the epic and initiative tickets say no architecture companion is requested and that the builder chooses storage. Spine AD-6 and this document now settle the storage. The PO should update that note.

Deferred to `bmad-agent-dev` at build time: the file layout inside each `src/` folder, the choice of GraphQL client and navigation library in the app, screen components, the test files for each story, and the exact BFF message wording beyond the examples.

Deferred to `epic-change-your-mind`: the move and remove calls. They must reuse `validateMeal` (Seam 3), keep each meal's id unchanged, and extend this schema without changing it.

## Open questions

- Should the recipe list be limited to 11 recipes at all times, or should the BFF page it? With 11 recipes no paging is needed. Answer: PO, if the catalogue is expected to grow. No story is blocked.
- When a plan holds a recipe that later leaves the catalogue, the meal shows "recipe not available". Is that wording acceptable? Answer: UX (Sally). No story is blocked.
