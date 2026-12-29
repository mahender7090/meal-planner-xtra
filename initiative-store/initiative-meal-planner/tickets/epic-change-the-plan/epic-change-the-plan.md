---
tracker_id: ""
type: epic
title: "Customers change their plan without touching recipes"
parent: initiative-meal-planner
covers: ["R4"]
okrs: ["OKR-3"]
invariants: ["INV-1", "INV-3", "INV-4", "INV-5", "INV-6"]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/04-business-rules.md
companions: []
after: ["epic-plan-and-revisit-a-week"]
refined: true
risk: low
---

# Customers change their plan without touching recipes

## Description

A customer moves a planned meal to another day of the same week or removes it, and can undo a removal. Only that meal changes: other meals and the recipe stay as they are. It builds on the week and meal rows from [epic 1](../epic-plan-and-revisit-a-week/epic-plan-and-revisit-a-week.md). Parent: [initiative-meal-planner](../../initiative-meal-planner.md).

## Outcome

A customer changes their mind about a planned meal in one or two taps and keeps using the planner (supports OKR-3).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Pilot participants planning in week one who also schedule a meal for the following week | None | 4 of 10 | — | — | Two-week pilot; early signal | none (pilot, not built here) |

## Invariants

Inherited: INV-1 Week boundaries, INV-3 Empty days, INV-4 Own identity, INV-5 Honest saving, INV-6 Recipes untouched.

## Requirements

- **E02-REQ-01 — Offer to move (R4):** WHEN the customer opens the change options of a planned meal, the planner shall offer to move that meal.
- **E02-REQ-02 — Move to another day (R4):** WHEN the customer chooses another day of the meal's week and confirms, the planner shall change only the date of that meal, keep its identity and recipe, and show it on the new day.
- **E02-REQ-03 — Days of the week only (R4):** The planner shall offer only the days of the meal's own week as move targets.
- **E02-REQ-04 — Invalid target (R4):** IF a target date outside the meal's week reaches saving, THEN the planner shall not move the meal, shall tell the customer why, and shall leave the saved plan unchanged.
- **E02-REQ-05 — Offer to remove (R4):** WHEN the customer opens the change options of a planned meal, the planner shall offer to remove that meal.
- **E02-REQ-06 — Remove (R4):** WHEN the customer removes a planned meal, the planner shall delete only that meal, shall show the week without it, and shall show a message that names the removed meal with an Undo action.
- **E02-REQ-07 — Undo (R4):** WHEN the customer chooses Undo while the removal message shows, the planner shall restore the removed meal with its identity, date and recipe.
- **E02-REQ-08 — Nothing else changes (R4, INV-6):** WHEN a meal is moved, removed or restored, the planner shall leave every other planned meal, including meals on the same day and meals of the same recipe, and every recipe record unchanged.
- **E02-REQ-09 — Empty day (R4, INV-3):** WHEN a removal leaves a day with no meal, the planner shall show that day as empty.
- **E02-REQ-10 — Kept after restart (R4):** WHEN the customer fully quits the browser or app, reopens it in a normal window at the same address and goes to the same week after a move, a removal or an Undo, the planner shall show the changed plan.
- **E02-REQ-11 — Change fails (R4, INV-5):** IF saving a move, a removal or an Undo fails, THEN the planner shall leave the last saved plan intact, shall show a clear message, and shall not show the change as made.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Move a planned meal to another day of its week | E02-REQ-01, E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-08, E02-REQ-10, E02-REQ-11 | INV-1, INV-4, INV-5, INV-6 | OKR-3 (supports) |
| **S2** | Remove a planned meal and undo it | E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08, E02-REQ-09, E02-REQ-10, E02-REQ-11 | INV-3, INV-4, INV-5, INV-6 | OKR-3 (supports) |

S1 builds the change options on a meal row (with Move). S2 adds Remove and Undo to the same options, so S2 follows S1.

## Done when

- A person moves Pompoenrisotto met pecorino from Tuesday 5 January to Friday 8 January 2027 and sees it only on Friday; the recipe and the other meals are unchanged (E02-REQ-02, E02-REQ-08).
- A person removes a meal, sees the day empty (if it was the only one) and the Undo message, and restores it with Undo (E02-REQ-06, E02-REQ-07, E02-REQ-09).
- After a full quit and reopen, the week shows the moved, removed or restored state (E02-REQ-10).
- A failed save leaves the plan as it was and shows a clear message (E02-REQ-11, INV-5).
- Moving or removing one of two meals of the same recipe on one day affects only the chosen one (E02-REQ-08, INV-4).

## Boundaries

- Non-goal: moving a meal to another week, undoing a move, an undo history, drag and drop (not required; screens decide the gesture).
- Non-goal: changing the recipe of a planned meal (remove and add instead).
- Touch point: week view, meal row and failed-save message from epic-plan-and-revisit-a-week; owner: that epic.

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, section Capabilities (R4)
- requirements — initiative-store/exercise/02-scope-and-requirements.md, R4
- business rules — initiative-store/exercise/04-business-rules.md, BR6
- epic 1 UX — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md

## Notes

- Decision (2026-12-29, user): A meal moves to any day of the same week only. INV-1 stays as written.
- Decision (2026-12-29, user): Removing acts at once with an Undo option, no confirmation question.
- Decision (2026-12-29): Two stories, move first, then remove and undo. Slice proposed by PO and approved by the user's request to slice.
- Assumption: Moving keeps the meal's identity and recipe; only the date changes (BR6, INV-4).
- Assumption: Choosing the day the meal is already on changes nothing.
- Assumption: A moved meal goes to the end of the target day's list.
- Open question: How long does Undo stay available, and does it survive leaving the week? Owner: UX designer proposes, PO confirms. Needed by: story 2.
- Open question: UX for the change options, the move target picker and the Undo message does not exist yet. Owner: UX designer (Sally), fresh chat. Needed by: both stories. The stories stay thin until it exists.
- Parked: OKR-3 is measured by the pilot, not by the product.
