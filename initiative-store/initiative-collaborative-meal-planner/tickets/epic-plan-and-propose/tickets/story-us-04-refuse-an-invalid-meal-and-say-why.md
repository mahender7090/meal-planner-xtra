---
tracker_id: ""
id: 4
type: story
title: "US-04 Refuse an invalid meal and say why"
parent: "epic-plan-and-propose"
covers: ["REQ-2.3"]
okrs: []
invariants: ["INV-8"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx", "initiative-store/spec-us-03-add-meal-backend.md"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-04 Refuse an invalid meal and say why

## Description

As Xtra app user (planner), I want to be told when the recipe is not in the catalogue or the date is outside the week, and nothing to be saved, so that I know why the meal was not added. Priority in the workbook: Must have.

## Requirements

- **REQ-2.3 — Refuse invalid meal:** IF the recipe is not in the catalogue or the date is outside the open week, THEN the system shall save nothing and tell the planner why.

## Invariants & Boundaries

- Binding invariants: `INV-8` (Catalogue recipes only)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-08 (REQ-2.3) | Schedule a meal (invalid input) | If the selected recipe is not in the catalogue, the planner saves nothing and tells the user why. | Automated test at the public interface, or live app check with demo data |
| TC-MP-09 (REQ-2.3) | Schedule a meal (invalid input) | If the chosen date is outside the open week (for example Monday 11 January 2027 in week 2027-W01), the planner saves nothing, tells the user why and leaves the week unchanged. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-08: If the selected recipe is not in the catalogue, the planner saves nothing and tells the user why. AC-MP-09: If the chosen date is outside the open week (for example Monday 11 January 2027 in week 2027-W01), the planner saves nothing, tells the user why and leaves the week unchanged.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-04)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-03-add-meal-backend.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
