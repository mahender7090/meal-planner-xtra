---
tracker_id: ""
type: epic
title: "Change Your Plans"
parent: "initiative-meal-planner"
covers: ["CAP-5"]
okrs: ["OKR-3"]
invariants: ["INV-4", "INV-6"]
sources: []
companions:
  - initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md
  - initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
after: ["epic-weekly-planner"]
refined: false
risk: medium
---

# Change Your Plans

## Description

Moving or removing a planned meal without touching the original recipe or any other planned meal. Built only after Weekly Planner (`epic-weekly-planner`) is verified — nothing here is testable without E01's planned-meal identity model.

## Outcome

A customer removes or reschedules one planned meal, and every other meal in the week, and the original recipe, is left untouched.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 — Repeat planning | % of pilot participants who plan week 1 and also schedule a meal for week 2 | 0 (not built) | 2/10 | 4/10 | 6/10 | Two-week pilot, counting repeat planners | TBD at story slicing |

## Invariants

- **INV-4 — Independent identity:** The Mealplanner shall give each planned meal its own identity, even when two planned meals share the same recipe reference. (Inherited from Weekly Planner; a moved or removed meal keeps its existing identity.)
- **INV-6 — Isolated edits:** WHEN a customer moves or removes a planned meal, the Mealplanner shall change only that planned meal and shall leave the referenced recipe and every other planned meal unchanged.

## Done when

- A customer moves a planned meal to a different date and every other planned meal, and the referenced recipe, is unaffected (INV-6).
- A customer removes a planned meal and every other planned meal in the week is unaffected (INV-6).
- The moved or removed meal keeps its existing identity throughout (INV-4).

## Boundaries

- Non-goal: creating new planned meals (owned by Weekly Planner, `epic-weekly-planner`).
- Waits on epic-weekly-planner because: needs the planned-meal identity model (INV-4) to exist, and E01 (R1–R3, R5) verified first, per the PRD's own sequencing.

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md, section Epic map (E02)
- arch-spine — initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md

## Notes

- Parked: write this epic's story and acceptance criteria only once Weekly Planner (R1–R3, R5) is verified — per the PRD's explicit sequencing.
- Open question: the move/remove contract, including a move to a date in another week, is deferred to this epic's design (arch spine, Explicitly deferred decisions).
