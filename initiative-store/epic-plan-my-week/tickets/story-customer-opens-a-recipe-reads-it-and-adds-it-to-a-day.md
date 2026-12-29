---
id: 2
type: story
title: "Customer opens a recipe, reads it and adds it to a day"
parent: epic-plan-my-week
covers: [REQ-12, REQ-13, REQ-04, REQ-06, REQ-10]
okrs: [OKR-2]
invariants: [INV-1, INV-3, INV-4, INV-5]
context:
  - initiative-store/exercise/data/README.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html
  - initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md
after: [1]
refined: false
hitl: false
risk: low
---

# Customer opens a recipe, reads it and adds it to a day

## Description

A customer opens a recipe from a planned meal or from the recipe list, reads it as text, and can add it to a day of the shown week from the same screen. It builds on the week view and the save from S1.

- **Read:** name, category, yield, ingredients and steps come from the catalogue each time the screen opens, in Dutch as stored. The yield is shown as written ("4 personen", "25 stuks"); there is no persons control.
- **Add from here:** a bar at the bottom shows seven day chips for the shown week and an "Add to plan" button. It saves with the same rules as the + button in S1.
- **Out of this story:** the repeat question (S3). Until S3 ships, adding a recipe that is already on the chosen day saves it without a question.

## Requirements

- **REQ-12 — Recipe details:** WHEN the customer opens a recipe from a planned meal or from the recipe list, the planner shall read the recipe from the catalogue by `@id` at that moment.
- **REQ-12 — Content shown:** WHEN the recipe is read, the planner shall show its name, category, yield, ingredients and preparation steps as text.
- **REQ-12 — Dutch as stored:** The planner shall show recipe content exactly as the catalogue holds it, in Dutch.
- **REQ-12 — Recipe cannot be read:** IF the recipe cannot be read, THEN the planner shall show "This recipe could not be loaded." with a "Try again" button.
- **REQ-12 — Nothing to add yet:** IF the recipe cannot be read, THEN the planner shall hide the day chips and the "Add to plan" button.
- **REQ-13 — Yield as written:** WHEN the planner shows a recipe, the planner shall show its yield exactly as the catalogue holds it.
- **REQ-13 — No persons control:** The planner shall show no number-of-persons control.
- **INV-5 — Source as plain text:** WHEN the recipe has an `isBasedOn` value, the planner shall show it as plain text that cannot be tapped.
- **REQ-04 — Day preselected:** WHEN the recipe is opened from the recipe list, the planner shall preselect the day the customer came from; WHEN it is opened from a planned meal, the planner shall preselect the day of that meal.
- **REQ-04 — Day marks:** The planner shall mark each day chip of the shown week that already holds this recipe.
- **REQ-04 — Add to plan:** WHEN the customer selects a day chip and taps "Add to plan", the planner shall save one planned meal with its own identity, that date and the recipe `@id`.
- **REQ-04 — Confirmation:** WHEN the save succeeds, the planner shall show the toast "Added to [day] [date]" for 2 seconds and shall stay on the recipe screen.
- **REQ-06 — Date inside the week:** IF the chosen date is not in the shown week, THEN the planner shall not save the meal and shall show "That day is not in this week. Choose a day from [first] to [last] [month]."
- **REQ-10 — Save failure:** IF saving fails, THEN the planner shall show the banner "Problem saving the Meal. Please try again" under the top bar.
- **REQ-10 — Nothing shown as saved:** IF saving fails, THEN the planner shall not show the toast and shall leave the last saved plan unchanged.

## Invariants & Boundaries

- Binding invariants: `INV-1` (reference only), `INV-3` (saved means saved), `INV-4` (language), `INV-5` (no live links)
- Must not change: the recipe files in `initiative-store/exercise/data/recipes/`; the planned meal keeps only its identity, date and recipe `@id`.
- The planner shall not fetch or open any link from this screen.
- Out of this story: the repeat question (S3), the meal actions sheet (S4).

## Verification

Recipe ids start `urn:xtra:mealplanner:fixture:`. The demo week is Monday 4 January 2027 to Sunday 10 January 2027.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-12 | On Tue 5 Jan, open the planned `libelle-lekker-1991` from the week view | Name "Pompoenrisotto met pecorino", category "Hoofdgerecht", yield, 13 ingredients and 3 steps are shown in Dutch | Live app check against the recipe file |
| REQ-12 | Open it from the recipe list on S2 of the add flow | The same content is shown | Live app check |
| REQ-12 | Make the catalogue read fail for this recipe (unknown `recipeId` in storage) | "This recipe could not be loaded." and "Try again"; no day chips, no "Add to plan"; no crash | Test with a fake catalogue |
| REQ-13 | Open `libelle-lekker-1991` | Yield shows "4 personen"; no persons dropdown | Live app check |
| REQ-13 | Open a recipe whose yield is "25 stuks" | Yield shows "25 stuks" | Live app check |
| INV-5 | Open a recipe that has `isBasedOn` | The address shows as plain text; tapping it does nothing; no network call is made | Live app check; test that no fetch or link call happens |
| REQ-04 | Open from Add meal on Tue 5 Jan | Tuesday is preselected | Live app check |
| REQ-04 | Open from the planned meal on Tue 5 Jan | Tuesday is preselected and has a mark | Live app check |
| REQ-04 | Pick Thu 7 Jan, tap "Add to plan" | Toast "Added to Thursday 7 Jan"; going back shows the meal on Thursday; stored record holds identity, `2027-01-07`, recipe `@id` only | Live app check; inspect stored data |
| REQ-06 | Chosen date is Mon 11 Jan 2027 while the week of 4 Jan is shown | Nothing saved; the message names 4 to 10 January | Negative test at the save step |
| REQ-10 | Turn on the dev-only failure switch and tap "Add to plan" | Banner "Problem saving the Meal. Please try again"; no toast; week view unchanged; earlier meals still there | Live app check |

Verify: In the week of 4 January 2027 a tester opens the planned Pompoenrisotto met pecorino, sees its Dutch content with "4 personen" and no persons control, picks Thursday and taps "Add to plan", sees the toast, and finds the meal on Thursday on the week view; with the failure switch on, the same action shows the banner and adds nothing.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, sections Requirements, Invariants
- design — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md#component-patterns (Add-to-plan bar, Toast, Error banner), #state-patterns (Recipe cannot be read, Save succeeded, Save failed), Flow 4
- mockup — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html, screens 8 and 9
- architecture — initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md (AD-5, AD-8)
- story — initiative-store/epic-plan-my-week/tickets/story-customer-plans-a-meal-and-finds-it-again.md

## Notes

- Decision: 2026-12-29 — the recipe screen carries the "Add to plan" bar; it is in this story, not S3 or S4 (PO).
- Decision: 2026-12-29 — no persons dropdown; yield as written (PO).
- Note: the catalogue has no images; the recipe image shows the placeholder (UX Component Patterns).
