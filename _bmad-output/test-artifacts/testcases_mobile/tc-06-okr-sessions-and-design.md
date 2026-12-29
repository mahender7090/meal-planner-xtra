# OKR sessions and design conformance (TC-MOB-026 to TC-MOB-029)

Part of the mobile test cases for Epic 1 (Weekly Planner). Index and setup: [README](README.md). Traceability: [matrix](../trace/traceability-matrix-epic-meal-planner--e1.md). Test design: [plan](../test-design/test-design-epic-1.md).

### TC-MOB-026: OKR-1: first-use scheduling session

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (moderated) |
| Requirements | [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) |
| Risks | R-003 |
| Test-design row | P2 OKR-1 session |
| Status | Not run |

**Preconditions:** A first-time participant who has not seen the app; a moderator with a timer; fresh database; the week screen is open.

**Steps:**

1. Ask: schedule three meals on three different days. Say nothing more.
2. Start the timer on the first touch; stop when the third meal shows.
3. Note any help given or confusion.

**Expected result:**

- Count the participant as a pass only if three meals sit on three different days within 3 minutes, unaided.
- Record seconds, help given and errors.
- Target (OKR-1): Passable 6/10, Good 8/10 over the participants run.

---

### TC-MOB-027: OKR-2: retrieval session

| Field | Value |
| ----- | ----- |
| Priority | P2 |
| Level | E2E |
| Type | Manual (moderated) |
| Requirements | [E01-REQ-12](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-12-p0-persisted-plan) |
| Risks | R-003 |
| Test-design row | P2 OKR-2 session |
| Status | Not run |

**Preconditions:** A plan with meals on at least three days; the app fully closed.

**Steps:**

1. Ask the participant to open the app and tell you what is planned on a day you name (change the day each time).
2. Time from launch to the correct answer.

**Expected result:**

- Pass: correct answer within 30 seconds.
- Target (OKR-2): Passable 7/10, Good 9/10.

---

### TC-MOB-028: Planned-for chip and screens follow EXPERIENCE.md

| Field | Value |
| ----- | ----- |
| Priority | P3 |
| Level | E2E |
| Type | Manual (design review) |
| Requirements | [E01-REQ-13](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-13-p1-recipe-detail-lookup) |
| Risks | R-007 |
| Test-design row | P3 design conformance |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan). Pompoenrisotto scheduled on Monday. `EXPERIENCE.md` and `DESIGN.md` open.

**Steps:**

1. Open the planned meal and compare the `Planned for <day>` chip with `EXPERIENCE.md`.
2. Compare the week, recipes and sheet screens with `DESIGN.md`.

**Expected result:**

- List each difference with a screenshot. Colour, spacing and text must match the documents.

---

### TC-MOB-029: Confirmation text and category chips

| Field | Value |
| ----- | ----- |
| Priority | P3 |
| Level | E2E |
| Type | Manual (design review) |
| Requirements | [E01-REQ-03](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-03-p2-browse-catalogue), [E01-REQ-04](../trace/traceability-matrix-epic-meal-planner--e1.md#e01-req-04-p1-schedule-a-recipe) |
| Risks | R-007 |
| Test-design row | P3 design conformance; hard-coded category chips |
| Status | Not run |

**Preconditions:** Backend, BFF and app running (see README). Fresh database. The app is on week 2026-W53 (28 Dec – 3 Jan).

**Steps:**

1. Schedule any recipe on Monday and read the confirmation.
2. Compare the category chips with the categories present in the 11 recipes.

**Expected result:**

- Confirmation reads `Added to Monday 28 Dec ✓` (day and date match the choice).
- The chips cover exactly the categories in the catalogue (Hapje, Voorgerecht, Hoofdgerecht, Dessert) and nothing else.

---

