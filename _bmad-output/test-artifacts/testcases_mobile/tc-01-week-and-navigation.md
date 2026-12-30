# Week view and navigation (TC-MOB-001 to TC-MOB-004)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-001: Planner opens on the current week with seven empty days

| Field | Value |
| ----- | ----- |
| Priority | P1 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | - |
| Test-design row | P0 component / P2 empty days (INV-3) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. Device date is inside 28 Dec 2026 – 3 Jan 2027.

**Steps:**

1. Launch the app from a cold start.
2. Wait for the week screen.

**Expected result:**

- Header shows `2026 · Week 53` and `28 Dec – 3 Jan`.
- Seven days, Monday to Sunday, each reads `Nothing planned · tap to add`.
- The hint `Tap a day to plan a meal` is visible.
- No error message and no meal card.

**Automated counterpart:** `mobile-app/__tests__/App.test.tsx:15`

---

### TC-MOB-002: Step across the year boundary and back

| Field | Value |
| ----- | ----- |
| Priority | P1 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-02](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-02-p1-week-navigation) |
| Risks | - |
| Test-design row | P1 week math (UI part) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Press `Next week`.
2. Read the header and the day list.
3. Press `Previous week`.

**Expected result:**

- After Next: header shows `2027 · Week 1` and `4 Jan – 10 Jan`; seven days, all empty.
- After Previous: header shows `2026 · Week 53` again.
- The week is reached by stepping, not hard-coded (the app opened on the current week).

**Automated counterpart:** `App.test.tsx:23`; `backend/src/domain/week.test.ts:5,11,20`

---

### TC-MOB-003: Tapping an empty day preselects it in the add sheet

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | - |
| Test-design row | P2 empty days (INV-3) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Tap the `Tuesday 29 Dec` row (`nothing planned. Add a meal`).
2. Choose the recipe `Pompoenrisotto met pecorino`.

**Expected result:**

- The add sheet opens with Tuesday already chosen and the button reads `Add to Tuesday`.

**Automated counterpart:** `App.test.tsx:47`

---

### TC-MOB-004: A failed week step shows an error and recovers with Retry

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual (needs BFF stopped) |
| Requirements | [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves), [E01-REQ-02](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-02-p1-week-navigation) |
| Risks | - |
| Test-design row | P0 component: failed week step |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Stop the BFF process.
2. Press `Next week`.
3. Observe the screen.
4. Start the BFF again.
5. Press `Retry`.

**Expected result:**

- After step 2: `⚠ Couldn't load your plan. Try again` and a `Retry` button; no stale `2026 · Week 53` header over the error; nothing shown as planned.
- After Retry: `2027 · Week 1` (the week stepped to, not the old one) loads with seven empty days.

**Automated counterpart:** `App.test.tsx:136`

---

