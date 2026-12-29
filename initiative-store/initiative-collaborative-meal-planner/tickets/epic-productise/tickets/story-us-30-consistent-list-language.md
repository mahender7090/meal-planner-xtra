---
tracker_id: ""
id: 6
type: story
title: "US-30 Consistent list language"
parent: "epic-productise"
covers: ["REQ-15.3"]
okrs: []
invariants: ["INV-22"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [5]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-30 Consistent list language

## Description

As Xtra app user (planner), I get list labels in English with ingredient and product names as in the Dutch recipes, so that the screen is consistent and the names match the recipes. Priority in the workbook: Should have.

## Requirements

- **REQ-15.3 — List language:** The system shall show list labels in English and ingredient and product names as in the Dutch recipes.

## Invariants & Boundaries

- Binding invariants: `INV-22` (List language)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-62 (REQ-15.3) | List language | List headings and buttons are in English, and ingredient and product names appear in Dutch as in the recipes. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-62: List headings and buttons are in English, and ingredient and product names appear in Dutch as in the recipes.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-productise/epic-productise.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-30)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
