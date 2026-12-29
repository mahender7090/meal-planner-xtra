# Mobile test cases: Epic 1, Weekly Planner

Written for: QA (Naresh) and the unkbuut team, to run on the mobile app.

These cases come from the epic test design ([test-design-epic-1.md](../test-design/test-design-epic-1.md)) and are linked to the requirements in the traceability matrix ([traceability-matrix-epic-meal-planner--e1.md](../trace/traceability-matrix-epic-meal-planner--e1.md)). They are written to be run by hand on a device or emulator. Cases that have an automated counterpart name it, so you can see what the suite already proves.

**Status of this suite:** 29 cases, none run yet. Running them does not change the matrix gate (PASS), which is built from the 52 existing automated tests. Record results in the table below and, once cases are run, re-run `/bmad-tea:bmad-tea-trace` so executed evidence can count.

**Out of scope here:** the test design rows for the BFF GraphQL contract (R-001) and the SQLite/Node check (R-002) are backend work, not mobile. They need API and integration tests, not device cases.

## Setup

| Item | Value |
| ---- | ----- |
| Node | 24.22.0 for `backend/` and `bff/` (`.node-version`). The spine pins 22.23.4, which crashes `better-sqlite3` on 22.12.0 (risk R-002) |
| Backend | `cd backend && npm install && npm start` (port 3001). Env: `BACKEND_PORT`, `DATABASE_FILE`, `RECIPES_DIR` |
| BFF | `cd bff && npm install && npm start` (port 3000, GraphQL at `/api/graphql`). Env: `BFF_PORT`, `BACKEND_URL` |
| App | `cd mobile-app && npm install`, then `npm start` (Metro) and `npm run ios` or `npm run android` |
| Fresh database | Stop the backend, delete `backend/data/mealplanner.db` (or point `DATABASE_FILE` at a new file), start it again |
| App address | iOS simulator `http://localhost:3000/api`. Android emulator `http://10.0.2.2:3000/api`. Device: set `DEV_MACHINE_LAN_URL` in `mobile-app/src/config.ts` locally only |
| Week used in the steps | 2026-W53 (Mon 28 Dec 2026 – Sun 3 Jan 2027). The app opens on the week containing today. On another date, step to W53 with `Previous week` / `Next week` |
| Recipe used | `Pompoenrisotto met pecorino` (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`, Hoofdgerecht) unless the case says otherwise |
| Failure injection | Stop the backend (a save fails with `BACKEND_UNAVAILABLE` through the BFF) or stop the BFF (the app cannot load) |

Do not edit the files in `initiative-store/exercise/data/recipes/`. Cases that need a different catalogue use a copy.

## Cases by file

| File | Cases |
| ---- | ----- |
| [tc-01-week-and-navigation.md](tc-01-week-and-navigation.md) | TC-MOB-001 to TC-MOB-004: Week view and navigation |
| [tc-02-schedule-and-catalogue.md](tc-02-schedule-and-catalogue.md) | TC-MOB-005 to TC-MOB-010: Schedule and catalogue |
| [tc-03-no-false-saves.md](tc-03-no-false-saves.md) | TC-MOB-011 to TC-MOB-014: Failures and no false saves |
| [tc-04-persistence-and-detail.md](tc-04-persistence-and-detail.md) | TC-MOB-015 to TC-MOB-018: Persistence and recipe detail |
| [tc-05-platforms-and-accessibility.md](tc-05-platforms-and-accessibility.md) | TC-MOB-019 to TC-MOB-025: Platforms and accessibility |
| [tc-06-okr-sessions-and-design.md](tc-06-okr-sessions-and-design.md) | TC-MOB-026 to TC-MOB-029: OKR sessions and design conformance |

## Traceability: requirement to test cases

| Requirement | Priority | Matrix status | Test cases |
| ----------- | -------- | ------------- | ---------- |
| [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) | P1 | FULL | [TC-MOB-001](tc-01-week-and-navigation.md#tc-mob-001-planner-opens-on-the-current-week-with-seven-empty-days), [TC-MOB-003](tc-01-week-and-navigation.md#tc-mob-003-tapping-an-empty-day-preselects-it-in-the-add-sheet), [TC-MOB-013](tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-019](tc-05-platforms-and-accessibility.md#tc-mob-019-android-emulator-the-week-loads), [TC-MOB-021](tc-05-platforms-and-accessibility.md#tc-mob-021-physical-device-the-week-loads-over-the-lan), [TC-MOB-023](tc-05-platforms-and-accessibility.md#tc-mob-023-voiceover-reads-the-week) |
| [E01-REQ-02](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-02-p1-week-navigation) | P1 | FULL | [TC-MOB-002](tc-01-week-and-navigation.md#tc-mob-002-step-across-the-year-boundary-and-back), [TC-MOB-004](tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry) |
| [E01-REQ-03](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-03-p2-browse-catalogue) | P2 | FULL | [TC-MOB-008](tc-02-schedule-and-catalogue.md#tc-mob-008-browse-the-catalogue-and-filter-by-category), [TC-MOB-029](tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |
| [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) | P1 | FULL | [TC-MOB-005](tc-02-schedule-and-catalogue.md#tc-mob-005-schedule-a-recipe-on-monday), [TC-MOB-020](tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-022](tc-05-platforms-and-accessibility.md#tc-mob-022-physical-device-schedule-a-meal), [TC-MOB-024](tc-05-platforms-and-accessibility.md#tc-mob-024-voiceover-schedule-a-recipe), [TC-MOB-026](tc-06-okr-sessions-and-design.md#tc-mob-026-okr-1-first-use-scheduling-session), [TC-MOB-029](tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |
| [E01-REQ-05](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-05-p2-multiple-meals-per-day) | P2 | PARTIAL | [TC-MOB-007](tc-02-schedule-and-catalogue.md#tc-mob-007-three-different-recipes-on-one-day-course-dinner) |
| [E01-REQ-06](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-06-p2-repeat-recipe-same-day) | P2 | FULL | [TC-MOB-006](tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals) |
| [E01-REQ-07](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-07-p1-idempotent-save-per-action) | P1 | FULL | [TC-MOB-010](tc-02-schedule-and-catalogue.md#tc-mob-010-double-tap-on-add-creates-exactly-one-meal), [TC-MOB-012](tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal) |
| [E01-REQ-08](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-08-p2-separate-action-creates-a-new-meal) | P2 | FULL | [TC-MOB-006](tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals) |
| [E01-REQ-09](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-09-p1-reject-out-of-week-date) | P1 | FULL | [TC-MOB-009](tc-02-schedule-and-catalogue.md#tc-mob-009-the-add-sheet-offers-only-the-days-of-the-open-week) |
| [E01-REQ-10](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-10-p1-reject-invalid-recipe-reference) | P1 | FULL | none (see note) |
| [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves) | P0 | FULL | [TC-MOB-004](tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry), [TC-MOB-011](tc-03-no-false-saves.md#tc-mob-011-failed-save-shows-a-message-and-no-meal), [TC-MOB-012](tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal), [TC-MOB-013](tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-014](tc-03-no-false-saves.md#tc-mob-014-after-a-failed-save-choosing-another-day-saves-only-on-that-day), [TC-MOB-025](tc-05-platforms-and-accessibility.md#tc-mob-025-voiceover-a-failure-message-is-perceivable) |
| [E01-REQ-12](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-12-p0-persisted-plan) | P0 | FULL | [TC-MOB-015](tc-04-persistence-and-detail.md#tc-mob-015-quit-and-relaunch-the-meal-is-on-the-same-day), [TC-MOB-016](tc-04-persistence-and-detail.md#tc-mob-016-restart-the-backend-only-the-plan-is-still-there), [TC-MOB-020](tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-027](tc-06-okr-sessions-and-design.md#tc-mob-027-okr-2-retrieval-session) |
| [E01-REQ-13](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-13-p1-recipe-detail-lookup) | P1 | FULL | [TC-MOB-017](tc-04-persistence-and-detail.md#tc-mob-017-open-a-planned-meal-live-recipe-detail), [TC-MOB-018](tc-04-persistence-and-detail.md#tc-mob-018-a-planned-meal-whose-recipe-left-the-catalogue), [TC-MOB-028](tc-06-okr-sessions-and-design.md#tc-mob-028-planned-for-chip-and-screens-follow-experiencemd) |

Note: E01-REQ-10 (reject an unknown recipe) has no mobile case. The screen only offers catalogue recipes, so the rule can be reached through the API only; `plan.test.ts:68`, `routes.test.ts:38` and `App.test.tsx:99` cover it.

## Traceability: risk to test cases

| Risk | Test cases |
| ---- | ---------- |
| R-003 | [TC-MOB-026](tc-06-okr-sessions-and-design.md#tc-mob-026-okr-1-first-use-scheduling-session), [TC-MOB-027](tc-06-okr-sessions-and-design.md#tc-mob-027-okr-2-retrieval-session) |
| R-004 | [TC-MOB-005](tc-02-schedule-and-catalogue.md#tc-mob-005-schedule-a-recipe-on-monday), [TC-MOB-006](tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals), [TC-MOB-011](tc-03-no-false-saves.md#tc-mob-011-failed-save-shows-a-message-and-no-meal), [TC-MOB-012](tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal), [TC-MOB-015](tc-04-persistence-and-detail.md#tc-mob-015-quit-and-relaunch-the-meal-is-on-the-same-day), [TC-MOB-016](tc-04-persistence-and-detail.md#tc-mob-016-restart-the-backend-only-the-plan-is-still-there), [TC-MOB-017](tc-04-persistence-and-detail.md#tc-mob-017-open-a-planned-meal-live-recipe-detail) |
| R-005 | [TC-MOB-019](tc-05-platforms-and-accessibility.md#tc-mob-019-android-emulator-the-week-loads), [TC-MOB-020](tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-021](tc-05-platforms-and-accessibility.md#tc-mob-021-physical-device-the-week-loads-over-the-lan), [TC-MOB-022](tc-05-platforms-and-accessibility.md#tc-mob-022-physical-device-schedule-a-meal) |
| R-006 | [TC-MOB-023](tc-05-platforms-and-accessibility.md#tc-mob-023-voiceover-reads-the-week), [TC-MOB-024](tc-05-platforms-and-accessibility.md#tc-mob-024-voiceover-schedule-a-recipe), [TC-MOB-025](tc-05-platforms-and-accessibility.md#tc-mob-025-voiceover-a-failure-message-is-perceivable) |
| R-007 | [TC-MOB-028](tc-06-okr-sessions-and-design.md#tc-mob-028-planned-for-chip-and-screens-follow-experiencemd), [TC-MOB-029](tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |
| R-001, R-002 | none: backend and BFF work |

## Results sheet

Fill in while running. Status: Pass, Fail, Blocked, Not run.

| Case | Title | Priority | Status | Date | Tester | Build / commit | Defect or note |
| ---- | ----- | -------- | ------ | ---- | ------ | -------------- | -------------- |
| TC-MOB-001 | Planner opens on the current week with seven empty days | P1 | Not run |  |  |  |  |
| TC-MOB-002 | Step across the year boundary and back | P1 | Not run |  |  |  |  |
| TC-MOB-003 | Tapping an empty day preselects it in the add sheet | P2 | Not run |  |  |  |  |
| TC-MOB-004 | A failed week step shows an error and recovers with Retry | P0 | Not run |  |  |  |  |
| TC-MOB-005 | Schedule a recipe on Monday | P0 | Not run |  |  |  |  |
| TC-MOB-006 | Same recipe twice on the same day gives two independent meals | P0 | Not run |  |  |  |  |
| TC-MOB-007 | Three different recipes on one day (course dinner) | P2 | Not run |  |  |  |  |
| TC-MOB-008 | Browse the catalogue and filter by category | P2 | Not run |  |  |  |  |
| TC-MOB-009 | The add sheet offers only the days of the open week | P1 | Not run |  |  |  |  |
| TC-MOB-010 | Double tap on Add creates exactly one meal | P1 | Not run |  |  |  |  |
| TC-MOB-011 | Failed save shows a message and no meal | P0 | Not run |  |  |  |  |
| TC-MOB-012 | Retry after a failed save creates exactly one meal | P0 | Not run |  |  |  |  |
| TC-MOB-013 | Week load failure shows an error with Retry | P0 | Not run |  |  |  |  |
| TC-MOB-014 | After a failed save, choosing another day saves only on that day | P0 | Not run |  |  |  |  |
| TC-MOB-015 | Quit and relaunch: the meal is on the same day | P0 | Not run |  |  |  |  |
| TC-MOB-016 | Restart the backend only: the plan is still there | P0 | Not run |  |  |  |  |
| TC-MOB-017 | Open a planned meal: live recipe detail | P0 | Not run |  |  |  |  |
| TC-MOB-018 | A planned meal whose recipe left the catalogue | P2 | Not run |  |  |  |  |
| TC-MOB-019 | Android emulator: the week loads | P2 | Not run |  |  |  |  |
| TC-MOB-020 | Android emulator: schedule and restart persistence | P2 | Not run |  |  |  |  |
| TC-MOB-021 | Physical device: the week loads over the LAN | P2 | Not run |  |  |  |  |
| TC-MOB-022 | Physical device: schedule a meal | P2 | Not run |  |  |  |  |
| TC-MOB-023 | VoiceOver reads the week | P2 | Not run |  |  |  |  |
| TC-MOB-024 | VoiceOver: schedule a recipe | P2 | Not run |  |  |  |  |
| TC-MOB-025 | VoiceOver: a failure message is perceivable | P2 | Not run |  |  |  |  |
| TC-MOB-026 | OKR-1: first-use scheduling session | P2 | Not run |  |  |  |  |
| TC-MOB-027 | OKR-2: retrieval session | P2 | Not run |  |  |  |  |
| TC-MOB-028 | Planned-for chip and screens follow EXPERIENCE.md | P3 | Not run |  |  |  |  |
| TC-MOB-029 | Confirmation text and category chips | P3 | Not run |  |  |  |  |

## Suggested run order

1. P0 first: the journey (TC-MOB-005, then the failure and persistence cases), on the iOS simulator.
2. P1 and P2 on the simulator.
3. Android emulator and physical device (risk R-005).
4. VoiceOver pass (risk R-006).
5. OKR sessions with participants (risk R-003), after the build is stable.

Exit criteria follow the test design: every P0 case passes, P1 failures are triaged, and no high-severity defect stays open.
