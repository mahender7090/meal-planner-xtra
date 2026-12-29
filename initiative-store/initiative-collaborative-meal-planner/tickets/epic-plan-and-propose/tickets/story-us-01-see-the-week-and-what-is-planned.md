---
tracker_id: ""
id: 1
type: story
title: "US-01 See the week and what is planned"
parent: "epic-plan-and-propose"
covers: ["REQ-1.1", "REQ-1.2", "REQ-1.5"]
okrs: []
invariants: ["INV-7", "INV-9", "INV-19"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx", "initiative-store/spec-us-01-week-view-backend.md"]
after: []
assignee: ""
refined: false
hitl: false
risk: low
---

# US-01 See the week and what is planned

## Description

As Xtra app user (planner), I want to open the planner on the week that contains today and see its seven days, Monday to Sunday, each with its planned meals, empty days shown as empty, so that I see at a glance what is planned and what still needs a meal. Priority in the workbook: Must have.

## Requirements

- **REQ-1.1 — Seven-day week:** The planner view shall show the seven days of the selected week, Monday to Sunday, each with its planned meals.
- **REQ-1.2 — Opens on today's week:** WHEN the planner opens, the system shall show the week that contains today in the Europe/Brussels time zone.
- **REQ-1.5 — Empty days:** The planner view shall show a day with no meal as empty.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-9` (Empty days)
- `INV-19` (Brief working rules)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-01 (REQ-1.1) | Week view | The week view shows exactly seven days, Monday to Sunday, of the open week, and each day lists its planned meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-02 (REQ-1.2) | Week view | On first open the planner shows the week that contains today, read from the device clock in the Europe/Brussels time zone (for example, on Thursday 7 January 2027 it opens week 2027-W01, 4 to 10 January). | Automated test at the public interface, or live app check with demo data |
| TC-MP-03 (REQ-1.5) | Week view | A day with no planned meal is shown as an empty day, and a plan with one meal on one day can be saved. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-01: The week view shows exactly seven days, Monday to Sunday, of the open week, and each day lists its planned meals. AC-MP-02: On first open the planner shows the week that contains today, read from the device clock in the Europe/Brussels time zone (for example, on Thursday 7 January 2027 it opens week 2027-W01, 4 to 10 January). AC-MP-03: A day with no planned meal is shown as an empty day, and a plan with one meal on one day can be saved.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-01)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-01-week-view-backend.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
