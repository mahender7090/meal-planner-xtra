---
tracker_id: ""
id: 5
type: story
title: "US-17 Late votes and voter limits"
parent: "epic-share-and-vote"
covers: ["REQ-8.5", "REQ-8.6"]
okrs: []
invariants: ["INV-3", "INV-5"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: medium
---

# US-17 Late votes and voter limits

## Description

As Voter (household member with the link), I want to be told that voting has closed when I vote after the window, and to be able to vote only, not add, suggest or productise, so that I do not think a late vote counted, and a link holder cannot change the plan. Priority in the workbook: Must have.

## Requirements

- **REQ-8.5 — Voting closed:** IF a voter votes after the vote window, THEN the system shall refuse the vote and tell the voter that voting has closed.
- **REQ-8.6 — Voter only votes:** The system shall let a voter vote only, and shall not let a voter add, suggest or productise.

## Invariants & Boundaries

- Binding invariants: `INV-3` (Vote window)
- `INV-5` (Voters only vote)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-35 (REQ-8.5) | Voting (limits) | When a voter votes after the window has closed, the vote is not counted and the voter is told that voting has closed. | Automated test at the public interface, or live app check with demo data |
| TC-MP-36 (REQ-8.6) | Voting (limits) | A person with the link and no account cannot add, suggest or productise; only voting is offered. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-35: When a voter votes after the window has closed, the vote is not counted and the voter is told that voting has closed. AC-MP-36: A person with the link and no account cannot add, suggest or productise; only voting is offered.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-17)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
