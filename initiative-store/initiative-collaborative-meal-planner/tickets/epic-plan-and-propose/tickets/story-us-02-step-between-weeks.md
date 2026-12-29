---
tracker_id: ""
id: 2
type: story
title: "US-02 Step between weeks"
parent: "epic-plan-and-propose"
covers: ["REQ-1.3", "REQ-1.4"]
okrs: []
invariants: ["INV-7", "INV-19", "INV-20"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-02 Step between weeks

## Description

As Xtra app user (planner), I want to step to the previous and the next week, each week identified by its ISO year-week, so that I can reach any week, including the demo week of 4 January 2027, and New Year weeks land correctly. Priority in the workbook: Must have.

## Requirements

- **REQ-1.3 — Step between weeks:** WHEN the planner chooses previous or next week, the system shall show that week.
- **REQ-1.4 — ISO week identity:** The system shall identify each week by its ISO year-week, so that 1 to 3 January 2027 belong to week 2026-W53.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-19` (Brief working rules)
- `INV-20` (A plan is one week)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-04 (REQ-1.3) | Week stepping | The user can step to the previous week and to the next week, and each step shows that week's days and meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-05 (REQ-1.4) | Week stepping | Weeks are identified by ISO year-week: 1, 2 and 3 January 2027 are shown in week 2026-W53, and 4 January 2027 opens week 2027-W01. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-04: The user can step to the previous week and to the next week, and each step shows that week's days and meals. AC-MP-05: Weeks are identified by ISO year-week: 1, 2 and 3 January 2027 are shown in week 2026-W53, and 4 January 2027 opens week 2027-W01.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-02)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
