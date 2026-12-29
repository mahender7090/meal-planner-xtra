---
tracker_id: ""
type: epic
title: "Customers change their plans"
parent: initiative-plan-my-week
covers: [R4]
okrs: [OKR-3]
invariants: [INV-1, INV-4, INV-5, INV-6, INV-7, INV-8]
sources:
  - initiative-store/initiative-plan-my-week/initiative-plan-my-week.md
companions:
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
  - initiative-store/initiative-plan-my-week/arch-spine-plan-my-week/arch-spine-plan-my-week.md
after: [epic-plan-meals-on-a-week]
refined: true
risk: low
---

# Customers change their plans

## Description

A customer changes their mind by moving a planned meal to another day or removing it, and the rest of the plan and the recipe stay as they were. The brief asks for the story and its acceptance criteria to be written and discussed now, and built only after E01 is verified. Scope and requirements are agreed.

## Outcome

A customer moves or removes a planned meal without touching any other meal or the recipe, supporting continued use (OKR-3).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Week-one planners who also plan a meal for the following week | None | — | At least 4 of 10 | — | Two-week pilot count; E01 owns the measure, this epic supports | S1 |

## Invariants

Binding from the initiative: INV-1, INV-4, INV-5, INV-6, INV-7, INV-8 (see `initiative-plan-my-week.md`). Moving a meal must respect the week bounds (INV-1) and the one-recipe-per-day rule (INV-8).

## Requirements

<!-- Derived from R4, BR6 and the user's 2026-12-29 decisions; wording is EARS. -->

- **E02-REQ-01 (OKR-3) — Move a meal:** WHEN the customer moves a planned meal to a chosen date, in the same week or in another week, the planner shall show the meal on the new date and no longer on the old date.
- **E02-REQ-02 — Keep its identity:** WHEN a planned meal is moved, the planner shall keep the meal's identity and recipe reference unchanged.
- **E02-REQ-03 — Move to a busy day:** WHEN the customer moves a planned meal to a day that holds a different recipe, the planner shall show both meals on that day.
- **E02-REQ-04 — No duplicate by moving (INV-8):** IF a move would put a recipe on a date that already holds that recipe, THEN the planner shall leave the meal on its old date and shall show a message that the recipe is already planned for that day.
- **E02-REQ-05 — Remove a meal:** WHEN the customer confirms the removal of a planned meal, the planner shall remove that meal from its day.
- **E02-REQ-09 — Ask before removing (UX-2):** WHEN the customer chooses to remove a planned meal, the planner shall ask the customer to confirm, naming the recipe and the day, before removing it.
- **E02-REQ-10 — Keep it:** IF the customer declines the removal, THEN the planner shall leave the planned meal unchanged.
- **E02-REQ-06 — Only that entry (INV-6):** WHEN a planned meal is moved or removed, the planner shall leave the recipe record and every other planned meal unchanged.
- **E02-REQ-07 — Honest saving (INV-5):** IF saving a move or a removal fails, THEN the planner shall show the plan as it was last saved and shall tell the customer the change failed.
- **E02-REQ-08 — Changes survive a restart (INV-5):** WHEN the customer reopens the planner after fully quitting and restarting the browser or app in a normal window at the same address, the planner shall show the moved and removed meals as last saved.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Customers move or remove a planned meal | E02-REQ-01 to E02-REQ-10 | INV-1, INV-4, INV-5, INV-6, INV-8 | OKR-3 |

## Done when

- A moved meal appears on its new date, in the same week or another week, and no longer on the old one, and no other meal or recipe changes (INV-6).
- A removed meal disappears from its day only after the customer confirms, and no other meal or recipe changes (INV-6).
- Moving a meal onto a date that already holds the same recipe is refused with the already-planned message (INV-8).
- The result persists across a full restart (INV-5).

## Boundaries

- Non-goal: building any of this before E01 is verified.
- Non-goal: bulk edits, undo history or copying a week.
- Touch point: saved planned meals — consumed from E01; owner: epic-plan-meals-on-a-week.

## References

- parent — initiative-store/initiative-plan-my-week/initiative-plan-my-week.md, sections Capabilities and Invariants
- source — initiative-store/exercise/02-scope-and-requirements.md, Next slice to refine
- source — initiative-store/exercise/04-business-rules.md, BR6

## Notes

- Decision: 2026-12-29 — a planned meal can be moved to any other day, in the same week or in another week, with no restriction. INV-1 then applies to the target week: the new date must belong to the week the meal lands in.
- Decision: 2026-12-29 — removing a meal asks the customer to confirm once, because there is no undo (UX-2). Written as E02-REQ-09 and E02-REQ-10.
- Decision: 2026-12-29 — moving reuses the day buttons with previous and next week arrows (UX-3).
