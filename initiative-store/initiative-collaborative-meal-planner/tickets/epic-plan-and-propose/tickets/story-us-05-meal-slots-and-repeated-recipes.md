---
tracker_id: ""
id: 5
type: story
title: "US-05 Meal slots and repeated recipes"
parent: "epic-plan-and-propose"
covers: ["REQ-2.4", "REQ-2.5", "REQ-2.6", "REQ-2.7"]
okrs: []
invariants: ["INV-10", "INV-13", "INV-23", "INV-28"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: medium
---

# US-05 Meal slots and repeated recipes

## Description

As Xtra app user (planner), I want to plan the same recipe on different days, or on the same day in different meal slots but not twice in the same slot, to put every meal in a slot (breakfast, lunch or dinner), and to put several different recipes in one slot, so that I can repeat a meal I like and plan a starter, a main and a dessert. Priority in the workbook: Must have.

## Requirements

- **REQ-2.4 — Repeat on other days:** The system shall allow the same recipe on different days, each planned meal keeping its own identity.
- **REQ-2.5 — Several meals a day:** The system shall allow several meals on one day.
- **REQ-2.6 — Meal slots:** The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), and shall allow several different recipes in one slot.
- **REQ-2.7 — Same recipe, different slots:** The system shall allow the same recipe twice on one day only in different meal slots.

## Invariants & Boundaries

- Binding invariants: `INV-10` (Repeat recipes)
- `INV-13` (Several meals per day)
- `INV-23` (Same recipe twice)
- `INV-28` (Meal slots)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-10 (REQ-2.4) | Plan several meals | The same recipe can be planned on Tuesday and on Thursday of one week; the week view shows two separate planned meals, each with its own identity, and the recipe record is unchanged. | Automated test at the public interface, or live app check with demo data |
| TC-MP-11 (REQ-2.5) | Plan several meals | One day can hold several meals, for example a starter, a main and a dessert, and the week view lists all of them on that day. | Automated test at the public interface, or live app check with demo data |
| TC-MP-67 (REQ-2.6) | Meal slots | Each planned meal belongs to one of three meal slots of its day (breakfast, lunch or dinner), and the week view shows a day's meals grouped by slot. | Automated test at the public interface, or live app check with demo data |
| TC-MP-68 (REQ-2.7) | Meal slots | The same recipe (for example Pompoenrisotto met pecorino) can be planned on the same day in two different meal slots, for example breakfast and lunch, and the week view shows two separate planned meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-69 (REQ-2.7) | Meal slots | Adding the same recipe twice to the same meal slot of the same day saves nothing, tells the user, and leaves one entry. | Automated test at the public interface, or live app check with demo data |
| TC-MP-70 (REQ-2.7) | Meal slots | Pressing Save twice on the same meal creates no second entry. | Automated test at the public interface, or live app check with demo data |
| TC-MP-74 (REQ-2.6) | Meal slots | A meal cannot be saved without a slot: the user must choose breakfast, lunch or dinner, and the add-meal screen offers exactly these three slots. | Automated test at the public interface, or live app check with demo data |
| TC-MP-75 (REQ-2.6) | Meal slots | One slot can hold several different recipes, for example a dinner with a starter, a main and a dessert, and the week view shows all of them under that slot. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-10: The same recipe can be planned on Tuesday and on Thursday of one week; the week view shows two separate planned meals, each with its own identity, and the recipe record is unchanged. AC-MP-11: One day can hold several meals, for example a starter, a main and a dessert, and the week view lists all of them on that day. AC-MP-67: Each planned meal belongs to one of three meal slots of its day (breakfast, lunch or dinner), and the week view shows a day's meals grouped by slot. AC-MP-68: The same recipe (for example Pompoenrisotto met pecorino) can be planned on the same day in two different meal slots, for example breakfast and lunch, and the week view shows two separate planned meals. AC-MP-69: Adding the same recipe twice to the same meal slot of the same day saves nothing, tells the user, and leaves one entry. AC-MP-70: Pressing Save twice on the same meal creates no second entry. AC-MP-74: A meal cannot be saved without a slot: the user must choose breakfast, lunch or dinner, and the add-meal screen offers exactly these three slots. AC-MP-75: One slot can hold several different recipes, for example a dinner with a starter, a main and a dessert, and the week view shows all of them under that slot.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-05)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
