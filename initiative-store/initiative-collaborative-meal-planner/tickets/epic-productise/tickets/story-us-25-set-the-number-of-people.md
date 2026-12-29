---
tracker_id: ""
id: 1
type: story
title: "US-25 Set the number of people"
parent: "epic-productise"
covers: ["REQ-13.1", "REQ-13.2"]
okrs: []
invariants: ["INV-34"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: ["1.3"]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-25 Set the number of people

## Description

As Xtra app user (planner), I want to set the number of people who will eat and see the list update when I change it, so that the amounts fit my household and I can try other numbers without starting again. Priority in the workbook: Must have.

## Requirements

- **REQ-13.1 — Number of people:** The system shall let the planner set the number of people who will eat.
- **REQ-13.2 — List follows people:** WHEN the planner changes the number of people, the system shall update the shopping list.

## Invariants & Boundaries

- Binding invariants: none beyond the epic.
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-34` (People count): people count defaults to 4, accepts whole numbers 1 to 20, refuses invalid values

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-51 (REQ-13.1) | People count | The planner can set the number of people who will eat, and the list shows that number. | Automated test at the public interface, or live app check with demo data |
| TC-MP-52 (REQ-13.2) | People count | When the planner changes the number of people, the list updates and the amounts change. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-51: The planner can set the number of people who will eat, and the list shows that number. AC-MP-52: When the planner changes the number of people, the list updates and the amounts change.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-25)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-34. Status and approval unchanged.
