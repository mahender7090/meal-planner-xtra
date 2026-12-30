---
tracker_id: ""
id: 8
type: story
title: "US-20 Close voting early or choose alone"
parent: "epic-share-and-vote"
covers: ["REQ-10.4", "REQ-10.5"]
okrs: []
invariants: ["INV-3", "INV-24", "INV-35"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-20 Close voting early or choose alone

## Description

As Xtra app user (planner), I want to close voting early by deciding, and to choose a meal alone when nobody votes within the window, so that I do not have to wait the full hour and silence never blocks the plan. Priority in the workbook: Must have.

## Requirements

- **REQ-10.4 — Decide closes voting:** WHEN the planner decides on a proposed meal, the system shall close voting for the whole plan.
- **REQ-10.5 — Choose alone:** IF nobody votes within the vote window, THEN the system shall let the planner choose a meal alone.

## Invariants & Boundaries

- Binding invariants: `INV-3` (Vote window)
- `INV-24` (Decision closes voting)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-35` (Votes and edits): votes freeze at close, are discarded on removal and kept on a move; other proposed meals of the day stay proposed

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-41 (REQ-10.4) | Close voting | When the planner decides before the hour is over, the vote window closes at once and later votes are not counted. | Automated test at the public interface, or live app check with demo data |
| TC-MP-42 (REQ-10.5) | Close voting | If nobody votes within the vote window, the planner can choose a meal without votes and the plan is not blocked. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-41: When the planner decides before the hour is over, the vote window closes at once and later votes are not counted. AC-MP-42: If nobody votes within the vote window, the planner can choose a meal without votes and the plan is not blocked.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-20)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers (pm-answers-to-architect-questions.md): Q15 answered: the planner's decision closes voting for the whole plan (INV-24). Status and approval unchanged.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-35. Status and approval unchanged.
