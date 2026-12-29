---
title: "Epic technical design: Customers plan meals on a week and find them again"
template: arch-epic
label: "Epic Technical Design"
version: 1.1.0
category: delivery
description: "Epic tech design against live code: story contracts, schemas, migrations and state flows."
not_for: "Multi-epic system spine (`arch-spine`); enterprise platform topology (`arch-enterprise`); a single story that fits existing patterns (`bmad-agent-dev`)."
agents: [bmad-agent-architect]
facilitation_order: [context-and-inherited-spine, codebase-grounding, story-seam-contracts, data-schema-and-migrations, component-and-state-flows, ai-and-probabilistic-boundaries, invariants-and-decisions, stack, spine-impact-and-deferred, open-questions]
guidance: C:/Users/rvn6tja/meal-planner-xtra/.claude/skills/bmod-method/doc-templates/guidance-method.md
rubric: C:/Users/rvn6tja/meal-planner-xtra/.claude/skills/bmod-method/doc-templates/rubric-architecture.md
status: final
sources:
  - ../epic-plan-meals-on-a-week.md
  - ../tickets/story-customers-plan-and-keep-meals-on-a-week.md
  - ../tickets/story-customers-read-the-recipe-of-a-planned-meal.md
  - ../../../arch-spine-plan-my-week/arch-spine-plan-my-week.md
  - ../../../open-questions-by-role.md
  - ../../../../exercise/03-information-model.md
  - ../../../../exercise/data/recipes/
companions: [contract.yaml]
created: "2026-12-29"
updated: "2026-12-29"
view: offer
mode: freeform
---

# Epic technical design: Customers plan meals on a week and find them again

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

Design for [E01](../epic-plan-meals-on-a-week.md), under the [architecture spine](../../../arch-spine-plan-my-week/arch-spine-plan-my-week.md) and the [initiative](../../../initiative-plan-my-week.md). Stories: [S1 plan and keep meals](../tickets/story-customers-plan-and-keep-meals-on-a-week.md) (E01-REQ-01 to 12) and [S2 read the recipe](../tickets/story-customers-read-the-recipe-of-a-planned-meal.md) (E01-REQ-13 to 15). This document answers **ARCH-1** (UI and storage approach) and **ARCH-2** (identity and the double Save) from [open-questions-by-role.md](../../../open-questions-by-role.md).

