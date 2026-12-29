---
tracker_id: ""
id: 1
type: story
title: "US-31 Keep the list or send it to the basket stub"
parent: "epic-list-to-basket"
covers: ["REQ-16.1", "REQ-16.2", "REQ-15.5"]
okrs: []
invariants: ["INV-27", "INV-30"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: ["3.5"]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-31 Keep the list or send it to the basket stub

## Description

As Xtra app user (planner), I want to keep the list for a physical store, or send it with product lines and quantities to the Collect and Go basket stub; the basket quantity is the number of packs, rounded up, so that I can shop the way I prefer. Priority in the workbook: Should have.

## Requirements

- **REQ-16.1 — Keep the list:** The system shall let the user keep the list for a physical store.
- **REQ-16.2 — Send to basket stub:** The system shall let the user send the list, with product lines and quantities, to the Collect and Go basket stub.
- **REQ-15.5 — Pack quantities:** The system shall carry a pack size and unit on each mock product and set a basket line quantity to the number of packs needed, rounded up, and IF an item's unit does not match the pack unit, THEN the system shall keep the item on the list as unmatched.

## Invariants & Boundaries

- Binding invariants: `INV-27` (Pack size)
- `INV-30` (Basket coverage)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-63 (REQ-16.1) | Basket | The planner can keep the list as a list for a physical store without sending it anywhere. | Automated test at the public interface, or live app check with demo data |
| TC-MP-64 (REQ-16.2) | Basket | The planner can send the list, with product lines and quantities, to the basket stub and sees that the stub received them. | Automated test at the public interface, or live app check with demo data |
| TC-MP-72 (REQ-15.5) | Pack quantities | Each mock product carries a pack size and unit, and the basket line quantity is the number of packs needed, rounded up: needing 600 g of a product sold in 500 g packs gives 2 packs. | Automated test at the public interface, or live app check with demo data |
| TC-MP-73 (REQ-15.5) | Pack quantities | An item whose unit does not match the product's pack unit stays on the list as unmatched and is not sent to the basket. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-63: The planner can keep the list as a list for a physical store without sending it anywhere. AC-MP-64: The planner can send the list, with product lines and quantities, to the basket stub and sees that the stub received them. AC-MP-72: Each mock product carries a pack size and unit, and the basket line quantity is the number of packs needed, rounded up: needing 600 g of a product sold in 500 g packs gives 2 packs. AC-MP-73: An item whose unit does not match the product's pack unit stays on the list as unmatched and is not sent to the basket.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-list-to-basket/epic-list-to-basket.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-31)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers to the Analyst (U-P4): a list line that cannot go to the basket stays on the list, marked 'no product found' or 'unit does not match'; about half the recipe lines do this and the PM accepts it for the exercise (INV-30). Status and approval unchanged. The verification table still uses the earlier wording and needs the QA owner to review.
