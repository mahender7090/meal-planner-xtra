---
runScope: "epic"
runKey: "epic-meal-planner--e1"
targetType: "epic"
targetId: "meal-planner--e1"
targetLabel: "Epic 1: Weekly Planner"
workflowStatus: "completed"
stepsCompleted: ["step-01-load-context", "step-02-discover-tests", "step-03-map-criteria", "step-04-analyze-gaps", "step-05-gate-decision"]
lastStep: "step-05-gate-decision"
lastSaved: "2026-12-29"
workflowType: "testarch-trace"
inputDocuments: ["initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md", "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/tickets.toml", "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/story-build-the-week-and-schedule-a-meal-1-result.md", "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/story-return-to-the-plan-and-inspect-it-result.md", "_bmad-output/test-artifacts/test-design/test-design-epic-1.md", "backend/src/api/routes.test.ts", "backend/src/domain/plan.test.ts", "backend/src/domain/week.test.ts", "bff/src/app.test.ts", "mobile-app/__tests__/App.test.tsx", "mobile-app/__tests__/api.test.ts", "mobile-app/__tests__/dates.test.ts"]
coverageBasis: "acceptance_criteria"
oracleConfidence: "high"
oracleResolutionMode: "formal_requirements"
oracleSources: ["initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md"]
externalPointerStatus: "not_used"
oracleGranularity: "criteria"
collectionMode: "contract_static"
collectionStatus: "COLLECTED"
sourceSha: "07c564f6aca07b5e073cf50987f86134be733470"
oracleLedger: [{"id": "E01-REQ-01", "requirement": "Weekly view", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:48"}, {"id": "E01-REQ-02", "requirement": "Week navigation", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:49"}, {"id": "E01-REQ-03", "requirement": "Browse catalogue", "priority": "P2", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:50"}, {"id": "E01-REQ-04", "requirement": "Schedule a recipe", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:51"}, {"id": "E01-REQ-05", "requirement": "Multiple meals per day", "priority": "P2", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:52"}, {"id": "E01-REQ-06", "requirement": "Repeat recipe same day", "priority": "P2", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:53"}, {"id": "E01-REQ-07", "requirement": "Idempotent save per action", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:54"}, {"id": "E01-REQ-08", "requirement": "Separate action creates a new meal", "priority": "P2", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:55"}, {"id": "E01-REQ-09", "requirement": "Reject out-of-week date", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:56"}, {"id": "E01-REQ-10", "requirement": "Reject invalid recipe reference", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:57"}, {"id": "E01-REQ-11", "requirement": "No false saves", "priority": "P0", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:58"}, {"id": "E01-REQ-12", "requirement": "Persisted plan", "priority": "P0", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:59"}, {"id": "E01-REQ-13", "requirement": "Recipe detail lookup", "priority": "P1", "priorityBasis": "inferred", "source": "initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md:60"}]
---

# Traceability Matrix & Gate Decision - Epic 1: Weekly Planner

**Target:** Epic 1: Weekly Planner (`epic-weekly-planner`, initiative `meal-planner`)
**Date:** 2026-12-29
**Evaluator:** Murat (TEA) for Naresh, QA
**Coverage Oracle:** acceptance criteria — the 13 `E01-REQ-nn` requirements of the epic
**Oracle Confidence:** high
**Oracle Sources:** `initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md`
**Code under trace:** branch `feature/unkbuut/rahul-vivaramneni`, commit `07c564f`

---

Note: This workflow does not generate tests. Gaps below are handed to `/bmad-tea-automate`.

**How to read this report.** It maps tests to requirements by reading the test files. It does not run them: `backend/`, `bff/` and `mobile-app/` have no `node_modules` installed here, and this machine runs Node v26.15.1, not the Node 24.22.0 the project pins. Pass results for the 52 tests come from the two story result files (backend 23, BFF 8, mobile 21), not from this run. The epic's priorities are not stated, so all 13 priorities are inferred (see Priority basis).

## PHASE 1: REQUIREMENTS TRACEABILITY

### Coverage Summary

| Priority  | Total Criteria | FULL Coverage | Coverage % | Status |
| --------- | -------------- | ------------- | ---------- | ------ |
| P0        | 2 | 2 | 100% | ✅ PASS |
| P1        | 7 | 7 | 100% | ✅ PASS |
| P2        | 4 | 3 | 75% | ✅ PASS |
| P3        | 0 | 0 | 100% | ✅ PASS (no P3 items) |
| **Total** | **13** | **12** | **92%** | **✅ PASS** |

**Legend:** ✅ coverage meets the gate threshold; ⚠️ below threshold but not critical; ❌ below the minimum (blocker).

**Test inventory:** 52 test cases in 7 files, none skipped, pending or fixme. By level: unit 19, API 17, component 16, **E2E 0**, live 0. 38 of the 52 are mapped to a requirement; 14 are not (listed under Unmapped tests).

---

### Detailed Mapping

#### E01-REQ-01 (P1): Weekly view

