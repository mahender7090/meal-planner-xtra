---
tracker_id: ""
id: 11
type: story
title: "US-11 Propose candidate meals for a day"
parent: "epic-plan-and-propose"
covers: ["REQ-6.1", "REQ-6.2"]
okrs: []
invariants: ["INV-8", "INV-13"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-11 Propose candidate meals for a day

## Description

As Xtra app user (planner), I want to propose several candidate meals for one day from the catalogue, kept apart from the meal I have chosen, so that my household has real options to vote on and I know what is still open. Priority in the workbook: Must have.

## Requirements

- **REQ-6.1 — Propose candidates:** The system shall let the planner propose several candidate meals for one day from the catalogue.
- **REQ-6.2 — Proposed versus chosen:** The planner view shall show a proposed meal apart from a chosen meal.

## Invariants & Boundaries

- Binding invariants: `INV-8` (Catalogue recipes only)
- `INV-13` (Several meals per day)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-22 (REQ-6.1) | Propose meals | The planner can propose several catalogue recipes for one day as candidates, and cannot propose a recipe that is not in the catalogue. | Automated test at the public interface, or live app check with demo data |
| TC-MP-23 (REQ-6.2) | Propose meals | A proposed meal is shown apart from a chosen meal, and choosing a meal marks it as chosen. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-22: The planner can propose several catalogue recipes for one day as candidates, and cannot propose a recipe that is not in the catalogue. AC-MP-23: A proposed meal is shown apart from a chosen meal, and choosing a meal marks it as chosen.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-11)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
