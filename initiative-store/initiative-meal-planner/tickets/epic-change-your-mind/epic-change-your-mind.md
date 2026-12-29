---
tracker_id: ""
type: epic
title: "Change your mind"
parent: initiative-meal-planner
covers: [CAP-2]
okrs: [OKR-3]
invariants: [INV-2, INV-3, INV-4, INV-5, INV-7, INV-10]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
companions: []
after: [epic-plan-a-week]
refined: true
risk: low
---

# Change your mind

## Description

The customer moves a planned meal to another date or slot in the open week, or removes it, and nothing else changes. The story is written and its acceptance criteria discussed now; it is built only after the first slice of the plan epic is verified.

## Outcome

A customer changes plans without losing other meals, which supports continued use and KR3 (4 of 10 pilot participants also plan the following week).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Pilot participants planning in week one who also schedule a meal the following week | None | 4 of 10 | not set | not set | Two-week pilot count; early signal only | S1 |

## Invariants

Binding from the initiative: INV-2 catalogue read-only, INV-3 valid recipe only, INV-4 date inside the week, INV-5 saved means saved, INV-7 change touches one entry, INV-10 planned meal identity.

## Requirements

- **E02-REQ-01 — Move a meal:** WHEN the customer moves a planned meal to another date in the open week and a slot, the planner shall show it on the new date and slot and shall no longer show it on the old one.
- **E02-REQ-02 — Move touches one entry:** WHEN the customer moves a planned meal, the planner shall leave every other planned meal and the recipe record unchanged.
- **E02-REQ-03 — Confirm removal:** WHEN the customer chooses to remove a planned meal, the planner shall ask the customer to confirm before removing it.
- **E02-REQ-04 — Remove a meal:** WHEN the customer confirms a removal, the planner shall remove only that planned meal, and shall keep any other planned meal of the same recipe.
- **E02-REQ-07 — Move to a repeat date:** WHEN the customer moves a planned meal to a date that already holds the same recipe, the planner shall ask the customer to confirm before saving the move.
- **E02-REQ-08 — Move over the snack limit:** IF a move would give a date more than 3 snacks, THEN the planner shall not save the move and shall tell the customer that a day holds at most 3 snacks.
- **E02-REQ-05 — Failed change:** IF saving a move or removal fails, THEN the planner shall show the last saved plan and shall tell the customer the change was not saved.
- **E02-REQ-06 (OKR-3) — Following week:** WHEN the customer plans a meal in a week after the one first planned, the planner shall show it in that week, so a repeat planner can be counted in a pilot.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Move a planned meal or remove one after confirmation, leaving other meals and the recipe unchanged | E02-REQ-01, E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08 | INV-2, INV-5, INV-7, INV-10 | OKR-3 |

## Done when

- Moving a planned meal shows it on the new date and slot, and every other meal and the recipe stay unchanged (E02-REQ-01, E02-REQ-02, INV-7, INV-2).
- Removing a planned meal asks for confirmation and removes only that entry; the same recipe planned elsewhere stays (E02-REQ-03, E02-REQ-04, INV-10).
- A move or removal that fails to save leaves the last saved plan intact (E02-REQ-05, INV-5).

## Boundaries

- Non-goal: building before the first slice is verified.
- Non-goal: measuring KR3; the exercise does not run the two-week pilot (parked in the initiative).

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, Capabilities CAP-2
- source — initiative-store/exercise/02-scope-and-requirements.md, requirement R4 and next slice

## Notes

- Decision: 2026-12-29 (PO-Prasad) Moving a planned meal triggers the same-day repeat prompt and the 3-snack limit. Sally (UX) checks the screens in a fresh chat before the story is detailed.
- Decision: 2026-12-29 (PO-Prasad) Architecture for this epic is in place: [arch-epic-change-your-mind](arch-epic-change-your-mind/arch-epic-change-your-mind.md), under the initiative's [architecture spine](../../arch-spine-meal-planner/arch-spine-meal-planner.md). It adds move, remove and restore calls, reuses the add rules for moves, and needs no new table.
- Open: Sally's UX notes say this epic has no Undo requirement. The PO must add one (suggested E02-REQ-09) and decide whether Undo of a removal still respects the 3-snack limit. The design suggests: yes, and if blocked the meal stays removed.
