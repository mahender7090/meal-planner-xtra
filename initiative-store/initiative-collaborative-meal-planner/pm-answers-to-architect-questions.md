# PM answers to the architect's open questions

**From:** Rik Behaeghe (Product Manager, team Santa)
**To:** Anand (Architect), with the facilitator and the PO
**Date:** 2026-12-29
**Source:** the Open questions table in [the solution design](../solution-design-meal-planner/solution-design-meal-planner.md)

| Q | Decision |
|---|---|
| Q2 / facilitator | Scope deviation **confirmed** as a deliberate addition (sharing, voting, shopping list, basket stub). OQ-4 is closed. |
| Q4 | **Updated 2026-12-29 (meal slots, Q22).** The same recipe may appear twice on one day only in different meal slots (breakfast, lunch, dinner), never twice in the same slot. Pressing Save twice creates one meal only (INV-23, INV-28). |
| Q7 | The user app is a new standalone app for the exercise. The target view can later sit inside an existing Xtra app. |
| Q13 | The insights dashboard is dropped. Not built in this exercise (PRD "Never"). |
| Q14 | The mock product catalogue is generated from the 11 recipes. A draft is in [mock-product-catalogue.md](mock-product-catalogue.md) for review. Pack sizes in it are placeholders. |
| Q15 | The planner's decision closes voting for the whole plan (INV-24, as in D10). |
| Q16 | Piece yields scale by pieces per person (yield divided by the recipe's persons). Where no persons are stated, the people count multiplies the recipe, rounded up to whole pieces (INV-25). |
| Q17 | Ingredient lines that match the same mock product merge. A line with no match stays separate (INV-26). |
| Q18 | Each mock product carries a pack size and unit, and basket quantities are packs rounded up. An item with no matching product stays on the list marked "no product found" (INV-26, INV-27). |

Not for the PM: Q9 and Q10 (architect, facilitator), and Q20 (the PO updating the workbook).

## UX questions (Vince Van Roy, 2026-12-29)

| Gap | Decision |
|---|---|
| Meal slots (Q22) | Already decided: breakfast, lunch, dinner; a slot is required for every meal (INV-28). |
| "Add as: Chosen / Proposed" | Hide it in the first slice; the planner always adds a meal as Chosen. The toggle comes with sharing and voting (E02, US-11). (Rik, PM) |
