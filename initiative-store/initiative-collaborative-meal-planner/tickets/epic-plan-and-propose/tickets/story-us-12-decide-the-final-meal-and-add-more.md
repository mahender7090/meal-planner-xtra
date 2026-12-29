---
tracker_id: ""
id: 12
type: story
title: "US-12 Decide the final meal and add more"
parent: "epic-plan-and-propose"
covers: ["REQ-10.3", "REQ-10.6"]
okrs: []
invariants: ["INV-1", "INV-13"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [11]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-12 Decide the final meal and add more

## Description

As Xtra app user (planner), I want to choose the final meal for a day whatever the votes are, and to add more meals to that day myself, so that I keep the final decision and can fill a day with more than one meal. Priority in the workbook: Must have.

## Requirements

- **REQ-10.3 — Planner decides:** The system shall let the planner choose the final meal for a day whatever the votes are.
- **REQ-10.6 — One winner, more meals:** The system shall let a day's vote pick one winner, and shall let the planner add more meals to that day.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Votes advise)
- `INV-13` (Several meals per day)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-24 (REQ-10.3) | Planner decides | The planner can choose any meal for a day whatever its votes are, including a meal with a lower score than another. | Automated test at the public interface, or live app check with demo data |
| TC-MP-25 (REQ-10.6) | Planner decides | After a day's vote picks one winner, the planner can add more meals to the same day. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-24: The planner can choose any meal for a day whatever its votes are, including a meal with a lower score than another. AC-MP-25: After a day's vote picks one winner, the planner can add more meals to the same day.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-12)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
