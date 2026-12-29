---
tracker_id: ""
id: 3
type: story
title: "US-03 Browse recipes and add a meal"
parent: "epic-plan-and-propose"
covers: ["REQ-2.1", "REQ-2.2"]
okrs: []
invariants: ["INV-7", "INV-8"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx", "initiative-store/spec-us-03-add-meal-backend.md"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-03 Browse recipes and add a meal

## Description

As Xtra app user (planner), I want to browse the supplied recipes and add one to a date inside the open week, so that the meal is planned for that day. Priority in the workbook: Must have.

## Requirements

- **REQ-2.1 — Browse recipes:** The system shall let the planner browse the supplied recipes by name and category.
- **REQ-2.2 — Add a meal:** WHEN the planner chooses a recipe and a date inside the open week, the system shall add that recipe to the plan on that date.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-8` (Catalogue recipes only)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-06 (REQ-2.1) | Schedule a meal | The recipe list shows the 11 recipes of the catalogue by name and category and no recipe from outside it (the pending Christmas buche is not listed). | Automated test at the public interface, or live app check with demo data |
| TC-MP-07 (REQ-2.2) | Schedule a meal | When the user picks Pompoenrisotto met pecorino for Tuesday 5 January 2027 in week 2027-W01, the week view shows that meal on Tuesday 5 January. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-06: The recipe list shows the 11 recipes of the catalogue by name and category and no recipe from outside it (the pending Christmas buche is not listed). AC-MP-07: When the user picks Pompoenrisotto met pecorino for Tuesday 5 January 2027 in week 2027-W01, the week view shows that meal on Tuesday 5 January.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-06: The recipe list shows only the catalogue recipes

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** The 11 recipes in exercise/data/recipes; the buche in the pending folder
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given the catalogue has 11 recipes
And the Christmas buche is a pending recipe, which is not in the catalogue
When I open the recipe list
Then I see 11 recipes
And each recipe shows its name and its category
And Pompoenrisotto met pecorino shows the category Hoofdgerecht
And the Christmas buche is not in the list
```

### TC-MP-07: A chosen recipe shows on its day

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given week 2027-W01 is open
When I choose Pompoenrisotto met pecorino for dinner on Tuesday 5 January 2027
And I save the meal
Then Tuesday 5 January lists Pompoenrisotto met pecorino under dinner
And no other day lists this new meal
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-03)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-03-add-meal-backend.md
- result — initiative-store/spec-us-03-add-meal-backend-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answer to the UX team (UX-Q1): the recipe chips (All recipes, Hapje, Voorgerecht, Hoofdgerecht, Dessert) are a filter by course only. The screen keeps the course filter and the meal slot (breakfast, lunch, dinner, chosen after the user picks a day) clearly separate. Status and approval unchanged.
