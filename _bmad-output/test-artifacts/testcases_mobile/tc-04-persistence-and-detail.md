# Persistence and recipe detail (TC-MOB-015 to TC-MOB-018)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-015: Quit and relaunch: the meal is on the same day

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-12](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-12-p0-persisted-plan) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 4 |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Pompoenrisotto scheduled on Monday (TC-MOB-005).

**Steps:**

1. Fully quit the app (swipe it away; do not just background it).
2. Launch it again.
3. Read the week.

**Expected result:**

- The app opens on `2026 · Week 53`.
- Monday 28 Dec shows the same Pompoenrisotto card; the other six days are empty.
- No meal is lost or duplicated.

**Automated counterpart:** `App.test.tsx:195` (remount against a fake API); `routes.test.ts:66` (database reopen)

**Note:** This is the real-app check that the automated tests only simulate (risk R-004).

---

### TC-MOB-016: Restart the backend only: the plan is still there

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-12](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-12-p0-persisted-plan) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 4 (storage side) |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). A meal is scheduled on Monday.

**Steps:**

1. Stop the backend. Start it again with the same database file.
2. In the app, step to the next week and back (forces a reload).
3. Read Monday.

**Expected result:**

- Monday shows the same card, same recipe.
- No error is shown.

**Automated counterpart:** `routes.test.ts:66`

---

### TC-MOB-017: Open a planned meal: live recipe detail

| Field | Value |
| ----- | ----- |
| Priority | P0 |
| Level | E2E |
| Type | Manual |
| Requirements | [E01-REQ-13](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-13-p1-recipe-detail-lookup) |
| Risks | R-004 |
| Test-design row | P0 E2E scenario 5 |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Pompoenrisotto scheduled on Monday.

**Steps:**

1. Tap the Monday card.
2. Read the detail screen.
3. Press `Back`.

**Expected result:**

- The detail shows name, `Hoofdgerecht · 4 personen`, ingredients (e.g. `• 1 pompoen`) and numbered steps (e.g. `1. Kook.`).
- A chip reads `Planned for Monday 28 Dec`.
- `Add to day` is not shown.
- Back returns to the week.

**Automated counterpart:** `App.test.tsx:171`; `routes.test.ts:24,85`

---

### TC-MOB-018: A planned meal whose recipe left the catalogue

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (needs catalogue edit) |
| Requirements | [E01-REQ-13](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-13-p1-recipe-detail-lookup) |
| Risks | - |
| Test-design row | P2 recipe left the catalogue |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Pompoenrisotto scheduled on Tuesday. Work on a copy of the recipes folder (`cp -R initiative-store/exercise/data/recipes /tmp/recipes-copy`) and never edit the originals.

**Steps:**

1. Stop the backend. Delete `pompoenrisotto-met-pecorino.recipe.jsonld` from the copy.
2. Start the backend with `RECIPES_DIR=/tmp/recipes-copy`.
3. Reload the week and tap the Tuesday card (it reads `recipe unavailable`).

**Expected result:**

- The detail shows `This recipe isn't available` with a `Back` button.
- Back returns to the week; the planned meal is still there.

**Automated counterpart:** `App.test.tsx:184`; `routes.test.ts:95`

---

