---
tracker_id: ""
type: epic
title: "Customers change their plans"
parent: initiative-plan-my-week
covers: [R4]
okrs: [OKR-3]
invariants: [INV-1, INV-4, INV-6, INV-7, INV-8]
sources:
  - initiative-store/initiative-plan-my-week/initiative-plan-my-week.md
companions: []
after: [epic-plan-meals-on-a-week]
refined: false
risk: low
---

# Customers change their plans

## Description

A customer changes their mind by moving a planned meal to another day or removing it, and the rest of the plan and the recipe stay as they were. The brief asks for the story and its acceptance criteria to be written and discussed now, and built only after E01 is verified. Scope is agreed; detail is not refined yet.

## Outcome

A customer moves or removes a planned meal without touching any other meal or the recipe, supporting continued use (OKR-3).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Week-one planners who also plan a meal for the following week | None | — | At least 4 of 10 | — | Two-week pilot count; E01 owns the measure, this epic supports | To be set at story slicing |

## Invariants

Binding from the initiative: INV-1, INV-4, INV-6, INV-7, INV-8 (see `initiative-plan-my-week.md`). Moving a meal must respect the week bounds (INV-1) and the one-recipe-per-day rule (INV-8).

## Done when

- A moved meal appears on its new date, in the same week or another week, and no longer on the old one, and no other meal or recipe changes (INV-6).
- A removed meal disappears from its day, and no other meal or recipe changes (INV-6).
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
- Open question: Does removing a meal ask for confirmation? Product and UX call; owner: the user or Sally.
