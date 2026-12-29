---
title: "US-05 Meal slots and several meals on one day, backend part: result"
ticket: ""
source: "spec-us-05-meal-slots-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "c369691e34673ea0fa5d4fa8fac257f7c7973828"
---

# US-05 Meal slots and several meals on one day, backend part: result

Every planned meal now has a slot: breakfast, lunch or dinner. The same recipe twice in one slot of one day is refused with a message. The week view groups the meals of each day by slot. The screens are not built, because they wait for the UX design. How to run the backend and the calls: [backend/README.md](../backend/README.md).

**For the screens:** in the answer of `GET /api/weeks/{week}`, each day now has `slots` instead of `meals`. `PUT /api/weeks/{week}/meals/{mealId}` now also needs a `slot`.

## Verification & AC Proof

All tests ran with `npm test` (88 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last change of the code. "Live" means that the three programs ran with `npm start`. The tests are in `bff/test/add-meal.test.ts`, unless the table names another file.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `backend/planning/src/store.ts:170` | An added meal is returned with its slot. Live | Pass |
| REQ-02 | `backend/planning/src/meal-input.ts:43` | No slot, `brunch`, `Dinner` and a list: status 400, plan unchanged. Live for a missing slot | Pass |
| REQ-03 | `backend/planning/src/store.ts:208` | The same recipe twice in one slot: status 409, one meal stays. Live | Pass |
| REQ-04 | `backend/planning/src/store.ts:196` | Two slots of one day, and Tuesday and Thursday. Live for two slots | Pass |
| REQ-05 | `backend/planning/src/store.ts:196` | A starter, a main and a dessert at one dinner | Pass |
| REQ-06 | `backend/planning/src/store.ts:133` | The same call twice, and the same id with another slot. Live for the same call twice | Pass |
| REQ-07 | `bff/src/week-view.ts:17` | `bff/test/week-view.test.ts`: three slots in order, also when empty. Live, also after a restart | Pass |
| REQ-08 | `backend/planning/src/store.ts:96` | `planning.test.ts`: an old file is refused. Live: `npm start` stops with the message, the old meals stay, and a start after the deletion works | Pass |
| INV-1 | `backend/planning/src/store.ts:90` | See REQ-02 | Pass |
| INV-2 | `backend/planning/src/store.ts:90` | The same recipe added twice at the same moment: one meal | Pass |
| INV-3 | `backend/planning/src/store.ts:170` | The existing tests of US-03, with a slot | Pass |
| AC-MP-10 | See REQ-04 | API only | Screen: NOT VERIFIED |
| AC-MP-11 | See REQ-05 | API only | Screen: NOT VERIFIED |
| AC-MP-67 | See REQ-07 | API only | Screen: NOT VERIFIED |
| AC-MP-68 | See REQ-04 | API only | Screen: NOT VERIFIED |
| AC-MP-69 | See REQ-03 | API only | Screen: NOT VERIFIED |
| AC-MP-70 | See REQ-06 | API only | Screen: NOT VERIFIED |

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Review

- **Level:** medium, with one independent reviewer. No defects in the code.
- **Finding, fixed:** this spec did not say that it replaces the old rule of US-03 about the same recipe twice on one day. It does now. The text about old database files in the README is also clearer.
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota was used up earlier on 2026-12-29.

## For the owners of other documents

These documents do not have the meal slots yet:

- **Architect:** the solution design lists the planned meal without a slot, and its task T11 still calls the rules about the same recipe and a double save open.
- **PM:** answer Q4 in `pm-answers-to-architect-questions.md` still allows the same recipe twice on one day, without the slots.
