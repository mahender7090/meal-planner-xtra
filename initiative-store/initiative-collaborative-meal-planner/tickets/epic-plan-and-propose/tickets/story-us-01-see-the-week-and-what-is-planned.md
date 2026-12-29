---
tracker_id: ""
id: 1
type: story
title: "US-01 See the week and what is planned"
parent: "epic-plan-and-propose"
covers: ["REQ-1.1", "REQ-1.2", "REQ-1.5"]
okrs: []
invariants: ["INV-7", "INV-9", "INV-19"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx", "initiative-store/spec-us-01-week-view-backend.md"]
after: []
assignee: ""
refined: false
hitl: false
risk: low
---

# US-01 See the week and what is planned

## Description

As Xtra app user (planner), I want to open the planner on the week that contains today and see its seven days, Monday to Sunday, each with its planned meals, empty days shown as empty, so that I see at a glance what is planned and what still needs a meal. Priority in the workbook: Must have.

## Requirements

- **REQ-1.1 — Seven-day week:** The planner view shall show the seven days of the selected week, Monday to Sunday, each with its planned meals.
- **REQ-1.2 — Opens on today's week:** WHEN the planner opens, the system shall show the week that contains today in the Europe/Brussels time zone.
- **REQ-1.5 — Empty days:** The planner view shall show a day with no meal as empty.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-9` (Empty days)
- `INV-19` (Brief working rules)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-01 (REQ-1.1) | Week view | The week view shows exactly seven days, Monday to Sunday, of the open week, and each day lists its planned meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-02 (REQ-1.2) | Week view | On first open the planner shows the week that contains today, read from the device clock in the Europe/Brussels time zone (for example, on Thursday 7 January 2027 it opens week 2027-W01, 4 to 10 January). | Automated test at the public interface, or live app check with demo data |
| TC-MP-03 (REQ-1.5) | Week view | A day with no planned meal is shown as an empty day, and a plan with one meal on one day can be saved. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-01: The week view shows exactly seven days, Monday to Sunday, of the open week, and each day lists its planned meals. AC-MP-02: On first open the planner shows the week that contains today, read from the device clock in the Europe/Brussels time zone (for example, on Thursday 7 January 2027 it opens week 2027-W01, 4 to 10 January). AC-MP-03: A day with no planned meal is shown as an empty day, and a plan with one meal on one day can be saved.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-01: The open week shows seven days with their meals

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Marmercake met chocoladeglazuur (libelle-lekker-14473)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/week-view.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
And Marmercake met chocoladeglazuur is planned for lunch on Sunday 10 January 2027
When I open week 2027-W01
Then I see exactly seven days, from Monday 4 January to Sunday 10 January 2027
And Tuesday 5 January lists Pompoenrisotto met pecorino under dinner
And Sunday 10 January lists Marmercake met chocoladeglazuur under lunch
And the other five days list no meal
```

### TC-MP-02: The planner opens on the week of today

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Device clock: 7 January 2027, 12:00, Europe/Brussels
- **Notes:** Blocked: the screen does not exist yet (waits for UX). Only the calculation of the week from a moment passes in automated tests: backend/shared/test/week.test.ts. Reading the device clock is not tested.

```gherkin
Given the clock of my device shows Thursday 7 January 2027, 12:00, Brussels time
When I open the planner for the first time
Then I see week 2027-W01, from Monday 4 January to Sunday 10 January 2027
```

### TC-MP-03: Days without a meal are shown as empty days

- **Type:** Edge
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/week-view.test.ts and bff/test/add-meal.test.ts.

```gherkin
Given week 2027-W01 has no planned meals
When I add Pompoenrisotto met pecorino to dinner on Wednesday 6 January 2027
Then the meal is saved
And Wednesday 6 January lists Pompoenrisotto met pecorino under dinner
And the other six days are shown as empty days
And I see no error message
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-01)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-01-week-view-backend.md
- result — initiative-store/spec-us-01-week-view-backend-result.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
