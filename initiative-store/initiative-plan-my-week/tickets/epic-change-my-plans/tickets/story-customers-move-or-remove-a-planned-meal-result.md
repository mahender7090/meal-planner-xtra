---
title: "Customers move or remove a planned meal"
ticket: 1
status: in-progress
baseline_revision: "16cc64d934fd52c156082a5b230133018e9e0fed"
---

## What was built

- **backend/**: `PATCH /planned-meals/{id}` (body `{date}`) and `DELETE /planned-meals/{id}`. A move changes only the date and keeps id and recipe. The unique key (customer, date, recipe) decides duplicates (AD-12). Outcomes: moved, removed, alreadyPlanned (200, returns the entry that blocks it), notFound (404, also for an id that is not a GUID), saveFailed (500), malformed date or missing body (400).
- **bff/**: `moveMeal(input:{id,date})` returns `MOVED | ALREADY_PLANNED | NOT_FOUND | SAVE_FAILED`; `removeMeal(id)` returns `REMOVED | NOT_FOUND | SAVE_FAILED`. Silence, garbage or timeout from the backend becomes `SAVE_FAILED`.
- **mobile-app/**: a "⋯" button on the recipe screen opens Move to another day / Remove from plan. The move sheet has a previous/next-week switcher and day chips (the meal's own day is disabled). Remove asks first ("Keep it" / "Remove"). After a move the week of the new day is shown.

## API shapes added (rulings)

There is no arch-epic design for E02 yet (the spine defers move and remove). The shapes above were designed here and need the Architect's confirmation.

- The actions button is in the screen body, not the native header, so it is also there when the recipe is missing or fails to load (the customer can still remove a meal whose recipe is gone).
- A move or remove that finds the meal already gone is treated as done, with the message "That meal was already removed.", and the week is refetched.
- The messages are proposals for the Product Owner: "Couldn't save the change. Your plan is as it was.", "*Recipe* is already planned for *day*.", "Moved to *day*.", "Removed from your plan."

## Verified

- Backend `dotnet test`: 49 passed (16 new for this story: move within the week, to next week, to the week before incl. 2026-W53, same-day move, both meals shown on a busy day, duplicate refused and meal stays, remove leaves other meals and the recipe file untouched, double remove and unknown id are 404, malformed date is 400, failed move or remove leaves the plan as saved, survives a restart).
- BFF `jest`: 26 passed. App `jest`: 53 passed. `tsc --noEmit` is clean in `bff/` and `mobile-app/`; `eslint` has 0 errors (12 inline-style warnings).
- Live through a fresh backend and BFF (own database): Tue 5 to Fri 8, Thu 7 to Mon 11, Fri 8 to Sun 3, move onto the same recipe refused, unknown id not found, remove, remove again. The three weeks showed exactly the expected meals.

## NOT VERIFIED

- A real tap through the move and remove sheets on the simulator or a device (only the test renderer).
- Android build, VoiceOver, large text.
- Restart persistence of a move through the running servers (covered only by the backend test).
- Code review has not been run for this story.

## Known risks

- The `SQLitePCLRaw.lib.e_sqlite3` 2.1.11 advisory (NU1903) is still open.
- The UX package has no sheet for move and remove as a separate design; the sheets follow the planning sheet pattern. Pending confirmation by Sally and the Product Owner.

## Code Review (medium, 4 reviewers: backend, BFF, app, seams)

Fixed after review:
- Backend: week strings with non-ASCII digits or a trailing newline gave a 500, now 400. One odd or duplicate-`@id` catalogue file took every endpoint down, now skipped with a warning. The "already planned" read after a refused insert could crash if the blocking entry was deleted in between, now saves again. `PATCH` with a bad id and no body is 404, not a framework 400.
- BFF: a 400 is detected by error type, not by matching text. Outcome lookups use a Map (inherited keys such as "constructor" become SAVE_FAILED). A 200 that is not JSON on a query gives a clear backend error. Settings that are not positive whole numbers stop the BFF at startup. One shared write path replaces two copies.
- App: the request timeout now covers a stalled body and keeps urql's own abort. A throwing api no longer locks saving. A move that finds the meal gone says so. The list scrolls to the selected day after a save or move and on first load of a week (it waits for the day's layout). Another week's meals are never drawn for a frame under new days. A short list no longer reselects Sunday on a bounce. `today` is fixed at start.

Left open (not fixed here):
- contract.yaml and the epic design do not define move and remove (PATCH, DELETE, `moveMeal`, `removeMeal`). That is the Architect's document; the shapes above need adding there.
- `maskedErrors: false` in the BFF shows raw error text; acceptable for local only (AD-8), to revisit before any wider use.
- No test proves the scrolling on a device (the test renderer has no scroll view). NOT VERIFIED.
- The Android `Intl` time-zone behaviour of `todayInBrussels` is untested.
