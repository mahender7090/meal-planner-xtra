# Failures and no false saves (TC-MOB-011 to TC-MOB-014)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-011: Failed save shows a message and no meal

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual (needs backend stopped) |
| Requirements | [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 3; P0 component: failed save |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Stop the backend process (leave the BFF running).
2. Press `Add meal`, tap `Pompoenrisotto met pecorino`, choose `Monday 28 Dec`, press `Add to Monday`.
3. Observe the screen.
4. Go back to the week without saving.

**Expected result:**

- The message `⚠ Couldn't save. Your plan hasn't changed.` appears and the sheet stays open.
- `Added to Monday 28 Dec ✓` never appears.
- Monday shows no card.
- The BFF log shows one failed backend call; the app did not crash.

**Automated counterpart:** `App.test.tsx:68`; `bff/src/app.test.ts:116`

---

### TC-MOB-012: Retry after a failed save creates exactly one meal

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-07](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-07-p1-idempotent-save-per-action), [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves) |
| Risks | R-004 |
| Test-design row | P0 component: failed save, same key on retry |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Continue from TC-MOB-011: the sheet is open with the error.

**Steps:**

1. Start the backend again.
2. Press `Try again · Add to Monday`.
3. Read Monday.

**Expected result:**

- The save succeeds and `Added to Monday 28 Dec ✓` appears.
- Monday shows exactly one card (not two).
- Backend log shows one created write for the action.

**Automated counterpart:** `App.test.tsx:68` (asserts the same idempotency key on retry)

---

### TC-MOB-013: Week load failure shows an error with Retry

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual (needs BFF stopped) |
| Requirements | [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves), [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | - |
| Test-design row | P0 component: week load failure |
| Status | Not run |

**Preconditions:** Backend and BFF running; the app is fully closed. Then stop the BFF.

**Steps:**

1. Launch the app.
2. Observe the screen.
3. Start the BFF.
4. Press `Retry`.

**Expected result:**

- `⚠ Couldn't load your plan. Try again` with a `Retry` button; nothing is shown as planned.
- After Retry the week loads normally.

**Automated counterpart:** `App.test.tsx:110`

---

### TC-MOB-014: After a failed save, choosing another day saves only on that day

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves) |
| Risks | - |
| Test-design row | P0 component: new key after failure and changed day |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Stop the backend. Try to add `Pompoenrisotto met pecorino` on `Monday 28 Dec`; see the error.
2. Start the backend. In the same sheet choose `Tuesday 29 Dec` and press `Add to Tuesday`.
3. Read the week.

**Expected result:**

- Tuesday shows one card.
- Monday shows no card.
- No duplicate anywhere.

**Automated counterpart:** `App.test.tsx:85`

---

