---
tracker_id: ""
id: 4
type: story
title: "US-28 Merge units and round amounts"
parent: "epic-productise"
covers: ["REQ-14.5", "REQ-14.6"]
okrs: []
invariants: ["INV-18", "INV-26", "INV-32", "INV-33"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-28 Merge units and round amounts

## Description

As Xtra app user (planner), I want the same units to be merged across recipes, grams with grams and litres with litres, with amounts shown rounded to one decimal, so that each ingredient appears once and the list is easy to read. Priority in the workbook: Must have.

## Requirements

- **REQ-14.5 — Merge units:** The system shall merge the same units across recipes, grams with grams and litres with litres.
- **REQ-14.5 — Merge by product (INV-26):** The system shall merge ingredient lines that match the same mock product, and IF a line matches no product, THEN the system shall keep it as a separate line and mark it 'no product found'.
- **REQ-14.6 — One decimal:** The system shall show amounts rounded to one decimal.

## Invariants & Boundaries

- Binding invariants: `INV-18` (Scaling)
- `INV-26` (Merge by product)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-32` (Rounding): countable lines round up to whole units, merge before rounding, half up to one decimal, packs from the exact amount
- `INV-33` (Matching and units): matching and unit-family rules; 'to taste' lines stay on the list, never merge, never go to the basket

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-58 (REQ-14.5) | List merge and rounding | When two planned recipes need an ingredient in the same unit, the list shows one line with the summed amount (grams with grams, litres with litres). | Automated test at the public interface, or live app check with demo data |
| TC-MP-59 (REQ-14.6) | List merge and rounding | Amounts on the list are shown rounded to one decimal. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-58: When two planned recipes need an ingredient in the same unit, the list shows one line with the summed amount (grams with grams, litres with litres). AC-MP-59: Amounts on the list are shown rounded to one decimal.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-28)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers (pm-answers-to-architect-questions.md): Q17 answered: lines that match the same mock product merge, and an unmatched line stays separate (INV-26). Status and approval unchanged.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-32, INV-33. Status and approval unchanged.
