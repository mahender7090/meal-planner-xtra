---
tracker_id: ""
id: 5
type: story
title: "US-29 Match items to mock products"
parent: "epic-productise"
covers: ["REQ-15.1", "REQ-15.2", "REQ-15.4"]
okrs: []
invariants: ["INV-22", "INV-26", "INV-33"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-29 Match items to mock products

## Description

As Xtra app user (planner), I get each list item matched to a product from a mock product catalogue by ingredient name, using the Dutch names, and an item with no matching product to stay on the list marked 'no product found', so that the list can become a basket. Priority in the workbook: Must have.

## Requirements

- **REQ-15.1 — Match to product:** The system shall match each list item to a product from a mock product catalogue by ingredient name.
- **REQ-15.2 — Dutch catalogue names:** The mock product catalogue shall use the Dutch ingredient names.
- **REQ-15.4 — No product found:** IF a list item has no matching product, THEN the system shall keep it on the list marked 'no product found', shall not send it to the basket, and shall tell the user.

## Invariants & Boundaries

- Binding invariants: `INV-22` (List language)
- `INV-26` (Merge by product)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-33` (Matching and units): matching and unit-family rules; 'to taste' lines stay on the list, never merge, never go to the basket

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-60 (REQ-15.1) | Product match | Each list item whose ingredient name is in the mock product catalogue is shown with its matching product. | Automated test at the public interface, or live app check with demo data |
| TC-MP-61 (REQ-15.2) | Product match | The mock product catalogue uses the Dutch ingredient names, so a lookup by a recipe's ingredient name finds its product. | Automated test at the public interface, or live app check with demo data |
| TC-MP-71 (REQ-15.4) | Product match (no match) | A list item with no matching product stays on the list marked 'no product found', is not sent to the basket, and the user is told. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-60: Each list item whose ingredient name is in the mock product catalogue is shown with its matching product. AC-MP-61: The mock product catalogue uses the Dutch ingredient names, so a lookup by a recipe's ingredient name finds its product. AC-MP-71: A list item with no matching product stays on the list marked 'no product found', is not sent to the basket, and the user is told.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-29)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers (pm-answers-to-architect-questions.md): Q14 answered: the mock product catalogue is generated from the 11 recipes (draft in mock-product-catalogue.md); its pack sizes are placeholders until the PM reviews them. Status and approval unchanged.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-33. Status and approval unchanged.
