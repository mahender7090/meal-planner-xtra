---
tracker_id: ""
id: 10
type: story
title: "US-10 Move or remove a planned meal"
parent: "epic-plan-and-propose"
covers: ["REQ-5.1", "REQ-5.2", "REQ-5.3"]
okrs: []
invariants: ["INV-7", "INV-12"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-10 Move or remove a planned meal

## Description

As Xtra app user (planner), I want to move a planned meal to another day of the same week or remove it, changing only that entry, so that I can change my mind without damaging the rest of my plan. Priority in the workbook: Should have.

## Requirements

- **REQ-5.1 — Move a meal:** WHEN the planner moves a planned meal to another day of the same week, the system shall show the meal on the new day.
- **REQ-5.2 — Remove a meal:** WHEN the planner removes a planned meal, the system shall delete that planned entry.
- **REQ-5.3 — Change that entry only:** WHEN a meal is moved or removed, the system shall change only that entry and shall leave the recipe and the other planned meals unchanged.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-12` (Edits stay local)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-19 (REQ-5.1) | Change the plan | A planned meal can be moved to another day of the same week and then shows only on the new day. | Automated test at the public interface, or live app check with demo data |
| TC-MP-20 (REQ-5.2) | Change the plan | A planned meal can be removed and then no longer shows in the week. | Automated test at the public interface, or live app check with demo data |
| TC-MP-21 (REQ-5.3) | Change the plan | Moving or removing one meal leaves the recipe record and every other planned meal unchanged. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-19: A planned meal can be moved to another day of the same week and then shows only on the new day. AC-MP-20: A planned meal can be removed and then no longer shows in the week. AC-MP-21: Moving or removing one meal leaves the recipe record and every other planned meal unchanged.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-10)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
