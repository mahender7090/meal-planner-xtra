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
refined: false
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

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-03)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-03-add-meal-backend.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