- **Requirement:** WHEN a customer opens the planner, the Mealplanner shall display the selected week's seven days (Monday–Sunday) and what is planned on each.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:15` - opens on the week containing today with seven days and empty prompts (INV-3) (component)
    - **Given:** App opens with no meals
    - **When:** The planner opens
    - **Then:** Seven days (28 Dec – 3 Jan, Week 53) show 'Nothing planned' (asserts 17-20)
  - `mobile-app/__tests__/App.test.tsx:33` - schedules a recipe on Monday: sheet, confirmation, card on the day, toast (component)
    - **Given:** A recipe is scheduled on Monday
    - **When:** The week redisplays
    - **Then:** Card shows on Monday 28 Dec (asserts 41)
  - `bff/src/app.test.ts:69` - week view: seven days, meals grouped by day with recipe names joined, one view per request (api)
    - **Given:** Stub backend returns a week with meals
    - **When:** The week view is requested
    - **Then:** Seven days; meals grouped by day with recipe names joined (asserts 73-80)
  - `backend/src/api/routes.test.ts:31` - week 2026-W53 returns its seven dates and neighbours (api)
    - **Given:** Empty backend
    - **When:** GET /v1/weeks/2026-W53
    - **Then:** Seven dates, next week 2027-W01, no meals (asserts 33-35)


- **Manual test cases (not run yet):** [TC-MOB-001](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-001-planner-opens-on-the-current-week-with-seven-empty-days), [TC-MOB-003](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-003-tapping-an-empty-day-preselects-it-in-the-add-sheet), [TC-MOB-013](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-019](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-019-android-emulator-the-week-loads), [TC-MOB-021](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-021-physical-device-the-week-loads-over-the-lan), [TC-MOB-023](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-023-voiceover-reads-the-week)

- **Recommendation:** None.

---

#### E01-REQ-02 (P1): Week navigation

- **Requirement:** WHEN a customer steps to the previous or next week, the Mealplanner shall display that week's days and plan, correctly across a year boundary (e.g. 2026-W53 into 2027-W01).
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:23` - stepping to the next week shows 2027 · Week 1 and 4 Jan; back returns to 2026 · Week 53 (component)
    - **Given:** Week 2026-W53 is open
    - **When:** Next week then Previous week are pressed
    - **Then:** 2027 · Week 1 (4 Jan – 10 Jan) then 2026 · Week 53 (asserts 26-30)
  - `backend/src/domain/week.test.ts:5` - 3 Jan 2027 is the Sunday of 2026-W53; 4 Jan 2027 starts 2027-W01 (unit)
    - **Given:** ISO dates around the boundary
    - **When:** weekOfDate is called
    - **Then:** 3 Jan 2027 is 2026-W53; 4 Jan 2027 is 2027-W01 (asserts 6-8)
  - `backend/src/domain/week.test.ts:11` - 2026-W53 runs Mon 28 Dec to Sun 3 Jan and links to W52 and 2027-W01 (unit)
    - **Given:** Week 2026-W53
    - **When:** weekInfo is called
    - **Then:** Seven dates 28 Dec – 3 Jan; previous 2026-W52, next 2027-W01 (asserts 13-17)
  - `backend/src/domain/week.test.ts:20` - 2027-W01 steps back to 2026-W53 (unit)
    - **Given:** Week 2027-W01
    - **When:** weekInfo is called
    - **Then:** Starts 4 Jan; previous is 2026-W53 (asserts 22-23)
  - `backend/src/api/routes.test.ts:31` - week 2026-W53 returns its seven dates and neighbours (api)
    - **Given:** Empty backend
    - **When:** GET /v1/weeks/2026-W53
    - **Then:** Seventh date 3 Jan 2027 (asserts 33-34)


- **Manual test cases (not run yet):** [TC-MOB-002](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-002-step-across-the-year-boundary-and-back), [TC-MOB-004](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry)

- **Recommendation:** None.

---

#### E01-REQ-03 (P2): Browse catalogue

- **Requirement:** WHEN a customer browses the catalogue, the Mealplanner shall show every recipe in the supplied catalogue as available to schedule.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/api/routes.test.ts:18` - catalogue lists exactly the 11 recipes and excludes pending/ (api)
    - **Given:** The bundled catalogue
    - **When:** GET /v1/recipes
    - **Then:** Exactly 11 recipes, `pending/` excluded (asserts 20-21)
  - `bff/src/app.test.ts:89` - recipes and recipe detail (known and unknown id) (api)
    - **Given:** Stub catalogue of 2
    - **When:** recipes query
    - **Then:** Both recipes returned (asserts 91)
  - `mobile-app/__tests__/App.test.tsx:120` - category chip filters the recipe list (component)
    - **Given:** Recipes tab open
    - **When:** A category chip is pressed
    - **Then:** List filters to that category (asserts 124-125)


- **Manual test cases (not run yet):** [TC-MOB-008](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-008-browse-the-catalogue-and-filter-by-category), [TC-MOB-029](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips)

- **Recommendation:** None.

---

#### E01-REQ-04 (P1): Schedule a recipe

