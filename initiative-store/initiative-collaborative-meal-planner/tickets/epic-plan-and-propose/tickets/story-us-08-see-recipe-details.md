---
tracker_id: ""
id: 8
type: story
title: "US-08 See recipe details"
parent: "epic-plan-and-propose"
covers: ["REQ-4.1", "REQ-4.2", "REQ-4.3"]
okrs: []
invariants: []
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-08 See recipe details

## Description

As Xtra app user (planner), I want to open a planned meal and see the recipe name, category, yield, ingredients and preparation steps, read from the catalogue when shown, so that I know what it takes to cook it. Priority in the workbook: Must have.

## Requirements

- **REQ-4.1 — Recipe summary:** WHEN the planner opens a planned meal, the system shall show the recipe name, category and yield.
- **REQ-4.2 — Ingredients and steps:** WHEN the planner opens a planned meal, the system shall show the ingredients and the preparation steps of the recipe.
- **REQ-4.3 — Read from catalogue:** The system shall read recipe details from the catalogue when they are shown and shall not copy them into the plan.

## Invariants & Boundaries

- Binding invariants: none beyond the epic.
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-15 (REQ-4.1) | Recipe details | Opening a planned meal shows the recipe's name, category and yield exactly as in the catalogue (for Pompoenrisotto met pecorino: Hoofdgerecht, 4 personen). | Automated test at the public interface, or live app check with demo data |
| TC-MP-16 (REQ-4.2) | Recipe details | Opening a planned meal shows all ingredients and all preparation steps of the recipe in order (for Pompoenrisotto met pecorino: 13 ingredients and 3 steps). | Automated test at the public interface, or live app check with demo data |
| TC-MP-17 (REQ-4.3) | Recipe details | The details are read from the catalogue when shown, and the saved plan holds only the recipe @id, with no ingredient list or steps. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-15: Opening a planned meal shows the recipe's name, category and yield exactly as in the catalogue (for Pompoenrisotto met pecorino: Hoofdgerecht, 4 personen). AC-MP-16: Opening a planned meal shows all ingredients and all preparation steps of the recipe in order (for Pompoenrisotto met pecorino: 13 ingredients and 3 steps). AC-MP-17: The details are read from the catalogue when shown, and the saved plan holds only the recipe @id, with no ingredient list or steps.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-08)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