Targets: OKR-1 (3 meals in 3 minutes, Good at 8 of 10), OKR-2 (name a day's meal in 30 seconds, Good at 9 of 10), OKR-3 (4 of 10 plan the next week). Invariants: INV-1 to INV-5, INV-7, INV-8.

Binding spine decisions, read-only:

| Spine decision | ID |
| --- | --- |
| Three tiers with fixed seams | AD-1 |
| Backend enforces every invariant | AD-2 |
| SQLite is the only store, commit before success | AD-3 |
| Identity and the duplicate rule | AD-4 |
| Recipe by reference | AD-5 (amended here, see Spine impact) |
| Calendar dates and ISO weeks | AD-6 |
| Typed outcomes, not errors | AD-7 |
| One simulated customer, no auth | AD-8 |
| Local runtime, one folder per tier | AD-9 |
| Backend owns the contract | AD-10 |

## Codebase grounding

No code exists yet: `mobile-app/`, `bff/` and `backend/` are all new. The design therefore grounds in the supplied fixture, the only live data.

- 11 recipe files in `initiative-store/exercise/data/recipes/` (read-only), each a Schema.org Recipe with a unique `@id` (checked on 2026-12-29).
- Every file has `name`, `recipeCategory` (Hapje, Voorgerecht, Hoofdgerecht or Dessert), `recipeYield` (for example `4 personen`, `25 stuks`), a `recipeIngredient` string list, `recipeInstructions` as `HowToStep` objects with `position` and `text`, and an `isBasedOn` URL.
- No file has an image field. `data/pending/` holds one title-only record that is not part of the catalogue.
- Test patterns do not exist yet; this epic sets them (see Stack).

## Story seam contracts

Three contracts connect the stories and tiers. The backend HTTP contract is machine-readable in [contract.yaml](contract.yaml). The GraphQL schema is below. The catalogue is the supplied fixture.

### Backend HTTP (summary of `contract.yaml`)

| Operation | Request | Result | Stories |
| --- | --- | --- | --- |
| `GET /recipes` | none | `[{id, name, category}]` | S1 |
| `GET /recipes/{recipeId}` | URL-encoded `@id` | `{id, name, category, yield, ingredients, steps, source}`, or 404 | S2 |
| `GET /weeks/{week}` | ISO week `YYYY-Www` | seven days with planned meals, 400 on an invalid week | S1 |
| `POST /planned-meals` | `{week, date, recipeId}` | `{outcome, plannedMeal?}` | S1 |

Outcome to HTTP status: `saved` 201, `alreadyPlanned` 200, `dateOutsideWeek` and `recipeNotInCatalogue` 422, `saveFailed` 500. A malformed week or date returns 400 and saves nothing.

### BFF GraphQL schema

```graphql
type Query {
  week(week: String!): Week!
  recipes: [RecipeSummary!]!
  recipe(id: ID!): Recipe            # null when the recipe is not in the catalogue
}
type Mutation {
  planMeal(input: PlanMealInput!): PlanMealResult!
}
input PlanMealInput { week: String!, date: String!, recipeId: ID! }
enum PlanMealOutcome { SAVED ALREADY_PLANNED DATE_OUTSIDE_WEEK RECIPE_NOT_IN_CATALOGUE SAVE_FAILED }
type PlanMealResult { outcome: PlanMealOutcome!, plannedMeal: PlannedMeal }
type Week { week: String!, startDate: String!, endDate: String!, days: [Day!]! }
type Day { date: String!, meals: [PlannedMeal!]! }
type PlannedMeal { id: ID!, date: String!, recipeId: ID!, recipeFound: Boolean!, recipeName: String }
type RecipeSummary { id: ID!, name: String!, category: String }
type Recipe { id: ID!, name: String!, category: String!, yield: String!, ingredients: [String!]!, steps: [Step!]!, source: String }
type Step { position: Int!, text: String! }
```

The BFF maps names one to one and adds no rule (AD-2). Dates are `YYYY-MM-DD` strings, weeks are `YYYY-Www` strings (AD-6). Move and remove are not part of this schema (E02).

### Worked examples (real catalogue data)

| Case | Input | Expected |
| --- | --- | --- |
| Start of week | `2027-W01`, `2027-01-04`, risotto | `saved`, listed Mon 4 Jan |
| End of week | `2027-W01`, `2027-01-10`, risotto | `saved`, listed Sun 10 Jan |
| Day before the week | `2027-W01`, `2027-01-03` | `dateOutsideWeek` (3 Jan 2027 is in 2026-W53) |
| Day after the week | `2027-W01`, `2027-01-11` | `dateOutsideWeek` |
| New Year week | `2026-W53`, `2027-01-03` | `saved` (Sun 3 Jan 2027 belongs to 2026-W53) |
| Invalid week | `2027-W53` | 400 (2027 has 52 ISO weeks); nothing saved |
| Same recipe, other dates | risotto on Tue 5 and Thu 7 Jan | two rows, two ids |
| Same recipe, same date, twice | risotto on Tue 5 Jan, then again | first `saved`, second `alreadyPlanned` with the first row; one row stored |
| Unknown recipe | `urn:xtra:mealplanner:fixture:does-not-exist` | `recipeNotInCatalogue`; nothing saved |
| Meals on one day | risotto then camembertkroketjes on Tue 5 Jan | both listed, in planning order |

## Data schema and migrations

One table in one SQLite file. A meal plan is not stored (spine AD-4); customers, recipes and weeks have no tables.

```mermaid
erDiagram
  PLANNED_MEAL {
    text id PK "GUID, server-generated"
    text customer_id "configured constant"
    text date "YYYY-MM-DD"
    text recipe_id "catalogue @id"
    text created_at "UTC, ISO 8601, orders meals within a day"
  }
```

```sql
CREATE TABLE planned_meal (
  id          TEXT NOT NULL PRIMARY KEY,
  customer_id TEXT NOT NULL,
  date        TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  recipe_id   TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  UNIQUE (customer_id, date, recipe_id)
);
CREATE INDEX ix_planned_meal_customer_date ON planned_meal (customer_id, date);
```

- **Week query:** select rows for the customer with `date` between the week's Monday and Sunday, ordered by `date`, `created_at`, `id`. A day without rows is an empty day (INV-3).
- **Migration:** a single numbered script applied at backend startup. The database version lives in `PRAGMA user_version`. Version 0 means an empty file, so the backend applies script 1. The backend refuses to start on a version it does not know. E01 creates the schema; E02 adds no column (move changes `date` in place and keeps `id`, `recipe_id`).
- **Rollback safety:** nothing existed before, so rollback means deleting the database file. The recipe files are never written.
- **Durability:** `synchronous = FULL`. The database file path comes from configuration and lives outside `initiative-store/`.

## Component and state flows

### Save a meal

```mermaid
sequenceDiagram
  participant A as App
  participant B as BFF
  participant K as Backend
  participant D as SQLite
  A->>B: planMeal(week, date, recipeId)
  B->>K: POST /planned-meals
  K->>K: week form and date in week? (INV-1)
  K->>K: recipe in catalogue? (INV-2)
  K->>D: INSERT planned meal (new id)
  alt inserted and committed
    K-->>B: 201 saved + plannedMeal
  else unique key violated
    K->>D: SELECT existing row
    K-->>B: 200 alreadyPlanned + existing plannedMeal
  else storage error
    K-->>B: 500 saveFailed
  end
  B-->>A: PlanMealResult
  A->>B: week(week) refetch
  B->>K: GET /weeks/{week}
  K-->>A: server truth
```

### Failure and edge paths

| Situation | Backend result | App behaviour |
| --- | --- | --- |
| Double tap on Save, or a retry | second call returns `alreadyPlanned` with the first row | already-planned message; one meal shown (INV-8) |
| Date outside the open week | `dateOutsideWeek`, nothing written | message; plan unchanged (INV-1) |
| Unknown recipe `@id` | `recipeNotInCatalogue`, nothing written | message; plan unchanged (INV-2) |
| Storage unavailable | `saveFailed`, nothing written | save-failed message; meal not shown (INV-5) |
| Backend unreachable or slow (no outcome within the BFF timeout) | BFF returns `SAVE_FAILED` | save-failed message; the app refetches the week (the save may still have committed) |
| BFF unreachable or slow (no result within the app timeout) | none | save-failed message; the app refetches when it can |
| Recipe file removed after planning | week lists the meal with `recipeFound = false`, `recipeName = null`; `recipe(id)` returns null | the app shows the meal and tells the customer the recipe cannot be found (E01-REQ-15); the meal stays |

**Restart.** The app keeps nothing durable. A full restart means: force-stop the app, stop the BFF and the backend, start them again, open the app. The app opens on the week of today (E01-REQ-01) and the customer steps to the saved week; the data comes back from the SQLite file (E01-REQ-12). The ticket wording "at the same address" applies to a browser; for the app it means the same installed app and the same database file.

## Invariants and decisions

Local IDs continue above AD-10, the highest in the spine.

### AD-11 — One validation order, one outcome per input
- **Binds:** E01 (S1)
- **Prevents:** two outcomes for the same input when several rules fail at once.
- **Rule:** The backend shall check a save request in this order: well-formed week and date (else 400), date inside the week (else `dateOutsideWeek`), recipe in the catalogue (else `recipeNotInCatalogue`), then insert. The first failing check shall decide the outcome.
- **Why:** ARCH-2 asks that the same input always gives one outcome.

### AD-12 — Duplicates are decided by the database key, not by a read-then-write check
- **Binds:** E01 (S1), E02
- **Prevents:** two simultaneous Save requests both inserting the same recipe and date.
- **Rule:** The backend shall insert the row and shall treat a unique-key violation as `alreadyPlanned`. The backend shall then return the existing row. The backend shall not check for a duplicate with a separate read before the insert.
- **Why:** INV-8 holds under a double tap or a client retry.

### AD-13 — Meals in a day are ordered by planning time
- **Binds:** E01 (S1)
- **Prevents:** a different order after each reload (OKR-2 asks people to name a day's meal).
- **Rule:** The backend shall return the meals of a day ordered by `created_at`, then `id`.
- **Why:** E01-REQ-06 shows several meals on a day. A stable order means a reload looks the same.

### AD-14 — The backend reads the catalogue files on each request
- **Binds:** E01 (S1, S2)
- **Prevents:** a stale catalogue held in memory; a plan that holds recipe fields.
- **Rule:** The backend shall read and parse the catalogue folder on each catalogue request and shall build the recipe name, category, yield, ingredients, steps and source from the file. The backend shall skip any file outside `recipes/` and shall not write to the folder.
- **Why:** INV-7 and the S2 check that an edited catalogue line appears on the next open. Eleven small files on a local disk cost no measurable time against the OKR limits.

### AD-15 — The app shows only what the server returned
- **Binds:** E01 (S1)
- **Prevents:** an optimistic meal on screen that the server did not keep (INV-5).
- **Rule:** The app shall add a meal to the week only from the `SAVED` or `ALREADY_PLANNED` result. IF the app receives `SAVE_FAILED`, a timeout or any other fault, THEN the app shall refetch the week from the BFF and shall display that response. The app shall not hold a local copy of the plan between launches.
- **Why:** INV-5, E01-REQ-11 and E01-REQ-12.

### AD-16 — Timeouts turn silence into `saveFailed`
- **Binds:** E01 (S1)
- **Prevents:** a Save that waits forever and leaves the customer guessing.
- **Rule:** The BFF shall wait at most 5 seconds for the backend and shall then return `SAVE_FAILED`. The app shall wait at most 10 seconds for the BFF and shall then show the save-failed message. Both limits shall be configuration values. [ASSUMPTION: 5 and 10 seconds are starting values, adjustable at build.]
- **Why:** INV-5 and the 3-minute OKR-1 task.

### AD-17 — Addresses are configuration; each platform reaches the host its own way
- **Binds:** E01
- **Prevents:** a hard-coded address that breaks on the second developer machine or device.
- **Rule:** The app shall read the BFF base URL from configuration. The BFF shall read the backend base URL from configuration. The Android emulator default shall use the host alias `10.0.2.2`; the iOS simulator default shall use `localhost` (both from memory). For a physical device the developer shall forward the port (`adb reverse` on Android) or use the laptop's address. Debug builds on both platforms shall allow plain HTTP to local addresses (a cleartext exception on Android, an App Transport Security local-network exception on iOS); release builds are out of scope. The app shall contain no platform-specific business logic.
- **Why:** The first run on a device fails on exactly this point.

All seven decisions pass the numeric bounds. A save is three local hops and one SQLite write; nothing waits longer than the timeouts in AD-16, and a normal save finishes well below one second [ASSUMPTION: local machine, no throttling]. OKR-1's three meals in three minutes is bounded by screen design, not by these calls.

## Stack

Versions read from the npm registry on 2026-12-29 unless noted.

| Name | Version |
| --- | --- |
| React Native | 0.89.1 (React Native CLI project, no Expo) |
| React Native Community CLI | 21.1.2 |
| urql (GraphQL client for the app) | 5.0.5 [ASSUMPTION: chosen over Apollo Client 4.3.12 because the plan must always come from the server (AD-15) and a normalised client cache adds nothing] |
| graphql-yoga (BFF) | 6.2.1 |
| graphql | 17.2.0 |
| .NET and ASP.NET Core | .NET 10 LTS |
| Microsoft.Data.Sqlite | pin at scaffold (not verified) |
| Test tools | xUnit for the backend; Jest for the BFF and the app (React Native ships Jest) [ASSUMPTION, not verified; pin at scaffold] |
| Navigation | React Navigation, pin at scaffold (not verified) |

## Spine impact and deferred

**Spine amendment (flagged, not silent):** spine AD-5 says the backend loads the catalogue "at startup". AD-14 of this design reads it per request, because story 2 checks that an edited catalogue shows on the next open. The spine's AD-5 rule text should read "reads the catalogue folder on each request". This does not change any other decision.

**Contract index rows to update** (status Planned becomes Drafted):

| Contract | Path |
| --- | --- |
| Backend HTTP API | [contract.yaml](contract.yaml) |
| BFF GraphQL schema | this document, section Story seam contracts |

**Ticket wording to review:** E01-REQ-12 and story 1 say "at the same address", which fits a browser. For the app it means the same installed app and the same database file (see Restart). The Product Owner owns the ticket text.

**Answers to record in the epic ticket (Notes):** ARCH-1 is settled by AD-3 (SQLite on the backend, nothing durable on the device) with React Native CLI, a Node GraphQL BFF and a .NET backend. ARCH-2 is settled by AD-4, AD-11 and AD-12.

**Deferred to `bmad-agent-dev` at build time:** file and task lists per story, project scaffolding commands, ports and start scripts, screen layout and styling, log line format, test case lists.

**Deferred to UX (Sally):** wording and placement of the already-planned, save-failed and out-of-week messages (UX-1).

## Open questions

- Message wording and placement (UX-1). Owner: Sally. Until then the builder uses plain English text naming the day and the recipe, as the story says.
