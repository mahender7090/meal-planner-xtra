---
tracker_id: ""
id: 3
type: story
title: "US-33 Household journey end to end"
parent: "epic-list-to-basket"
covers: ["REQ-17.2"]
okrs: []
invariants: ["INV-29", "INV-30"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2, "epic-share-and-vote"]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-33 Household journey end to end

## Description

As Product Owner, I get one full household run to pass: plan, propose, share, vote, decide, productise, send to the basket stub, so that I know the shared journey works as a whole. Priority in the workbook: Should have.

## Requirements

- **REQ-17.2 — Household run passes:** One full household run shall pass: plan, propose, share, vote, decide, productise, send to the basket stub.

## Invariants & Boundaries

- Binding invariants: `INV-29` (List contents)
- `INV-30` (Basket coverage)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-66 (REQ-17.2) | End-to-end | One full household run passes: create a plan, propose meals, share the link, two voters vote, the planner decides, then productises and sends the list to the basket stub. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-66: One full household run passes: create a plan, propose meals, share the link, two voters vote, the planner decides, then productises and sends the list to the basket stub.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-list-to-basket/epic-list-to-basket.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-33)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers to the Analyst (U-P9 and U-P4): only chosen meals reach the list (INV-29), and lines that cannot go to the basket stay on the list (INV-30). Status and approval unchanged. The verification table still uses the earlier wording and needs the QA owner to review.
