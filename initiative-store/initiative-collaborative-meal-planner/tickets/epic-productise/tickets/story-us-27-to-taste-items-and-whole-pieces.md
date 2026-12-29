---
tracker_id: ""
id: 3
type: story
title: "US-27 To-taste items and whole pieces"
parent: "epic-productise"
covers: ["REQ-14.3", "REQ-14.4"]
okrs: []
invariants: ["INV-18", "INV-25", "INV-33"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-27 To-taste items and whole pieces

## Description

As Xtra app user (planner), I get an ingredient without a quantity to stay 'to taste', and a recipe yielded in pieces to scale in proportion and round up to whole pieces, so that I am not shown invented amounts and never plan half a piece. Priority in the workbook: Must have.

## Requirements

- **REQ-14.3 — To taste:** The system shall keep an ingredient without a quantity as 'to taste' and shall not scale it.
- **REQ-14.4 — Whole pieces:** The system shall scale a recipe yielded in pieces by pieces per person (the yield divided by the recipe's persons), and where the recipe states no persons, shall use the people count as a multiplier of the recipe, rounded up to whole pieces.

## Invariants & Boundaries

- Binding invariants: `INV-18` (Scaling)
- `INV-25` (Piece yields)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-33` (Matching and units): matching and unit-family rules; 'to taste' lines stay on the list, never merge, never go to the basket

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-56 (REQ-14.3) | Scaling rules | An ingredient without a quantity, such as 'peper', stays as 'to taste' and is not scaled. | Automated test at the public interface, or live app check with demo data |
| TC-MP-57 (REQ-14.4) | Scaling rules | For a recipe yielded in pieces (for example '6 stuks'), a scaled amount is proportional and rounded up to a whole piece: 1.5 pieces is shown as 2. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-56: An ingredient without a quantity, such as 'peper', stays as 'to taste' and is not scaled. AC-MP-57: For a recipe yielded in pieces (for example '6 stuks'), a scaled amount is proportional and rounded up to a whole piece: 1.5 pieces is shown as 2.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-27)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers (pm-answers-to-architect-questions.md): Q16 answered: piece yields scale by pieces per person, with the people count as the fallback (INV-25). Status and approval unchanged.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-33. Status and approval unchanged. INV-25 was reworded in the PRD: a recipe yielded in pieces without persons is not scaled by the people count; the planner sets batches (default 1). REQ-14.4 and TC-MP-57 still carry the earlier wording and need the PM/QA to confirm which applies.
- Decision: PM answered U-P1 (Rik, 2026-12-29, default, to review): a piece-yield recipe without persons is not scaled by the people count; the planner sets batches (default 1), INV-25. REQ-14.4 and TC-MP-57 still need QA to align with this. Status and approval unchanged.
