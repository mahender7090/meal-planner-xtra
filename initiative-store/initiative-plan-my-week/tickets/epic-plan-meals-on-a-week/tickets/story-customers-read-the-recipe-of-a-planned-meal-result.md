---
title: "Customers read the recipe of a planned meal"
ticket: 2
status: in-progress
baseline_revision: "16cc64d934fd52c156082a5b230133018e9e0fed"
---

# Result: story 2, read the recipe of a planned meal

Built and checked, **code review not run**, so the ticket stays `in-progress`. It builds on story 1, whose own review is also still open.

## What was built

| Tier | Change |
| --- | --- |
| `backend/` | No new code. `GET /recipes/{id}` and the 404 for an unknown `@id` came with story 1. Two more tests added. |
| `bff/` | No new code. The `recipe(id)` query already returns `null` for an unknown id. |
| `mobile-app/` | Tapping a meal card opens a recipe screen (React Navigation stack). It asks the server for the recipe each time and shows name, category and yield as pills, every ingredient, the steps in order, and the source as plain text. Three other states: loading, recipe not found (warning and a button back to the week), could not load (error and Try again). Meal cards are now buttons. |

## Verified (fresh runs after the last edit)

| Check | Result |
| --- | --- |
| `dotnet test` in `backend/` | 29 passed, 0 failed. New: an edited ingredient in the catalogue shows on the next request; yield `25 stuks` and category `Dessert` come back as written; a recipe without `isBasedOn` returns `source: null`. |
| `npm test` in `mobile-app/` | 36 passed. New (9): details from the catalogue by `@id`, `25 stuks` shown as written, source is text with no press handler, no source line when none, each open re-reads the catalogue (edited text shows), opening writes nothing to the plan, recipe not found keeps the meal on its day, retry after a load error, the right recipe when a day holds two meals. |
| `tsc --noEmit`, `eslint` | no errors (11 inline-style warnings) |
| Live: running BFF and backend | `recipe` query for Pompoenrisotto returned Hoofdgerecht, 4 personen, 13 ingredients, steps 1 to 3 and the source URL; Rudolfjes returned Dessert, 25 stuks; an unknown `@id` returned `null`. |
| iOS simulator | The app was relaunched with the new bundle and the week screen loaded without a crash. |

## NOT VERIFIED

- Tapping a meal and reading the recipe **on the simulator or a device**. The tests drive the screens and the live query was run by hand, but nobody has tapped the real screen.
- "No network request is made" for the source: the app has no code that follows the link and the source text has no handler; no network panel was checked on a device.
- Android, VoiceOver, large text.
- Code review.

## Rulings

- Ruling: the recipe screen uses the native header with the meal's date as its title (for example "Tuesday 5 January"), as in the UX package. Cost if wrong: none for behaviour.
- Ruling: a meal whose recipe is gone still shows on the week as "Recipe not found" and opens to the not-found message. The story only requires the message when opened. Cost if wrong: small.
- Ruling: no "⋯" actions menu yet. Move and Remove belong to the next epic, so the screen has no menu button.
- Ruling: the source is shown as `Source: <url>` and is selectable text, so a customer can copy it. It is not tappable, as the brief requires.

## Known issues and risks

- Same as story 1 (SQLite package advisory, dev-only npm audit findings).
- The recipe is fetched when the screen opens, so a slow server shows "Loading the recipe…" first. There is no cache by design (INV-7).
