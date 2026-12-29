---
tracker_id: ""
id: 4
type: story
title: "US-16 Change a vote until the window closes"
parent: "epic-share-and-vote"
covers: ["REQ-8.4"]
okrs: []
invariants: ["INV-2"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-16 Change a vote until the window closes

## Description

As Voter (household member with the link), I want to change my vote until the vote window closes, so that I can change my mind. Priority in the workbook: Should have.

## Requirements

- **REQ-8.4 — Change a vote:** WHILE the vote window is open, the system shall let a voter change that voter's vote.

## Invariants & Boundaries

- Binding invariants: `INV-2` (One vote each)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-34 (REQ-8.4) | Voting (change vote) | While the vote window is open, a voter can change their vote and the tally shows the changed vote only. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-34: While the vote window is open, a voter can change their vote and the tally shows the changed vote only.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-16)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
