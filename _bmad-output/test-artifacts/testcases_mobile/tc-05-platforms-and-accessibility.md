# Platforms and accessibility (TC-MOB-019 to TC-MOB-025)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-019: Android emulator: the week loads

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | R-005 |
| Test-design row | P2 Android emulator |
| Status | Not run |

**Preconditions:** Android emulator running; `npm run android`; BFF reachable from the emulator at `http://10.0.2.2:3000/api`.

**Steps:**

1. Launch the app on the emulator.
2. Read the week screen.

**Expected result:**

- The week loads with seven days; no network error.
- Header shows the current week.

---

### TC-MOB-020: Android emulator: schedule and restart persistence

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe), [E01-REQ-12](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-12-p0-persisted-plan) |
| Risks | R-005 |
| Test-design row | P2 Android emulator |
| Status | Not run |

**Preconditions:** As TC-MOB-019 passes.

**Steps:**

1. Schedule `Pompoenrisotto met pecorino` on Monday.
2. Force-stop the app from Settings, then launch it again.

**Expected result:**

- The meal is on Monday after relaunch.

---

### TC-MOB-021: Physical device: the week loads over the LAN

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | R-005 |
| Test-design row | P2 physical device |
| Status | Not run |

**Preconditions:** One physical device on the same network as the laptop. `DEV_MACHINE_LAN_URL` in `mobile-app/src/config.ts` is set to `http://<laptop LAN address>:3000/api` for this run only (do not commit it).

**Steps:**

1. Install and launch the app on the device.
2. Read the week screen.

**Expected result:**

- The week loads with seven days; no network error.

---

### TC-MOB-022: Physical device: schedule a meal

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) |
| Risks | R-005 |
| Test-design row | P2 physical device |
| Status | Not run |

**Preconditions:** As TC-MOB-021 passes.

**Steps:**

1. Schedule `Pompoenrisotto met pecorino` on Monday.

**Expected result:**

- `Added to Monday 28 Dec ✓` appears and the card shows on Monday.

---

### TC-MOB-023: VoiceOver reads the week

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (iOS, VoiceOver) |
| Requirements | [E01-REQ-01](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-01-p1-weekly-view) |
| Risks | R-006 |
| Test-design row | P2 screen-reader pass |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). VoiceOver on.

**Steps:**

1. Swipe through the week screen from the top.

**Expected result:**

- The week and date range are read.
- Each empty day is announced as nothing planned and as something you can tap to add a meal.
- Record the findings; the accessibility standard is UNKNOWN, so list defects, not a pass rate.

---

### TC-MOB-024: VoiceOver: schedule a recipe

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (iOS, VoiceOver) |
| Requirements | [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) |
| Risks | R-006 |
| Test-design row | P2 screen-reader pass |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). VoiceOver on.

**Steps:**

1. With VoiceOver only, open the recipe list, choose a recipe, choose Monday and add it.

**Expected result:**

- Every control (Add meal, recipe row, day choice, Add button) is reachable and has a spoken name.
- The confirmation and the new card are announced or can be found by swiping.

---

### TC-MOB-025: VoiceOver: a failure message is perceivable

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (iOS, VoiceOver, backend stopped) |
| Requirements | [E01-REQ-11](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-11-p0-no-false-saves) |
| Risks | R-006 |
| Test-design row | P2 screen-reader pass |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). VoiceOver on; backend stopped.

**Steps:**

1. Try to add a meal (as TC-MOB-011).

**Expected result:**

- The error `Couldn't save. Your plan hasn't changed.` is announced or reachable without sight.

---

