---
title: "US-01 Week view, backend part: result"
ticket: ""
source: "spec-us-01-week-view-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "c753d9039b9c0e862754e1025786a14a6efb22ed"
---

# US-01 Week view, backend part: result

The backend of US-01 works. The user app can call `GET /api/weeks/{week}` and gets seven days with the planned meals. The screen is not built, because it waits for the UX design. How to run the backend: [backend/README.md](../backend/README.md).

## Verification & AC Proof

All tests ran with `npm test` (48 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last edit. "Live" means that the three programs ran with `npm start`.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `backend/shared/src/week.ts:78` | `week.test.ts`: 11 moments, with New Year, midnight in Brussels and the clock changes | Pass |
| REQ-02 | `backend/shared/src/week.ts:90` | `week.test.ts`: `2027-W01`, `2026-W53`, `2027-W12` | Pass |
| REQ-03 | `backend/shared/src/week.ts:90` | `week.test.ts`: 10 rejected forms | Pass |
| REQ-04 | `bff/src/app.ts:65` | `week-view.test.ts`: seven days, Monday to Sunday. Live | Pass |
| REQ-05 | `bff/src/week-view.ts:12` | `week-view.test.ts`: seven empty days. Live | Pass |
| REQ-06 | `bff/src/week-view.ts:12` | `week-view.test.ts`: two meals on one day, in the order of adding | Pass |
| REQ-07 | `backend/planning/src/store.ts` | `planning.test.ts`: reading creates no plan | Pass |
| REQ-08 | `bff/src/app.ts` | `week-view.test.ts`: names from the catalogue. Live | Pass |
| REQ-09 | `bff/src/app.ts:65` | `week-view.test.ts`: the client cannot choose another planner | Pass |
| REQ-10 | `bff/src/app.ts` | `week-view.test.ts`: status 400 for 5 forms. Live with `2027-W53` | Pass |
| REQ-11 | `bff/src/upstream.ts` | `week-view.test.ts`: planning down, identity down, no answer in time | Pass |
| REQ-12 | `bff/src/app.ts` | `week-view.test.ts`: catalogue down, the week stays visible | Pass |
| REQ-13 | `backend/planning/src/store.ts:91` | `planning.test.ts`: close and open again. Live restart of all programs | Pass |
| REQ-14 | `backend/mocks/src/recipes.ts:23` | `mocks.test.ts`: 11 recipes, no Christmas buche | Pass |
| REQ-15 | `app.ts` of each program | Live: three health endpoints | Status 200 |
| REQ-16 | `backend/start.mts` | Live: `npm start`. With a port in use, all programs stop with exit code 1 | Pass |
| INV-1 | `backend/shared/src/week.ts` | See REQ-01 to REQ-03 | Pass |
| INV-2 | BFF and planning service | Review: no call returns a current week | Pass |
| INV-3 | `backend/planning/src/store.ts` | `planning.test.ts`: the stored row has only the recipe `@id` | Pass |
| INV-4 | `backend/planning/src/store.ts` | See REQ-13 | Pass |
| INV-5 | No change | `git status --short initiative-store/exercise` is empty | Pass |
| AC-MP-01 | See REQ-04 and REQ-06 | API only | Screen: NOT VERIFIED |
| AC-MP-02 | See REQ-01 | The week calculation only | Screen: NOT VERIFIED |
| AC-MP-03 | See REQ-05 and REQ-13 | API and storage | Screen: NOT VERIFIED |

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Rulings

- **A date outside the week is refused in the storage module.** Without this check, a wrong date would be stored and never shown. If this is wrong, one check must be removed.
- **The BFF reads the full recipe list for the names.** The catalogue has only 11 recipes. If the real catalogue is large, the BFF must ask for separate recipes.
- **The main `package.json` must not have `"type": "module"`.** With that setting, the project scripts in `.claude/hooks/` stop working for everyone. Each program folder has the setting in its own `package.json`.

## Review

- **Level:** medium, with one independent reviewer. No gaps against the spec, and no coverage gaps.
- **Finding, fixed:** on Node 22.13 to 22.15, a failed save was not rolled back, and all later saves would fail. The code no longer uses the property that these versions do not have.
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota is used up.
