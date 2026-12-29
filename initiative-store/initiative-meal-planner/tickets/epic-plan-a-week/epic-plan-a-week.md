---
tracker_id: ""
type: epic
title: "Plan a week and find it again"
parent: initiative-meal-planner
covers: [CAP-1]
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6, INV-8, INV-9, INV-10]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
companions: []
after: []
refined: true
risk: medium
---

# Plan a week and find it again

## Description

The customer opens the planner on the week containing today, steps between weeks, schedules a catalogue recipe on a day and slot, leaves, returns to the same week and opens a planned meal to see its recipe. Story 1 is the first slice: one recipe on one date, saved, reloaded and opened. Story 2 adds several meals across the week and the same-day and snack rules.

## Outcome

A customer schedules meals on different days and finds them again, with KR1 (8 of 10 within three minutes) and KR2 (9 of 10 within 30 seconds) as the targets.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Participants scheduling three meals on different days within three minutes | None | 8 of 10 | not set | not set | First-use task from the weekly view | S1, S2 |
| OKR-2 | Participants reopening the plan and naming a day's meal within 30 seconds | None | 9 of 10 | not set | not set | Retrieval task after closing the planner | S1 |

## Invariants

Binding from the initiative: INV-1 reference never copy, INV-2 catalogue read-only, INV-3 valid recipe only, INV-4 date inside the week, INV-5 saved means saved, INV-6 week and today, INV-8 language, INV-9 text only, INV-10 planned meal identity.

## Requirements

- **E01-REQ-01 — Week view:** WHEN the customer opens the planner, the planner shall show the seven days of the week that contains today, Monday to Sunday, with the meals planned on each day grouped by slot.
- **E01-REQ-02 — Step between weeks:** WHEN the customer chooses the previous or next week, the planner shall show that week with its saved meals.
- **E01-REQ-03 — Empty days:** WHEN a day has no planned meal, the planner shall show that day as empty and shall let the customer plan meals on other days.
- **E01-REQ-04 — Browse recipes:** WHEN the customer chooses to add a meal, the planner shall list the catalogue recipes by name.
- **E01-REQ-05 (OKR-1) — Schedule a recipe:** WHEN the customer selects a recipe, a date in the open week and a slot and confirms, the planner shall save a planned meal and shall show it on that date under that slot.
- **E01-REQ-06 — Slot required:** IF the customer confirms without choosing a slot, THEN the planner shall not save the meal and shall tell the customer to choose a slot of breakfast, lunch, dinner or snack.
- **E01-REQ-07 — Several meals per day:** WHEN the customer plans a further meal on a date that already holds meals, the planner shall show every meal of that date under its own slot.
- **E01-REQ-08 — Same recipe on the same day:** WHEN the customer adds a recipe that is already planned on the same date in any slot, the planner shall ask the customer to confirm before saving.
- **E01-REQ-09 — Confirm or decline a repeat:** WHEN the customer answers the repeat question, the planner shall save the meal as a separate planned meal on confirm and shall save nothing on decline.
- **E01-REQ-10 — Snack limit:** IF a date already holds 3 snacks and the customer adds another snack, THEN the planner shall not save it and shall tell the customer that a day holds at most 3 snacks.
- **E01-REQ-11 (OKR-2) — Return to the saved plan:** WHEN the customer reloads the page or restarts the app in a normal window and opens the same week, the planner shall show every saved meal on its saved date and slot.
- **E01-REQ-12 — Recipe details:** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps read from the catalogue by the recipe `@id`.
- **E01-REQ-13 — Saving fails:** IF saving fails, THEN the planner shall not show the meal as saved and shall tell the customer that the save failed.
- **E01-REQ-14 — Date outside the week:** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer which dates the week covers.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | One recipe on one date in a chosen slot, saved, kept across reload and restart, opened to its recipe details; weeks reachable by stepping | E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-11, E01-REQ-12, E01-REQ-13, E01-REQ-14 | INV-1, INV-2, INV-3, INV-4, INV-5, INV-6, INV-8, INV-9, INV-10 | OKR-1, OKR-2 |
| **S2** | Several meals across the week, several on one day; same-recipe confirm on one date and the 3-snack limit | E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10 | INV-4, INV-5, INV-10 | OKR-1 |

## Done when

- A planned meal survives a page reload and a full restart in a normal window and shows on the same day and slot (E01-REQ-11, INV-5).
- Opening a planned meal shows name, category, yield, ingredients and steps read from the catalogue (E01-REQ-12, INV-1, INV-9).
- The week of 4 January 2027 is reachable by stepping and shows its meals, and 3 January 2027 shows in the earlier week (E01-REQ-02, INV-6).
- Three meals on three different days save and show correctly, including two meals on one day in different slots (E01-REQ-07, OKR-1).
- Adding the same recipe twice on one date asks the customer to confirm, and a fourth snack on one date is refused (E01-REQ-08, E01-REQ-10).

## Boundaries

- Non-goal: moving or removing a planned meal (epic-change-your-mind).
- Non-goal: everything listed as out of scope in the initiative.
- Touch point: recipe catalogue — read-only lookup by `@id`; owner: supplied fixture.

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, Capabilities CAP-1
- source — initiative-store/exercise/05-customer-journey.md, journey table

## Notes

- Decision: 2026-12-29 (PO-Prasad) Sally (UX) checks the screens for this epic in a fresh chat (`ux-epic`) before story 2 is detailed. Winston (architecture) was first not requested; this is superseded by the next note.
- Decision: 2026-12-29 (PO-Prasad) Architecture for this epic is in place: [arch-epic-plan-a-week](arch-epic-plan-a-week/arch-epic-plan-a-week.md), under the initiative's [architecture spine](../../arch-spine-meal-planner/arch-spine-meal-planner.md). It settles the GraphQL and backend contracts, the SQLite `planned_meal` table and the validation order for add. Story 2's repeat prompt and snack limit use the contract fields that story 1 already carries. Builders follow these documents instead of choosing storage themselves.
