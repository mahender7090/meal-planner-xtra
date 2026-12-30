---
tracker_id: ""
id: 7
type: story
title: "US-19 Rank meals and show ties"
parent: "epic-share-and-vote"
covers: ["REQ-10.1", "REQ-10.2"]
okrs: []
invariants: ["INV-14", "INV-37"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [6]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-19 Rank meals and show ties

## Description

As Xtra app user (planner), I get meals to be ranked by yes votes minus no votes, and two meals with the same score shown as tied, so that I see what is most popular and know when the votes did not decide. Priority in the workbook: Must have.

## Requirements

- **REQ-10.1 — Rank by score:** The system shall rank meals by yes votes minus no votes.
- **REQ-10.2 — Show ties:** The system shall show two meals with the same score as tied.

## Invariants & Boundaries

- Binding invariants: `INV-14` (Popular)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-37` (Plan lifecycle): a plan stays shared after the link ends, can be shared again with a new link and window, ties show in proposal order, a link works for under 7 days

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-39 (REQ-10.1) | Popularity | Proposed meals are listed by yes votes minus no votes, highest first. | Automated test at the public interface, or live app check with demo data |
| TC-MP-40 (REQ-10.2) | Popularity | Two meals with the same score are shown as tied, and the choice is left to the planner. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-39: Proposed meals are listed by yes votes minus no votes, highest first. AC-MP-40: Two meals with the same score are shown as tied, and the choice is left to the planner.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-19)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-37. Status and approval unchanged.