- **Requirement:** WHEN a customer schedules a chosen recipe on a day of the open week, the Mealplanner shall save a new planned meal with its own identity, independent of any other planned meal that shares its recipe or date.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:33` - schedules a recipe on Monday: sheet, confirmation, card on the day, toast (component)
    - **Given:** Week open, recipe chosen
    - **When:** Monday is chosen and Add is pressed
    - **Then:** Confirmation, card on the day, request carries week, date, recipe and a UUID key (asserts 40-44)
  - `backend/src/domain/plan.test.ts:25` - schedules a meal and the week shows it (unit)
    - **Given:** Valid input
    - **When:** schedule is called
    - **Then:** Meal created and shown by getWeek (asserts 27-28)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** POST /v1/planned-meals
    - **Then:** 201 with an id; distinct from a second action's id (asserts 44, 47)
  - `bff/src/app.test.ts:99` - addPlannedMeal forwards the idempotency key unchanged and returns the meal with its recipe (api)
    - **Given:** Stub backend
    - **When:** addPlannedMeal mutation
    - **Then:** Returns the meal with its recipe name (asserts 103-104)


- **Manual test cases (not run yet):** [TC-MOB-005](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-005-schedule-a-recipe-on-monday), [TC-MOB-020](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-022](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-022-physical-device-schedule-a-meal), [TC-MOB-024](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-024-voiceover-schedule-a-recipe), [TC-MOB-026](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-026-okr-1-first-use-scheduling-session), [TC-MOB-029](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips)

- **Recommendation:** None.

---

#### E01-REQ-05 (P2): Multiple meals per day

- **Requirement:** The Mealplanner shall allow a day to hold more than one planned meal, with no cap tied to recipe category or course type.
- **Coverage:** PARTIAL ⚠️
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/domain/plan.test.ts:31` - same recipe twice on the same day is two independent meals (REQ-06, INV-4) (unit)
    - **Given:** One recipe
    - **When:** It is scheduled twice on one date as separate actions
    - **Then:** Two meals on the day (asserts 35-36)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** Two actions on the same day
    - **Then:** Two distinct ids stored (asserts 47, 57)

- **Gaps:**
  - Missing: Different recipes on one day: no test schedules three distinct recipes (for example Voorgerecht, Hoofdgerecht, Dessert) on one date, which is the Sunday 3 Jan 2027 case in the epic's worked example.
  - Missing: 'No cap tied to recipe category or course type' is not asserted at any level; both tests use the same recipe.


- **Manual test cases (not run yet):** [TC-MOB-007](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-007-three-different-recipes-on-one-day-course-dinner)

- **Recommendation:** Add a unit test in `plan.test.ts` scheduling three different recipes of different categories on one date, and one component test that shows all three under that day.

---

#### E01-REQ-06 (P2): Repeat recipe same day

- **Requirement:** The Mealplanner shall allow the same recipe to be scheduled twice on the same date as two independent planned meals.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/domain/plan.test.ts:31` - same recipe twice on the same day is two independent meals (REQ-06, INV-4) (unit)
    - **Given:** Recipe r1
    - **When:** Scheduled twice on 2026-12-28 with different keys
    - **Then:** Two different ids, two meals (asserts 35-36)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** Same recipe, same day, two actions
    - **Then:** Different ids (asserts 47)
  - `bff/src/app.test.ts:69` - week view: seven days, meals grouped by day with recipe names joined, one view per request (api)
    - **Given:** Stub week with m1, m2 on one day with the same recipe
    - **When:** Week view
    - **Then:** Both meals listed (asserts 77)
  - `mobile-app/__tests__/App.test.tsx:54` - a separate Add action for the same recipe and day makes a second independent meal (REQ-06/08) (component)
    - **Given:** Week open
    - **When:** The same recipe is added twice to Monday
    - **Then:** Two cards (asserts 65)


- **Manual test cases (not run yet):** [TC-MOB-006](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals)

- **Recommendation:** None.

---

#### E01-REQ-07 (P1): Idempotent save per action

- **Requirement:** WHEN a single schedule action's save request is retried or duplicated, the Mealplanner shall create exactly one planned meal for that action, distinguished by a client-generated idempotency key scoped to the action.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/domain/plan.test.ts:39` - a retried action creates exactly one meal (REQ-07) (unit)
    - **Given:** A scheduled meal
    - **When:** The same input and key is sent again
    - **Then:** created is false, same id, one stored meal (asserts 43-45)
  - `backend/src/domain/plan.test.ts:48` - a reused key with different content is rejected (unit)
    - **Given:** A scheduled meal
    - **When:** The same key with a different recipe
    - **Then:** IDEMPOTENCY_KEY_REUSED (asserts 51)
  - `backend/src/domain/plan.test.ts:74` - rejects missing key, bad week and impossible date (unit)
    - **Given:** Empty key
    - **When:** schedule is called
    - **Then:** INVALID_REQUEST (asserts 76)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** The same key is posted twice
    - **Then:** 201 then 200, same id (asserts 44-46)
  - `bff/src/app.test.ts:99` - addPlannedMeal forwards the idempotency key unchanged and returns the meal with its recipe (api)
    - **Given:** Stub backend
    - **When:** addPlannedMeal with a key
    - **Then:** The key is forwarded unchanged (asserts 103)
  - `mobile-app/__tests__/App.test.tsx:68` - a failed save shows the message, leaves the sheet open and never shows the meal (INV-5) (component)
    - **Given:** A save fails
    - **When:** Try again is pressed for the same day
    - **Then:** Both requests carry the same key (asserts 80-82)


