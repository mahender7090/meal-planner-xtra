---
tracker_id: ""
id: 10
type: story
title: "US-22 Suggest a meal into someone's plan"
parent: "epic-share-and-vote"
covers: ["REQ-11.1", "REQ-11.2"]
okrs: []
invariants: ["INV-15", "INV-36"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-22 Suggest a meal into someone's plan

## Description

As Xtra app user (not the planner), I want to suggest a meal into someone else's plan, appearing only after the planner approves it, so that I can help a household member plan. Priority in the workbook: Should have.

## Requirements

- **REQ-11.1 — Suggest a meal:** The system shall let a user who is not the planner suggest a meal into someone else's plan.
- **REQ-11.2 — Suggestion waits:** The system shall show a suggested meal in the plan only after the planner approves it.

## Invariants & Boundaries

- Binding invariants: `INV-15` (Suggestions)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-36` (Suggestions): an approved suggestion becomes a proposed meal, the planner picks its slot, and may approve after the window closes

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-45 (REQ-11.1) | Suggestions | A logged-in Xtra user who is not the planner can suggest a catalogue meal into someone else's plan. | Automated test at the public interface, or live app check with demo data |
| TC-MP-46 (REQ-11.2) | Suggestions | A suggested meal does not appear in the plan until the planner approves it. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-45: A logged-in Xtra user who is not the planner can suggest a catalogue meal into someone else's plan. AC-MP-46: A suggested meal does not appear in the plan until the planner approves it.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-22)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-36. Status and approval unchanged.
