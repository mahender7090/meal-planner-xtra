---
tracker_id: ""
id: 7
type: story
title: "US-07 Tell the user when saving fails"
parent: "epic-plan-and-propose"
covers: ["REQ-3.3"]
okrs: []
invariants: ["INV-11"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-07 Tell the user when saving fails

## Description

As Xtra app user (planner), I want to be told when saving fails, and the meal not to be shown as saved, so that I never believe a meal is planned when it is not. Priority in the workbook: Must have.

## Requirements

- **REQ-3.3 — Save failure:** IF saving fails, THEN the system shall tell the planner and shall not show the meal as saved.

## Invariants & Boundaries

- Binding invariants: `INV-11` (Saved means saved)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-14 (REQ-3.3) | Saved plan (save failure) | If saving fails, the planner does not show the meal as saved, tells the user the save failed and keeps the last saved plan. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-14: If saving fails, the planner does not show the meal as saved, tells the user the save failed and keeps the last saved plan.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-14: A failed save is reported and the plan stays the same

- **Type:** Negative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts. The test locks the database file to make the save fail. A tester needs a developer to do the same.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
And the system cannot store new meals
When I add Hindestoofpot met vijgen en chocolade to dinner on Wednesday 6 January 2027
Then I see a message that the meal is not saved
And Wednesday 6 January does not list Hindestoofpot met vijgen en chocolade
And dinner on Tuesday 5 January still lists Pompoenrisotto met pecorino
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-07)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-03-add-meal-backend.md
- result — initiative-store/spec-us-03-add-meal-backend-result.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