- **Manual test cases (not run yet):** [TC-MOB-010](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-010-double-tap-on-add-creates-exactly-one-meal), [TC-MOB-012](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal)

- **Recommendation:** Optional: a component test that two rapid taps on Add send one request; the story relies on the button disabling on tap.

---

#### E01-REQ-08 (P2): Separate action creates a new meal

- **Requirement:** WHEN a customer deliberately repeats the schedule flow as a new action, the Mealplanner shall save it as a new, independent planned meal.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:54` - a separate Add action for the same recipe and day makes a second independent meal (REQ-06/08) (component)
    - **Given:** Week open
    - **When:** The Add flow is run twice for the same recipe and day
    - **Then:** Two different idempotency keys, two cards (asserts 64-65)
  - `backend/src/domain/plan.test.ts:31` - same recipe twice on the same day is two independent meals (REQ-06, INV-4) (unit)
    - **Given:** Recipe r1
    - **When:** Two actions with different keys
    - **Then:** Two ids (asserts 35)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** A second action with a new key
    - **Then:** A different id (asserts 47)


- **Manual test cases (not run yet):** [TC-MOB-006](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals)

- **Recommendation:** None.

---

#### E01-REQ-09 (P1): Reject out-of-week date

- **Requirement:** IF a planned meal's date falls outside the Monday–Sunday range of the week it is being added to, THEN the Mealplanner shall reject the save and shall not add the meal.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/domain/plan.test.ts:54` - rejects 4 Jan 2027 when adding to 2026-W53 (INV-1) and stores nothing (unit)
    - **Given:** Week 2026-W53
    - **When:** Dates 2027-01-04 and 2026-12-27 are scheduled
    - **Then:** DATE_OUTSIDE_WEEK for both, nothing stored (asserts 56-58)
  - `backend/src/domain/plan.test.ts:61` - accepts first and last day of the week (unit)
    - **Given:** Week 2026-W53
    - **When:** The first and last day are scheduled
    - **Then:** Both accepted (asserts 65)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** POST with date 2027-01-04
    - **Then:** 422 DATE_OUTSIDE_WEEK; the week still holds 2 meals (asserts 50-51, 57)
  - `bff/src/app.test.ts:107` - a backend rejection passes through with its code and message unchanged (AD-10) (api)
    - **Given:** Backend rejects
    - **When:** addPlannedMeal
    - **Then:** Code and message pass through unchanged (asserts 112-113)


- **Manual test cases (not run yet):** [TC-MOB-009](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-009-the-add-sheet-offers-only-the-days-of-the-open-week)

- **Recommendation:** None.

---

#### E01-REQ-10 (P1): Reject invalid recipe reference

- **Requirement:** IF a planned meal's recipe reference does not match a recipe in the supplied catalogue, THEN the Mealplanner shall not save the planned meal and shall tell the customer what happened.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/domain/plan.test.ts:68` - rejects unknown recipe (INV-2) and stores nothing (unit)
    - **Given:** Unknown recipe id
    - **When:** schedule is called
    - **Then:** RECIPE_NOT_FOUND, nothing stored (asserts 70-71)
  - `backend/src/api/routes.test.ts:38` - schedule twice same day (different actions), retry one action, rejects (api)
    - **Given:** Real storage
    - **When:** POST with recipe urn:nope
    - **Then:** 422 RECIPE_NOT_FOUND, not stored (asserts 53-54, 57)
  - `mobile-app/__tests__/App.test.tsx:99` - an unknown-recipe rejection shows the backend message and saves nothing (INV-2) (component)
    - **Given:** The backend rejects the recipe
    - **When:** Add is pressed
    - **Then:** Message 'This recipe isn't available any more.' shown, no meal saved (asserts 106-107)

- **Recommendation:** None.

---

#### E01-REQ-11 (P0): No false saves

