---
title: "US-11 Propose candidate meals for a day, backend part: result"
ticket: ""
source: "spec-us-11-propose-meals-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "fb4e8a63296f4f09a1907d25558781f02631e807"
---

# US-11 Propose candidate meals for a day, backend part: result

The user app can propose several meals for one day and can choose a proposed meal. The week view gives the state of each meal: `proposed` or `chosen`. The screens are not built, because they wait for the UX design. How to run the backend and the calls: [backend/README.md](../backend/README.md).

**For the screens:**

- To propose a meal, add the field `state` with the value `proposed` to the call that adds a meal. Without this field, the meal is chosen.
- To choose a meal, send `POST` to `/api/weeks/{week}/meals/{mealId}/choose`, without content and without the header `Content-Type: application/json`.
- Always show the state that is in the answer. If the same meal id is sent again with another state, the saved state stays.

## Verification & AC Proof

All tests ran with `npm test` (137 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last change. "Live" means that the three programs ran with `npm start`. After the live check, only a comment and a test changed. The tests are in `bff/test/propose-meal.test.ts`, unless the table names another file.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `backend/planning/src/meal-input.ts`, `bff/src/app.ts` | Propose three recipes for one dinner. Live | Pass |
| REQ-02 | `backend/planning/src/meal-input.ts` | The state `chosen`. `add-meal.test.ts`: no state | Pass |
| REQ-03 | `backend/planning/src/meal-input.ts` | `suggested`, an unknown word and empty values: status 400. Live for `suggested` | Pass |
| REQ-04 | `backend/planning/src/app.ts`, `backend/planning/src/store.ts` | Unknown recipe, wrong date, no slot, and the same recipe twice in one slot in both states | Pass |
| REQ-05 | `backend/planning/src/store.ts` | Several proposals in one slot and in different slots | Pass |
| REQ-06 | `backend/planning/src/store.ts` | Propose, choose, and send the proposal again: the meal stays chosen | Pass |
| REQ-07 | `backend/planning/src/store.ts`, `bff/src/app.ts` | Choose one of three proposals. Live | Pass |
| REQ-08 | `backend/planning/src/store.ts` | Choose twice | Pass |
| REQ-09 | `backend/planning/src/app.ts` | An unknown meal, another week, another planner: status 404 | Pass |
| REQ-10 | `backend/planning/src/app.ts` | Catalogue stopped: choosing works | Pass |
| REQ-11 | `backend/planning/src/app.ts`, `bff/src/app.ts` | Database locked: status 500. Planning service stopped: status 503 | Pass |
| INV-1 | `bff/src/week-view.ts` | The week view shows proposed meals and a chosen meal of one day | Pass |
| INV-2 | `backend/planning/src/app.ts` | See REQ-04 | Pass |
| INV-3 | `backend/planning/src/store.ts` | The full plan is compared after a choice. Live | Pass |
| INV-4 | `backend/planning/src/store.ts` | The plan is the same after a refused or failed change | Pass |
| AC-MP-22 | See REQ-01 and REQ-04 | API only | Screen: NOT VERIFIED |
| AC-MP-23 | See INV-1 and REQ-07 | API only | Screen: NOT VERIFIED |

The states stay after a restart of the backend (live).

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Review

- **Level:** medium, with one independent reviewer. The reviewer found no errors in the code.
- **Unclear rule, corrected in the spec:** what happens when the same meal id is sent again with another state (REQ-06).
- **Missing case, added to a test:** proposals in different slots of one day (REQ-05).
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota was used up earlier on 2026-12-29.
- **For US-22 and US-23:** the call to choose a meal accepts each state. When suggestions of other users exist, decide if the planner can choose a suggested meal directly.

## Test scripts

The test cases TC-MP-22 and TC-MP-23 have a test script, in the workbook and in the ticket.
