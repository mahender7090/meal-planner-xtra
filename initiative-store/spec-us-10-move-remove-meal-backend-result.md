---
title: "US-10 Move or remove a planned meal, backend part: result"
ticket: ""
source: "spec-us-10-move-remove-meal-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "99d538da239731edee38f483970f15dce349d616"
---

# US-10 Move or remove a planned meal, backend part: result

The user app can move a planned meal to another day or slot of the same week, and can remove it. Only that meal changes. The screens are not built, because they wait for the UX design. How to run the backend and the calls: [backend/README.md](../backend/README.md).

**For the screens:**

- To move a meal, send `PATCH` with a `date`, a `slot`, or both.
- To remove a meal, send `DELETE` without content and without the header `Content-Type: application/json`. With that header and no content, the server refuses the request with status 400.

## Verification & AC Proof

All tests ran with `npm test` (119 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last change. "Live" means that the three programs ran with `npm start`. Two tests were added after the live check, and the code did not change after it. The tests are in `bff/test/change-meal.test.ts`.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `backend/planning/src/store.ts`, `bff/src/app.ts` | A new day, a new slot, and both. A move next to another recipe. Live for a new day | Pass |
| REQ-02 | `backend/planning/src/meal-input.ts` | Dates outside the week, wrong forms, no new place: status 400. Live for 11 January | Pass |
| REQ-03 | `backend/planning/src/store.ts` | The same recipe in the same slot: status 409. Live | Pass |
| REQ-04 | `backend/planning/src/app.ts` | An unknown meal, another week, another planner: status 404. Live for an unknown meal | Pass |
| REQ-05 | `backend/planning/src/store.ts` | The same move twice | Pass |
| REQ-06 | `backend/planning/src/store.ts` | Remove one of two risotto meals. Live | Pass |
| REQ-07 | `backend/planning/src/app.ts` | Remove twice, and remove a meal of another planner. Live for twice | Pass |
| REQ-08 | `backend/planning/src/app.ts` | Database locked: status 500 | Pass |
| REQ-09 | `bff/src/app.ts` | Planning service stopped: status 503 | Pass |
| REQ-10 | `backend/planning/src/app.ts` | Catalogue stopped: move and remove work | Pass |
| INV-1 | `backend/planning/src/store.ts` | The tests compare the full plan after each change. Live | Pass |
| INV-2 | `backend/planning/src/store.ts` | The id, the recipe and the state stay the same, also for a proposed meal | Pass |
| INV-3 | `backend/planning/src/meal-input.ts` | See REQ-02 | Pass |
| INV-4 | `backend/planning/src/store.ts` | The plan is the same after each refused or failed change | Pass |
| AC-MP-19 | See REQ-01 | API only | Screen: NOT VERIFIED |
| AC-MP-20 | See REQ-06 | API only | Screen: NOT VERIFIED |
| AC-MP-21 | See INV-1 | API only | Screen: NOT VERIFIED |

The changes stay after a restart of the backend (live, analyst example 12.4).

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Review

- **Level:** medium, with one independent reviewer. The reviewer found no errors in the code.
- **Two missing tests, added:** a move to a place where the same day or slot already has a meal, and a move of a proposed meal. Each test fails when the related code is made wrong on purpose.
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota was used up earlier on 2026-12-29.
- **Choice:** a remove in a week that does not exist, for example 2027-W53, gives status 400, the same as the other calls.

## Test scripts

The test cases TC-MP-19 to TC-MP-21 have a test script, in the workbook and in the ticket.
