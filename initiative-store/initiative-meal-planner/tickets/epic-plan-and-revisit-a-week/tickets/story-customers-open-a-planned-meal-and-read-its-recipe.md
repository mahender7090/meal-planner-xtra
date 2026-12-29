---
tracker_id: ""
id: 2
type: story
title: "Customers open a planned meal and read its recipe"
parent: epic-plan-and-revisit-a-week
covers: ["E01-REQ-11", "E01-REQ-12", "E01-REQ-13"]
okrs: ["OKR-2"]
invariants: ["INV-7", "INV-8"]
context:
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/mockups/planner.html
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/data/README.md
after: [1]
refined: true
hitl: false
risk: low
---

# Customers open a planned meal and read its recipe

## Description

A customer opens a planned meal from the week view and reads what it takes to cook. The details come from the catalogue each time, looked up by the planned meal's recipe `@id`; nothing is copied into the plan. The catalogue has no images, so the view is text only. Depends on story 1 for planned meals to open.

## Requirements

- **E01-REQ-11 — Open a planned meal:** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps, read from the catalogue by the recipe `@id` at that moment.
- **E01-REQ-12 — Source as text:** WHERE a recipe has a source (`isBasedOn`), the planner shall show it as text and shall not follow or fetch it.
- **E01-REQ-13 — Nothing copied:** The planner shall store no recipe detail beyond the `@id` in a planned meal.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Reference, not copy), `INV-8` (No outbound fetch)
- Must not change: the stored planned meal shape from story 1 (own identity, date, recipe `@id`); recipe records.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-11 | Open the planned Pompoenrisotto met pecorino (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`) | Name "Pompoenrisotto met pecorino", category "Hoofdgerecht", yield "4 personen", all ingredients and steps as in the catalogue file | Live app, compare with the catalogue file |
| E01-REQ-11 | Edit a fixture's ingredient text, reload, reopen the meal | The edited text shows | Live check that details are read at display time |
| E01-REQ-12 | Open a recipe with `isBasedOn` | The URL is visible as text; no navigation and no network request to it | Live app with network inspector |
| E01-REQ-13 | Inspect stored data after planning | Only identity, date and `@id` per planned meal; no ingredient or step text | Inspect storage |

Verify: Plan Pompoenrisotto met pecorino, open it, see name, category, yield, ingredients and steps matching the catalogue file, and inspect the stored plan to see no recipe text in it.

## References

- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md#state-patterns and #key-flows
- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/mockups/planner.html (interactive prototype; the spine wins on conflict)
- parent — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/epic-plan-and-revisit-a-week.md, section Requirements
- model — initiative-store/exercise/03-information-model.md, Storing is not showing
- data — initiative-store/exercise/data/README.md

## Notes

- Decision (2026-12-29): UX design done; build the screens from EXPERIENCE.md and DESIGN.md.
