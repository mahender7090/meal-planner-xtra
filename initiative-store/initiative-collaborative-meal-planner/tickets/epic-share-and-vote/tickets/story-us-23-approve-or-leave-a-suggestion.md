---
tracker_id: ""
id: 11
type: story
title: "US-23 Approve or leave a suggestion"
parent: "epic-share-and-vote"
covers: ["REQ-11.3"]
okrs: []
invariants: ["INV-15", "INV-36"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [10]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-23 Approve or leave a suggestion

## Description

As Xtra app user (planner), I want to approve a suggestion or leave it unapproved, so that only meals I accept enter my plan. Priority in the workbook: Should have.

## Requirements

- **REQ-11.3 — Approve or leave:** The system shall let the planner approve a suggestion or leave it unapproved.

## Invariants & Boundaries

- Binding invariants: `INV-15` (Suggestions)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-36` (Suggestions): an approved suggestion becomes a proposed meal, the planner picks its slot, and may approve after the window closes

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-47 (REQ-11.3) | Suggestions (approval) | The planner can approve a suggestion and it then appears in the plan; a suggestion the planner does not approve never appears. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-47: The planner can approve a suggestion and it then appears in the plan; a suggestion the planner does not approve never appears.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-23)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-36. Status and approval unchanged.
