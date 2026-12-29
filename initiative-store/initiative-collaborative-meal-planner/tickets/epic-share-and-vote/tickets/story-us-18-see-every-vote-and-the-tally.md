---
tracker_id: ""
id: 6
type: story
title: "US-18 See every vote and the tally"
parent: "epic-share-and-vote"
covers: ["REQ-9.1", "REQ-9.2"]
okrs: []
invariants: ["INV-4", "INV-14", "INV-16"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-18 See every vote and the tally

## Description

As Planner and voter, I want to see every vote on a day's proposed meals by voter name, and the tally for each meal, so that we all see what the household prefers. Priority in the workbook: Must have.

## Requirements

- **REQ-9.1 — See every vote:** The system shall show every vote on a day's proposed meals by voter name.
- **REQ-9.2 — See the tally:** The system shall show the tally for each proposed meal.

## Invariants & Boundaries

- Binding invariants: `INV-4` (Votes are visible)
- `INV-14` (Popular)
- `INV-16` (Link)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-37 (REQ-9.1) | Vote tally | Everyone who has the link can see every vote on a day's proposed meals, each shown with the voter's name. | Automated test at the public interface, or live app check with demo data |
| TC-MP-38 (REQ-9.2) | Vote tally | For each proposed meal the tally shows the yes votes, the no votes and the score. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-37: Everyone who has the link can see every vote on a day's proposed meals, each shown with the voter's name. AC-MP-38: For each proposed meal the tally shows the yes votes, the no votes and the score.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-18)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
