---
title: "Customers plan and keep meals on a week"
ticket: 1
status: blocked
blocked_reason: "Backend and BFF are built and verified. The mobile-app tier is not built: no JDK, Android Studio or emulator on this laptop (iOS needs a Mac)."
interactive: true
review: medium
baseline_revision: "8f03b4f441c94a78afdd8433deff4db3e72491c4"
---

# Result: story 1.1, backend and BFF slice

## Scope built

- `backend/`: .NET 10 minimal API, SQLite, catalogue reader. Implements `contract.yaml` and AD-2 to AD-8, AD-11 to AD-14.
- `bff/`: Node 22 GraphQL BFF (graphql-yoga). Implements the schema in the arch-epic document, AD-7, AD-16.
- `mobile-app/`: **not built.** Covers the screens, AD-15 (app shows only server results) and AD-17 (platform addresses). Needs an Android toolchain.

## Verification & AC Proof

Commands (all run fresh after the last edit): `dotnet test` in `backend/` (40 passed, 0 failed), `npm test` in `bff/` (19 passed, 0 failed), `npm run typecheck` in `bff/` (clean), `npm run e2e` in `bff/` (passed).

| ID | Implementation | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E01-REQ-01 Open on this week | Week bounds: `IsoWeeks.cs`, `GET /weeks/{week}`. Device clock choice: app | `ReadTests` week 2027-W01 and 2026-W53 | Backend side verified (Mon 4 to Sun 10 Jan; Mon 28 Dec to Sun 3 Jan). App reads today from the device: NOT VERIFIED (app not built) |
| E01-REQ-01 Meals under their days | `Planning.cs` `GetWeek` | `PlanMealTests.Saves_a_meal_on_its_date...` | Meal listed on its date only |
| E01-REQ-02 Step between weeks | `GET /weeks/{week}` | `ReadTests` W53 and W01 | Both weeks answer. Prev/next buttons: NOT VERIFIED (app) |
| E01-REQ-03 Empty days | `GetWeek` | `ReadTests.A_week_has_seven_empty_days...` | Seven days, all empty |
| E01-REQ-04 Browse recipes | `Catalogue.cs`, `GET /recipes` | `ReadTests.Lists_the_eleven_catalogue_recipes` | 11 Dutch names, buche absent. Screen: NOT VERIFIED (app) |
| E01-REQ-05 Schedule a meal | `PlanningService.Plan`, `SqlitePlannedMealStore.Insert` | `PlanMealTests` saves, `Stores_only_identity...`; e2e | GUID id, date, recipe `@id`, no ingredients stored |
| E01-REQ-05 Show it where it belongs | `GetWeek` | same | Shown on its date, no other day changes |
| E01-REQ-06 Several meals per day | AD-13 ordering in store query | `Keeps_the_existing_meal_and_lists_both...` | Both listed, same order on 3 reloads |
| E01-REQ-07 Same recipe, other dates | unique key per date | `Same_recipe_on_other_dates...` | Two rows, two ids |
| E01-REQ-08 No duplicate on a day | AD-12 unique key | `A_repeated_save...`, `Simultaneous_saves_store_one_row`; e2e | `alreadyPlanned` with first id; 8 parallel saves give 1 row |
| E01-REQ-08 Say so | outcome `alreadyPlanned` through BFF `ALREADY_PLANNED` | BFF outcome mapping test | Outcome reaches the app. Message text: NOT VERIFIED (app) |
| E01-REQ-09 Date inside the week | AD-11 date check | `A_date_outside_the_week...`, `The_first_and_last_day...` | 3 Jan, 11 Jan refused; 4 Jan, 10 Jan, 3 Jan in W53 saved |
| E01-REQ-10 Recipe in the catalogue | AD-11 catalogue check | `An_unknown_recipe_is_refused`, `An_empty_recipe_id...` | `recipeNotInCatalogue`, nothing saved |
| E01-REQ-11 Honest saving | catch in `Plan`, BFF timeout | `When_storage_fails...`, `A_failed_save_leaves_earlier_meals_unchanged` (real locked file), BFF unreachable/timeout tests | `saveFailed`, no meal returned, earlier meals intact. Screen message: NOT VERIFIED (app) |
| E01-REQ-11 Keep the last plan | transaction, commit before success | same locked-file test | Earlier meal unchanged |
| E01-REQ-12 Meals survive a restart | SQLite file, `synchronous=FULL` | `Saved_meals_survive_a_full_restart`; `npm run e2e` (stops and restarts backend and BFF) | Same three meals on the same days. App restart: NOT VERIFIED (app) |
| INV-1 week bounds | `IsoWeeks.cs` | `ReadTests`, malformed-week theory | W53 2026 vs 2027-W53 (invalid) handled |
| INV-2 catalogue only | AD-11 | unknown recipe tests | Verified |
| INV-3 empty days | `GetWeek` | empty-week test | Verified |
| INV-4 own identity | server GUID | `Same_recipe_on_other_dates...` | Verified |
| INV-5 honest saving | AD-3 | fault tests | Verified at backend and BFF |
| INV-8 no duplicate on a day | AD-12 | duplicate tests | Verified |
| OKR-1, OKR-2, OKR-3 | screen design | none | NOT VERIFIED (measured by observing people, needs the app) |

## Review

Level: medium, two independent reviewers (backend plus cross-tier contract; BFF). Verdict: no defect broke an acceptance case. Fixed: empty `recipeId` now gives `recipeNotInCatalogue` (was 400); a recipe file with a text `position` or a locked file no longer takes down the catalogue; catalogue file order is deterministic; the backend request log shows 500 for a thrown request; BFF logs and returns `x-request-id`; BFF refuses invalid port or timeout at startup; BFF masks unexpected internal errors; BFF treats `saved` without a meal as `SAVE_FAILED`; the e2e script no longer hangs when a process already exited. Rejected: a missing catalogue folder breaks the week view (500). Marking every meal "recipe not found" would misreport a broken setup as a deleted recipe, and the design only covers a removed file.

## Rulings

- Ruling: BFF client is hand-written against `contract.yaml`, not generated from it (AD-10 says "build"). Cost if wrong: a contract change needs a manual edit, and the BFF tests would show it.
- Ruling: BFF tests use Node's built-in test runner, not Jest. The design marked Jest as an unverified assumption. Cost if wrong: swap the runner later; the tests are plain asserts.
- Ruling: packages restored from the public nuget.org feed only, because the company feed returns 401 on this laptop. No repo config was changed. See `backend/README.md`.
- Ruling: ports are 5000 (backend), 4000 (BFF), both configurable.

## Not done

- `mobile-app/` (React Native): see the blocked reason.
- Ticket text "at the same address" is for a browser; the design says the PO owns that wording.
