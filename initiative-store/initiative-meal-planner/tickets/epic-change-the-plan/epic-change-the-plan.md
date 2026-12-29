---
tracker_id: ""
type: epic
title: "Customers change their plan without touching recipes"
parent: initiative-meal-planner
covers: ["R4"]
okrs: ["OKR-3"]
invariants: ["INV-1", "INV-4", "INV-5", "INV-6"]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
  - initiative-store/exercise/02-scope-and-requirements.md
companions: []
after: ["epic-plan-and-revisit-a-week"]
refined: false
risk: low
---

# Customers change their plan without touching recipes

## Description

Next slice to refine, built only after epic 1 is verified. A customer moves a planned meal to another day or removes it when plans change; the recipe and the other meals stay as they are. Parent: [initiative-meal-planner](../../initiative-meal-planner.md).

## Outcome

A customer changes their mind about a planned meal and keeps using the planner (supports OKR-3).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Pilot participants planning in week one who also schedule a meal for the following week | None | 4 of 10 | — | — | Two-week pilot; early signal | not yet sliced |

## Invariants

Inherited: INV-1 Week boundaries, INV-4 Own identity, INV-5 Honest saving, INV-6 Recipes untouched.

## Done when

- The R4 story is written with acceptance criteria and agreed.
- Once built: moving a meal changes only that meal's date; removing deletes only that meal; no recipe changes (INV-6).

## Boundaries

- Non-goal: building before epic 1 is verified.
- Non-goal: undo history, drag-and-drop design choices (UX decides).

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, section Capabilities
- requirements — initiative-store/exercise/02-scope-and-requirements.md, R4

## Notes

- Open question: Where may a meal be moved: any day of the same week only, or another week (INV-1 says the date must belong to the week it is added to)? Owner: analyst with the team.
- Open question: Does the moved or removed meal's day keep other meals on that day untouched when a day holds several? (INV-6 says yes; confirm at refinement.)
