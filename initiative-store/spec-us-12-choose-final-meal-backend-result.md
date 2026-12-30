---
title: "US-12 Decide the final meal and add more, backend part: result"
ticket: ""
source: "spec-us-12-choose-final-meal-backend.md"
status: built
interactive: true
review: "none"
baseline_revision: "b2ab4c929d9587e0712e8ccad6c3b87b1663e47e"
---

# US-12 Decide the final meal and add more, backend part: result

The planner can choose each proposed meal and can then add more meals to the same day. The backend of US-03 and US-11 already did this, so only one test is new. The screens are not built, because they wait for the UX design.

## Verification & AC Proof

All tests ran with `npm test` (138 passed) and `npm run typecheck` (no errors) on Node 26.5.0. The tests are in `bff/test/propose-meal.test.ts`.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `backend/planning/src/store.ts` | Choose one of three proposals | Pass |
| REQ-02 | `backend/planning/src/store.ts` | After a choice, add a meal to the same slot and to another slot | Pass |
| REQ-03 | `backend/planning/src/store.ts` | Choose a second proposal of the same day | Pass |
| AC-MP-24 | See REQ-01 | API only, without votes | With votes: NOT VERIFIED. Screen: NOT VERIFIED |
| AC-MP-25 | See REQ-02 | API only, without votes | With votes: NOT VERIFIED. Screen: NOT VERIFIED |

**NOT VERIFIED:** the votes, because they are part of the next epic (E02). When E02 is built, run both test cases with votes.

## Review

No independent review, because the code of the backend did not change. The new test fails when the code permits only one chosen meal for each day.
