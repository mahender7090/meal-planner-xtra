# Schedule and catalogue (TC-MOB-005 to TC-MOB-010)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-005: Schedule a recipe on Monday

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 1 |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Press `Add meal`.
2. Tap the recipe `Pompoenrisotto met pecorino`.
3. In the sheet note the button is disabled with `Choose a day`.
4. Choose `Monday 28 Dec`.
5. Press `Add to Monday`.

**Expected result:**

- The button is disabled until a day is chosen.
- A confirmation `Added to Monday 28 Dec ✓` appears.
- Monday 28 Dec shows a card: Pompoenrisotto met pecorino, Hoofdgerecht, 4 personen.
- The other six days still read `Nothing planned · tap to add`.
- Backend log shows one successful write line.

**Automated counterpart:** `App.test.tsx:33`; `backend/src/domain/plan.test.ts:25`; `backend/src/api/routes.test.ts:38`

---

### TC-MOB-006: Same recipe twice on the same day gives two independent meals

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-06](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-06-p2-repeat-recipe-same-day), [E01-REQ-08](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-08-p2-separate-action-creates-a-new-meal) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 2 |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Pompoenrisotto already scheduled on Monday (TC-MOB-005).

**Steps:**

1. Press `Add meal` again.
2. Tap `Pompoenrisotto met pecorino` again.
3. Choose `Monday 28 Dec` and press `Add to Monday`.

**Expected result:**

- Monday shows two separate cards for the same recipe.
- The second save was a new action and created a new meal; nothing was merged.

**Automated counterpart:** `App.test.tsx:54`; `plan.test.ts:31`; `routes.test.ts:38`

---

### TC-MOB-007: Three different recipes on one day (course dinner)

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (new gap) |
| Requirements | [E01-REQ-05](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-05-p2-multiple-meals-per-day) |
| Risks | - |
| Test-design row | P1 independent identity / multiple meals (gap found by the trace) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Step to the week that has Sunday 3 Jan 2027 (it is in W53).

**Steps:**

1. Schedule `Gevulde nestjes van geitenkaas en zalm` (Voorgerecht) on `Sunday 3 Jan`.
2. Schedule `Pompoenrisotto met pecorino` (Hoofdgerecht) on `Sunday 3 Jan`.
3. Schedule `Marmercake met chocoladeglazuur` (Dessert) on `Sunday 3 Jan`.

**Expected result:**

- All three saves succeed.
- Sunday shows three cards, one per recipe.
- No limit tied to course type or category is applied.

**Automated counterpart:** None. This case closes the E01-REQ-05 gap; the planned automated tests are `1.1-UNIT-010` and `1.1-COMP-017`.

---

### TC-MOB-008: Browse the catalogue and filter by category

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-03](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-03-p2-browse-catalogue) |
| Risks | - |
| Test-design row | P2 browse the catalogue |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Open the recipe list (`Add meal`, or the `Recipes` tab).
2. Count the recipes.
3. Press the `Hapje` chip.
4. Press the other category chips in turn, then clear the filter.

**Expected result:**

- The unfiltered list holds exactly 11 recipes.
- The Christmas buche (`data/pending/`) is not listed.
- `Hapje` shows only starters such as `Camembertkroketjes`; each chip shows only its category.
- Clearing the filter returns all 11.

**Automated counterpart:** `App.test.tsx:120`; `routes.test.ts:18`

---

### TC-MOB-009: The add sheet offers only the days of the open week

| Field | Value |
| ----- | ----- |
| Priority | P1 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-09](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-09-p1-reject-out-of-week-date) |
| Risks | - |
| Test-design row | P1 reject out-of-week date (UI side) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Press `Add meal`, tap any recipe, and read the day choices.
2. Close the sheet. Press `Next week`, press `Add meal`, tap a recipe, read the day choices.

**Expected result:**

- In W53 the choices are Monday 28 Dec to Sunday 3 Jan only; 4 Jan is not offered.
- In 2027-W01 the choices are 4 Jan to 10 Jan only.

**Automated counterpart:** The rule itself is tested in `plan.test.ts:54` and `routes.test.ts:38` (422 `DATE_OUTSIDE_WEEK`); no UI path can send a date outside the week.

**Note:** The backend rejection cannot be reached from the screen; test it through the API.

---

### TC-MOB-010: Double tap on Add creates exactly one meal

| Field | Value |
| ----- | ----- |
| Priority | P1 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-07](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-07-p1-idempotent-save-per-action) |
| Risks | - |
| Test-design row | P1 idempotent save |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Press `Add meal`, tap `Pompoenrisotto met pecorino`, choose `Wednesday 30 Dec`.
2. Tap `Add to Wednesday` twice as fast as you can (repeat up to five times in separate runs until both taps land).
3. Read Wednesday.

**Expected result:**

- Wednesday shows exactly one card.
- The button disabled after the first tap.
- Backend log shows one created write; any second request is reported as a retry of the same action.

**Automated counterpart:** Backend: `plan.test.ts:39`, `routes.test.ts:38`. No automated rapid-double-tap test exists.

---

