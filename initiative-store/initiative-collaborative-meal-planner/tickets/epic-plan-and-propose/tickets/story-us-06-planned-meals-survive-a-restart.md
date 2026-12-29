---
tracker_id: ""
id: 6
type: story
title: "US-06 Planned meals survive a restart"
parent: "epic-plan-and-propose"
covers: ["REQ-3.1", "REQ-3.2"]
okrs: []
invariants: ["INV-11", "INV-19"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-06 Planned meals survive a restart

## Description

As Xtra app user (planner), I want to close the browser or app, reopen it in a normal window and see my saved meals on their saved dates, so that I can come back later and find my decisions. Priority in the workbook: Must have.

## Requirements

- **REQ-3.1 — Saved on its date:** WHEN the planner reopens a week, the system shall show each saved meal on its saved date.
- **REQ-3.2 — Survives restart:** The system shall keep the plan after the browser or app is fully closed and reopened in a normal window.

## Invariants & Boundaries

- Binding invariants: `INV-11` (Saved means saved)
- `INV-19` (Brief working rules)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-12 (REQ-3.1) | Saved plan | After a meal is saved and the same week is reopened, the meal appears on its saved date. | Automated test at the public interface, or live app check with demo data |
| TC-MP-13 (REQ-3.2) | Saved plan | After the browser or app is fully closed and reopened in a normal window at the same address, the saved meals are still on their saved dates. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-12: After a meal is saved and the same week is reopened, the meal appears on its saved date. AC-MP-13: After the browser or app is fully closed and reopened in a normal window at the same address, the saved meals are still on their saved dates.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-12: A saved meal is on its date when the week is opened again

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
When I open week 2027-W02
And I go back to week 2027-W01
Then dinner on Tuesday 5 January lists Pompoenrisotto met pecorino
And no other day lists this meal
```

### TC-MP-13: Saved meals stay after a restart of the browser

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Marmercake met chocoladeglazuur (libelle-lekker-14473); a normal window, not a private window
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: backend/planning/test/planning.test.ts (the meals stay after a restart of the backend). The restart of the browser is not tested.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
And Marmercake met chocoladeglazuur is planned for lunch on Sunday 10 January 2027
When I close all windows of the browser
And I open the browser again in a normal window, at the same address
And I open week 2027-W01
Then dinner on Tuesday 5 January lists Pompoenrisotto met pecorino
And lunch on Sunday 10 January lists Marmercake met chocoladeglazuur
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-06)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-03-add-meal-backend.md
- result — initiative-store/spec-us-03-add-meal-backend-result.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
