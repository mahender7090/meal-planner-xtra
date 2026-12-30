---
title: "US-03 Browse recipes and add a meal, backend part (with US-04): result"
ticket: ""
source: "spec-us-03-add-meal-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "85e3026f24c41fd3c5e9209193d6b47c4c7476a6"
---

# US-03 Browse recipes and add a meal, backend part (with US-04): result

The user app can list the 11 recipes and add a recipe to a day. Invalid input is refused with a clear message, and nothing is saved. The screens are not built, because they wait for the UX design. How to run the backend and the calls: [backend/README.md](../backend/README.md).

## Verification & AC Proof

All tests ran with `npm test` (78 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last edit. "Live" means that the three programs ran with `npm start`. The tests are in `bff/test/add-meal.test.ts`, unless the table names another file.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `bff/src/app.ts:101` | 11 recipes with name and category, no Christmas buche. Live | Pass |
| REQ-02 | `bff/src/app.ts:77` | Catalogue stopped: status 503 | Pass |
| REQ-03 | `backend/planning/src/app.ts:63` | An added meal is chosen and is returned. Live | Pass |
| REQ-04 | `backend/planning/src/store.ts:136` | The week view shows the meal on its date. Live, also after a restart | Pass |
| REQ-05 | `backend/planning/src/store.ts:101` | The same save twice, and three times at the same moment. Live | Pass |
| REQ-06 | `backend/planning/src/store.ts:136` | The same recipe twice on one day gives two meals | Pass |
| REQ-07 | `backend/planning/src/store.ts:101` | The same id with another date or recipe: status 409. Live | Pass |
| REQ-08 | `bff/src/app.ts:107` | A planner and a state from the client have no effect | Pass |
| REQ-09 | `backend/planning/src/app.ts:63` | See REQ-10 and REQ-13 | Pass |
| REQ-10 | `backend/planning/src/app.ts:63` | An unknown recipe and the pending buche: status 400. Live | Pass |
| REQ-11 | `backend/planning/src/meal-input.ts:28` | 3 and 11 January refused, 4 and 10 January accepted. Live | Pass |
| REQ-12 | `backend/planning/src/meal-input.ts:28` | Wrong forms of the week, the date and the meal id, and missing fields | Pass |
| REQ-13 | `backend/planning/src/app.ts:30` | Catalogue stopped: status 503, nothing saved | Pass |
| REQ-14 | `backend/planning/src/app.ts:63` | Database locked: status 500, the plan stays the same, a new try succeeds | Pass |
| REQ-15 | `bff/src/app.ts:107` | Planning service stopped: status 503, "Try again" | Pass |
| INV-1 | See REQ-09 to REQ-11 | See REQ-10 and REQ-11 | Pass |
| INV-2 | `backend/planning/src/store.ts:136` | See REQ-14 | Pass |
| INV-3 | `backend/planning/src/store.ts:136` | See REQ-14, and `planning.test.ts`: a save that fails halfway | Pass |
| INV-4 | `backend/planning/src/store.ts` | `planning.test.ts`: the stored row has only the recipe `@id` | Pass |
| AC-MP-06 | See REQ-01 | API only | Screen: NOT VERIFIED |
| AC-MP-07 | See REQ-03 and REQ-04 | API only | Screen: NOT VERIFIED |
| AC-MP-08 | See REQ-10 | API only | Screen: NOT VERIFIED |
| AC-MP-09 | See REQ-11 | API only | Screen: NOT VERIFIED |

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Rulings

- **A repeated save succeeds when the catalogue is down.** The meal is already in the plan, so the message "not saved" would be false. If this is wrong, one check must be removed.
- **The meal id must be in lower case.** Otherwise the same UUID in capitals would count as another meal. The browser function `crypto.randomUUID()` already gives lower case.

## Review

- **Level:** medium, with one independent reviewer. No coverage gaps.
- **Findings, fixed (each has a test that failed before the fix):**
  1. When the database could not be read during a save, the user saw a technical text. The user now gets a plain message.
  2. When the user pressed Save twice and the catalogue failed for one of the two requests, the message "not saved" could be false. The service now looks again before it answers.
- **Small gap that remains:** the second request can still fail just before the first one saves the meal. A new try with the same id is safe.
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota is used up.
