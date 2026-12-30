---
tracker_id: ""
id: 2
type: story
title: "US-26 Scaled shopping list"
parent: "epic-productise"
covers: ["REQ-14.1", "REQ-14.2", "REQ-14.7"]
okrs: []
invariants: ["INV-6", "INV-18", "INV-29"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-26 Scaled shopping list

## Description

As Xtra app user (planner), I get a shopping list of all meals planned in the week, with each amount scaled in proportion to the number of people against the recipe yield, so that I buy the right amount without calculating. Priority in the workbook: Must have.

## Requirements

- **REQ-14.1 — Week shopping list:** The system shall build a shopping list with the ingredients of the chosen meals of the week only; proposed meals stay off the list.
- **REQ-14.2 — Scale by people:** The system shall scale each ingredient amount in proportion to the number of people against the recipe yield.
- **REQ-14.7 — Recipe unchanged:** WHEN amounts are scaled, the system shall leave the catalogue recipe unchanged.

## Invariants & Boundaries

- Binding invariants: `INV-6` (Recipes stay unchanged)
- `INV-18` (Scaling)
- `INV-29` (List contents)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-53 (REQ-14.1) | Shopping list | The shopping list contains the ingredients of every meal planned in the week and nothing from other weeks. | Automated test at the public interface, or live app check with demo data |
| TC-MP-54 (REQ-14.2) | Shopping list | For Pompoenrisotto met pecorino (4 personen) planned for 8 people, '300 g arborio- of carnarolirijst' becomes 600 g on the list. | Automated test at the public interface, or live app check with demo data |
| TC-MP-55 (REQ-14.7) | Shopping list | After scaling, the catalogue recipe still shows its original amounts and yield. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-53: The shopping list contains the ingredients of every meal planned in the week and nothing from other weeks. AC-MP-54: For Pompoenrisotto met pecorino (4 personen) planned for 8 people, '300 g arborio- of carnarolirijst' becomes 600 g on the list. AC-MP-55: After scaling, the catalogue recipe still shows its original amounts and yield.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-26)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers to the Analyst (U-P9): only chosen meals go on the shopping list; solo meals are chosen from the start (INV-29). Status and approval unchanged. The verification table still uses the earlier wording and needs the QA owner to review.
