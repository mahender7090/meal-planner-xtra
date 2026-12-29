---
tracker_id: ""
id: 2
type: story
title: "Customers read the recipe of a planned meal"
parent: epic-plan-meals-on-a-week
covers: [E01-REQ-13, E01-REQ-14, E01-REQ-15]
okrs: [OKR-1, OKR-2]
invariants: [INV-7]
context:
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml
  - initiative-store/exercise/data/README.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/02-scope-and-requirements.md
after: [1]
refined: true
hitl: false
risk: low
---

# Customers read the recipe of a planned meal

## Description

A customer opens a meal already planned on a day and reads what it takes to cook: recipe name, category, yield, ingredients and preparation steps. The planner reads these from the supplied catalogue at the moment they are shown, using the planned meal's recipe `@id`. Nothing is copied into the plan.

- **Text only.** The catalogue has no images.
- **Source as text.** If a recipe has an `isBasedOn` source, the planner shows it as plain text and never follows or fetches it.
- **Missing recipe.** If the recipe can't be found when the meal is opened, the customer is told and the planned meal stays as it is.

Depends on story 1: a planned meal must exist to open. Screen text is English; recipe content stays in Dutch exactly as in the catalogue.

## Requirements

- **E01-REQ-13 (OKR-1, OKR-2) — Open a planned meal:** WHEN the customer opens a planned meal, the planner shall read the recipe from the catalogue by its `@id`.
- **E01-REQ-13 — Show the details:** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps as text.
- **E01-REQ-13 — No copy:** WHEN the customer opens a planned meal, the planner shall write nothing from the recipe into the plan.
- **E01-REQ-14 — Source as text:** WHERE the recipe has an `isBasedOn` source, the planner shall show it as plain text.
- **E01-REQ-14 — Never follow it:** WHERE the recipe has an `isBasedOn` source, the planner shall not follow or fetch it.
- **E01-REQ-15 — Recipe not found:** IF the recipe of a planned meal cannot be found in the catalogue when the meal is opened, THEN the planner shall tell the customer.
- **E01-REQ-15 — Meal stays:** IF the recipe of a planned meal cannot be found in the catalogue when the meal is opened, THEN the planner shall leave the planned meal unchanged.

## Invariants & Boundaries

- Binding invariants: `INV-7` (recipe by reference)
- Must not change: the recipe files, which are read-only; the saved plan.
- Out of this story: planning, moving or removing meals; recipe images; following recipe source links.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-13 | Open the Tue 5 Jan 2027 meal *Pompoenrisotto met pecorino* | Shows name, category Hoofdgerecht, yield 4 personen, the ingredient list and the preparation steps exactly as in its catalogue file | Live app check against `pompoenrisotto-met-pecorino.recipe.jsonld` |
| E01-REQ-13 | Open a meal whose recipe is a Dessert with yield `25 stuks` (*Rudolfjes*) | Shows category Dessert and yield 25 stuks | Live app check against `rudolfjes.recipe.jsonld` |
| E01-REQ-13 | Open a meal, then inspect the stored plan | The stored meal holds only its identity, date and recipe `@id`; no ingredients, steps or yield | Inspect the stored data |
| E01-REQ-13 | Change a catalogue file's ingredient text, reload, open the meal | The new text appears, proving it is read at display time | Live app check with a temporary catalogue edit, reverted afterwards |
| E01-REQ-14 | Open a meal whose recipe has `isBasedOn` | The source appears as plain text; selecting it does nothing; no network request is made | Live app check; network panel shows no request |
| E01-REQ-15 | Open a meal whose recipe `@id` is no longer in the catalogue | A message says the recipe cannot be found; the meal is still on its day, unchanged | Negative test with a temporary catalogue edit |

Verify: With the week of 4 January 2027 planned as in story 1, open the Tuesday *Pompoenrisotto met pecorino*. Compare its name, category, yield, ingredients and steps with the catalogue file. Then check that the saved plan holds only the recipe reference.

## References

- parent — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md, section Requirements
- design — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md#state-patterns (Recipe not found), initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
- architecture — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md, initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml
- source — initiative-store/exercise/02-scope-and-requirements.md, About R5
- source — initiative-store/exercise/03-information-model.md, Storing is not showing
- source — initiative-store/exercise/data/recipes/pompoenrisotto-met-pecorino.recipe.jsonld

## Notes

- Decision: 2026-12-29 — E01-REQ-15 (recipe not found) stays. It is not in the brief; the user added it.
- Decision: 2026-12-29 — the recipe details screen and the not-found message are as in `EXPERIENCE.md` (Recipe details, State Patterns), accepted by the user (UX-1).