- **Requirement:** IF a save operation fails, THEN the Mealplanner shall not display the planned meal as saved.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:68` - a failed save shows the message, leaves the sheet open and never shows the meal (INV-5) (component)
    - **Given:** Save fails with a network error
    - **When:** Add is pressed
    - **Then:** Error message, sheet open, no confirmation, no card, nothing stored (asserts 75-77)
  - `mobile-app/__tests__/App.test.tsx:85` - changing the day after a failure uses a new key (component)
    - **Given:** A save failed
    - **When:** The day is changed
    - **Then:** A new key is used (asserts 96)
  - `mobile-app/__tests__/App.test.tsx:99` - an unknown-recipe rejection shows the backend message and saves nothing (INV-2) (component)
    - **Given:** Backend rejection
    - **When:** Add is pressed
    - **Then:** Message shown, nothing saved (asserts 106-107)
  - `mobile-app/__tests__/api.test.ts:13` - a GraphQL error becomes an ApiError with its code and message (unit)
    - **Given:** GraphQL error response
    - **When:** addPlannedMeal is called
    - **Then:** ApiError with the code and message (asserts 16)
  - `mobile-app/__tests__/api.test.ts:19` - a network failure becomes NETWORK, not a crash (unit)
    - **Given:** Network failure
    - **When:** week is called
    - **Then:** ApiError NETWORK, no crash (asserts 22-23)
  - `bff/src/app.test.ts:116` - backend down returns BACKEND_UNAVAILABLE (api)
    - **Given:** Backend not reachable
    - **When:** recipes query
    - **Then:** BACKEND_UNAVAILABLE (asserts 122)
  - `backend/src/domain/plan.test.ts:54` - rejects 4 Jan 2027 when adding to 2026-W53 (INV-1) and stores nothing (unit)
    - **Given:** Rejected save
    - **When:** schedule is called
    - **Then:** Nothing stored (asserts 58)


- **Manual test cases (not run yet):** [TC-MOB-004](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry), [TC-MOB-011](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-011-failed-save-shows-a-message-and-no-meal), [TC-MOB-012](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal), [TC-MOB-013](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-014](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-014-after-a-failed-save-choosing-another-day-saves-only-on-that-day), [TC-MOB-025](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-025-voiceover-a-failure-message-is-perceivable)

- **Recommendation:** Add an E2E check against a running app with the backend stopped (risk R-004); the component tests use a fake BFF.

---

#### E01-REQ-12 (P0): Persisted plan

- **Requirement:** WHEN a customer leaves and returns to the planner, including after a full restart, the Mealplanner shall show every previously saved planned meal on its correct date.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `backend/src/api/routes.test.ts:66` - a saved meal survives reopening the database file (restart) (api)
    - **Given:** A meal saved to a database file
    - **When:** The database is reopened by a new app instance
    - **Then:** The week shows the same id, date and recipe (asserts 73)
  - `mobile-app/__tests__/App.test.tsx:195` - REQ-12: after a full restart the meal is on the same day (fresh app instance, same backend) (component)
    - **Given:** A meal scheduled on Monday
    - **When:** The app is unmounted and rendered again against the same API
    - **Then:** Week 53 shows the meal on Monday and six empty days (asserts 201-203)
  - `backend/src/api/routes.test.ts:76` - week containing a date: 3 Jan 2027 is in 2026-W53; bad date rejected (api)
    - **Given:** Dates 3 Jan and 4 Jan 2027
    - **When:** GET /v1/weeks?date=
    - **Then:** Week containing the date is returned (asserts 78-79)
  - `mobile-app/__tests__/dates.test.ts:3` - today is the calendar date in Europe/Brussels, not UTC (unit)
    - **Given:** 23:30 UTC on 28 Dec
    - **When:** todayInBrussels is called
    - **Then:** Returns 2026-12-29 (asserts 5)


- **Manual test cases (not run yet):** [TC-MOB-015](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-015-quit-and-relaunch-the-meal-is-on-the-same-day), [TC-MOB-016](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-016-restart-the-backend-only-the-plan-is-still-there), [TC-MOB-020](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-027](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-027-okr-2-retrieval-session)

- **Recommendation:** The restart is simulated twice (database reopen, remount with a fake API). No test restarts the real app against the real BFF and backend; both story results mark the physical quit-and-relaunch NOT VERIFIED (risk R-004).

---

#### E01-REQ-13 (P1): Recipe detail lookup

- **Requirement:** WHEN a customer opens a planned meal, the Mealplanner shall display that recipe's live detail (name, category, yield, ingredients, steps) looked up from the catalogue by `@id`.
- **Coverage:** FULL ✅
- **Priority basis:** inferred
- **Tests:**
  - `mobile-app/__tests__/App.test.tsx:171` - REQ-13: opening a planned meal shows live recipe detail and its date, without Add to day (component)
    - **Given:** A planned meal exists
    - **When:** It is opened
    - **Then:** Ingredients, steps, category and yield, and a 'Planned for Monday 28 Dec' chip; no Add to day (asserts 175-179)
  - `mobile-app/__tests__/App.test.tsx:184` - REQ-13: a planned meal whose recipe left the catalogue shows 'This recipe isn't available' with Back (component)
    - **Given:** A planned meal whose recipe left the catalogue
    - **When:** It is opened
    - **Then:** 'This recipe isn't available' with Back (asserts 190)
  - `backend/src/api/routes.test.ts:24` - recipe detail has name, category, yield, ingredients, steps (api)
    - **Given:** Catalogue recipe
    - **When:** GET /v1/recipes/:id
    - **Then:** Name, category, yield, ingredients, steps (asserts 27-28)
  - `backend/src/api/routes.test.ts:85` - a planned meal stores the recipe @id only; recipe detail is read from the catalogue at request time (AD-5) (api)
    - **Given:** A stored planned meal
    - **When:** The week is read, then its recipe detail
    - **Then:** Meal holds only date, id, recipeId; detail comes from the catalogue (asserts 89-92)
  - `backend/src/api/routes.test.ts:95` - recipe detail for an @id outside the catalogue is a 404 with the error envelope (api)
    - **Given:** Unknown @id
    - **When:** GET /v1/recipes/:id
    - **Then:** 404 RECIPE_NOT_FOUND (asserts 97-98)
  - `bff/src/app.test.ts:89` - recipes and recipe detail (known and unknown id) (api)
    - **Given:** Stub catalogue
    - **When:** recipe(id) query
    - **Then:** Known id returns steps; unknown id returns null (asserts 93, 95)


- **Manual test cases (not run yet):** [TC-MOB-017](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-017-open-a-planned-meal-live-recipe-detail), [TC-MOB-018](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-018-a-planned-meal-whose-recipe-left-the-catalogue), [TC-MOB-028](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-028-planned-for-chip-and-screens-follow-experiencemd)

- **Recommendation:** None.

---

### Linked mobile test cases

Manual and device test cases written from the test design are in [`../testcases_mobile/`](../testcases_mobile/README.md). They are linked above per requirement. They have not been run, so they add no evidence and the gate numbers are unchanged. Once run, re-run this trace so executed results can count.

| Requirement | Test cases |
| ----------- | ---------- |
| E01-REQ-01 | [TC-MOB-001](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-001-planner-opens-on-the-current-week-with-seven-empty-days), [TC-MOB-003](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-003-tapping-an-empty-day-preselects-it-in-the-add-sheet), [TC-MOB-013](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-019](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-019-android-emulator-the-week-loads), [TC-MOB-021](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-021-physical-device-the-week-loads-over-the-lan), [TC-MOB-023](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-023-voiceover-reads-the-week) |
| E01-REQ-02 | [TC-MOB-002](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-002-step-across-the-year-boundary-and-back), [TC-MOB-004](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry) |
| E01-REQ-03 | [TC-MOB-008](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-008-browse-the-catalogue-and-filter-by-category), [TC-MOB-029](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |
| E01-REQ-04 | [TC-MOB-005](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-005-schedule-a-recipe-on-monday), [TC-MOB-020](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-022](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-022-physical-device-schedule-a-meal), [TC-MOB-024](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-024-voiceover-schedule-a-recipe), [TC-MOB-026](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-026-okr-1-first-use-scheduling-session), [TC-MOB-029](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |
| E01-REQ-05 | [TC-MOB-007](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-007-three-different-recipes-on-one-day-course-dinner) |
| E01-REQ-06 | [TC-MOB-006](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals) |
| E01-REQ-07 | [TC-MOB-010](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-010-double-tap-on-add-creates-exactly-one-meal), [TC-MOB-012](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal) |
| E01-REQ-08 | [TC-MOB-006](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals) |
| E01-REQ-09 | [TC-MOB-009](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-009-the-add-sheet-offers-only-the-days-of-the-open-week) |
| E01-REQ-10 | none |
| E01-REQ-11 | [TC-MOB-004](../testcases_mobile/tc-01-week-and-navigation.md#tc-mob-004-a-failed-week-step-shows-an-error-and-recovers-with-retry), [TC-MOB-011](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-011-failed-save-shows-a-message-and-no-meal), [TC-MOB-012](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal), [TC-MOB-013](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-013-week-load-failure-shows-an-error-with-retry), [TC-MOB-014](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-014-after-a-failed-save-choosing-another-day-saves-only-on-that-day), [TC-MOB-025](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-025-voiceover-a-failure-message-is-perceivable) |
| E01-REQ-12 | [TC-MOB-015](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-015-quit-and-relaunch-the-meal-is-on-the-same-day), [TC-MOB-016](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-016-restart-the-backend-only-the-plan-is-still-there), [TC-MOB-020](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-027](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-027-okr-2-retrieval-session) |
| E01-REQ-13 | [TC-MOB-017](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-017-open-a-planned-meal-live-recipe-detail), [TC-MOB-018](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-018-a-planned-meal-whose-recipe-left-the-catalogue), [TC-MOB-028](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-028-planned-for-chip-and-screens-follow-experiencemd) |

| Risk | Test cases |
| ---- | ---------- |
| R-003 | [TC-MOB-026](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-026-okr-1-first-use-scheduling-session), [TC-MOB-027](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-027-okr-2-retrieval-session) |
| R-004 | [TC-MOB-005](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-005-schedule-a-recipe-on-monday), [TC-MOB-006](../testcases_mobile/tc-02-schedule-and-catalogue.md#tc-mob-006-same-recipe-twice-on-the-same-day-gives-two-independent-meals), [TC-MOB-011](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-011-failed-save-shows-a-message-and-no-meal), [TC-MOB-012](../testcases_mobile/tc-03-no-false-saves.md#tc-mob-012-retry-after-a-failed-save-creates-exactly-one-meal), [TC-MOB-015](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-015-quit-and-relaunch-the-meal-is-on-the-same-day), [TC-MOB-016](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-016-restart-the-backend-only-the-plan-is-still-there), [TC-MOB-017](../testcases_mobile/tc-04-persistence-and-detail.md#tc-mob-017-open-a-planned-meal-live-recipe-detail) |
| R-005 | [TC-MOB-019](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-019-android-emulator-the-week-loads), [TC-MOB-020](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-020-android-emulator-schedule-and-restart-persistence), [TC-MOB-021](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-021-physical-device-the-week-loads-over-the-lan), [TC-MOB-022](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-022-physical-device-schedule-a-meal) |
| R-006 | [TC-MOB-023](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-023-voiceover-reads-the-week), [TC-MOB-024](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-024-voiceover-schedule-a-recipe), [TC-MOB-025](../testcases_mobile/tc-05-platforms-and-accessibility.md#tc-mob-025-voiceover-a-failure-message-is-perceivable) |
| R-007 | [TC-MOB-028](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-028-planned-for-chip-and-screens-follow-experiencemd), [TC-MOB-029](../testcases_mobile/tc-06-okr-sessions-and-design.md#tc-mob-029-confirmation-text-and-category-chips) |

### Priority basis

The epic states no priorities. Priorities are inferred from the test design for this epic (`_bmad-output/test-artifacts/test-design/test-design-epic-1.md`) and `test-priorities-matrix.md`:

- **P0:** E01-REQ-11 (no false saves) and E01-REQ-12 (persisted plan). Both carry data-integrity impact and the customer cannot remove a wrong meal, because Epic 2 is not built.
- **P1:** core flow and rule enforcement: weekly view, navigation, schedule, idempotent save, both reject rules, recipe detail.
- **P2:** E01-REQ-03, REQ-05, REQ-06, REQ-08, secondary behaviors with an acceptable workaround.

Change any priority and the gate numbers change with it. Ask the PO to confirm these.

### Requirement Oracle Mapping

| ID | Priority | Coverage | Levels with evidence | Tests |
| -- | -------- | -------- | -------------------- | ----- |
| E01-REQ-01 | P1 | FULL | api, component | 4 |
| E01-REQ-02 | P1 | FULL | api, component, unit | 5 |
| E01-REQ-03 | P2 | FULL | api, component | 3 |
| E01-REQ-04 | P1 | FULL | api, component, unit | 4 |
| E01-REQ-05 | P2 | PARTIAL | api, unit | 2 |
| E01-REQ-06 | P2 | FULL | api, component, unit | 4 |
| E01-REQ-07 | P1 | FULL | api, component, unit | 6 |
| E01-REQ-08 | P2 | FULL | api, component, unit | 3 |
| E01-REQ-09 | P1 | FULL | api, unit | 4 |
| E01-REQ-10 | P1 | FULL | api, component, unit | 3 |
| E01-REQ-11 | P0 | FULL | api, component, unit | 7 |
| E01-REQ-12 | P0 | FULL | api, component, unit | 4 |
| E01-REQ-13 | P1 | FULL | api, component | 6 |

### Unmapped tests

These tests exist and pass in the story results, but none was needed to establish a requirement. They cover error handling, the empty-week rule (INV-3), formatting and helpers. They are not counted as evidence, and none is rejected evidence, because none claims a requirement it fails to prove.

| Test | Level | What it checks |
| ---- | ----- | -------------- |
| `backend/src/api/routes.test.ts:60` | api | malformed JSON gets the error envelope |
| `backend/src/domain/plan.test.ts:81` | unit | an empty week is valid (INV-3) |
| `backend/src/domain/week.test.ts:26` | unit | year starting in the previous ISO year: 2025-12-29 is 2026-W01 |
| `backend/src/domain/week.test.ts:31` | unit | rejects non-existent weeks and malformed input |
| `bff/src/app.test.ts:125` | api | a backend that answers 200 with a non-JSON body returns BACKEND_UNAVAILABLE |
| `bff/src/app.test.ts:137` | api | a backend that stalls mid-body returns BACKEND_UNAVAILABLE |
| `bff/src/app.test.ts:83` | api | weekContaining forwards the date |
| `mobile-app/__tests__/App.test.tsx:110` | component | the week load failing shows the error with Retry and nothing as planned |
| `mobile-app/__tests__/App.test.tsx:128` | component | View recipe opens detail with ingredients and steps |
| `mobile-app/__tests__/App.test.tsx:136` | component | stepping shows a skeleton, not the old week; a failed step recovers with Retry |
| `mobile-app/__tests__/App.test.tsx:147` | component | tapping a recipe while the week is not loaded gives feedback and does not queue a sheet |
| `mobile-app/__tests__/App.test.tsx:47` | component | tapping an empty day preselects it in the sheet |
| `mobile-app/__tests__/api.test.ts:5` | unit | sends the GraphQL operation to <url>/graphql with variables |
| `mobile-app/__tests__/dates.test.ts:9` | unit | formats display labels from YYYY-MM-DD strings |

### Considered and rejected

None. No test claims a requirement in its title while asserting something unrelated. One near case: `mobile-app/__tests__/App.test.tsx:195` is titled "full restart" but remounts the app against a fake API. It is accepted for E01-REQ-12 as evidence for leaving and returning, and the database reopen at `backend/src/api/routes.test.ts:66` carries the restart. The note in E01-REQ-12 records the limit.

---

### Gap Analysis

**Critical (P0 below FULL):** none.
**High (P1 with NONE coverage):** none.
**Medium (P2 with NONE coverage):** none.
**Partial coverage:** E01-REQ-05 (P2), different recipes on one day and "no cap by category" are not tested.
**Unit-only / Integration-only:** none.

**Coverage heuristics**

| Heuristic | Result |
| --------- | ------ |
| Endpoints without tests | 0. All five backend routes and all five BFF GraphQL operations are called by a test |
| Auth/authz negative paths | Not applicable: no login (AD-8) |
| Happy-path-only criteria | 0 |
| UI journeys without E2E | **Not covered at all.** The suite has no E2E test, and no test runs the app, BFF and backend together |
| UI states | Loading failure, empty week, failed save and missing recipe have component tests |

**Where the evidence is thin, whatever the percentages say**

1. **No E2E level.** 0 of 52 tests are E2E. E01-REQ-11 and E01-REQ-12 (both P0) are shown by component tests against a fake BFF (`mobile-app/test-utils/fakeBff.ts`) plus API tests against real storage. That is enough to map the requirements, and it is not the same as the journey working on a running app. This is risk R-004 in the test design.
2. **The BFF is tested only against a stubbed backend**, and the backend only without the BFF. Nothing exercises the GraphQL-to-REST seam with real data.
3. **Node version.** The backend ran on Node 24.22.0 in the story results. The spine still pins 22.23.4, and `better-sqlite3` segfaults on 22.12.0 (risk R-002).

### Recommendations

1. **(P2) E01-REQ-05:** add a unit test in `backend/src/domain/plan.test.ts` scheduling three different recipes on one date, and a component test showing all three under that day. Suggested IDs: `1.1-UNIT-010`, `1.1-COMP-017`.
2. **(P0 evidence, not a mapping gap) Add one device-level journey test:** schedule, stop the backend, fail a save, quit and relaunch, open the meal. It would take E01-REQ-11 and E01-REQ-12 from "mapped at lower levels" to "shown end to end". This needs a device-level tool; the spine defers that choice.
3. **Add one seam test:** run the real BFF against the real backend with a temporary SQLite file, schedule a meal and read it back through GraphQL. Level: API (integration across two services).
4. **Run the three suites** on Node 24.22.0 and record the results, so the next trace can rest on executed evidence. Use `/bmad-tea-automate` for items 1 and 3.
5. **Confirm priorities** with the PO (Rahul): the P0 and P1 assignments drive the gate.

---

## PHASE 2: QUALITY GATE DECISION

**Gate Type:** epic
**Decision Mode:** deterministic
**Gate Policy:** P0 100% required, P1 target 90% (minimum 80%), overall minimum 80% (skill defaults)

### Gate Decision: PASS

**Rationale:** P0 coverage is 100%, P1 coverage is 100% (target: 90%), and overall coverage is 92% (minimum: 80%). The one gap is E01-REQ-05 (PARTIAL, P2).

| Criterion | Required | Actual | Status |
| --------- | -------- | ------ | ------ |
| P0 coverage | 100% | 100% (2/2) | MET |
| P1 coverage | 90% target, 80% minimum | 100% (7/7) | MET |
| Overall coverage | 80% | 92% (12/13) | MET |
| Critical gaps | 0 | 0 | MET |

**What this PASS covers, and what it does not**

- It says the requirements are mapped to tests whose assertions establish them: 12 of 13 fully, 1 partially.
- It does not say the tests pass. They were not run for this trace.
- It does not say the app works on a device. No test runs the journey end to end, and the test design lists that as the top open risk (R-004).
- Moderated OKR-1 and OKR-2 sessions, Android, and screen-reader checks are outside this matrix; they are risks R-003, R-005 and R-006 in the test design.

**Waivers:** none filed (`_bmad-output/test-artifacts/gate-waivers.md` does not exist).
**Live verification evidence:** none recorded (`live-verification-results.json` does not exist). The manual live checks described in the story results are not counted.

### Next Steps

1. Close the E01-REQ-05 gap (recommendation 1).
2. Run the three suites on Node 24.22.0 and keep the output.
3. Run `/bmad-tea:bmad-tea-automate` for the seam test and the journey test.
4. Re-run this trace after those; expect E01-REQ-05 to move to FULL.

**Generated by**: BMad TEA Agent - Test Architect Module
**Workflow**: `bmad-tea-trace`
