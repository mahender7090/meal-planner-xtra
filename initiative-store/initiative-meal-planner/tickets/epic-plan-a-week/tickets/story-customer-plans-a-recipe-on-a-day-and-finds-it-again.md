---
tracker_id: ""
id: 1
type: story
title: "Customer plans a recipe on a day and finds it again"
parent: epic-plan-a-week
covers: [E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-11, E01-REQ-12, E01-REQ-13, E01-REQ-14]
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6, INV-8, INV-9, INV-10]
context:
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/05-customer-journey.md
after: []
refined: true
hitl: false
risk: medium
---

# Customer plans a recipe on a day and finds it again

## Description

This is the first slice of the Meal Planner: one customer plans one recipe on one date and finds it again. The customer opens a week, picks a catalogue recipe, a date in that week and a slot (breakfast, lunch, dinner or snack), and saves. The meal then shows on that day. After a reload or restart, the same week still shows it. Opening the meal shows the recipe details read from the catalogue.

- **Week:** a week runs Monday to Sunday and opens on the week that contains today; the customer can step to the previous or next week.
- **Save:** the planner stores only the recipe reference with the planned meal.
- **Look up:** recipe details come from the catalogue each time they are shown.
- **Language:** screen text is English; recipe content stays in Dutch.

## Requirements

- **E01-REQ-01 — Week view:** WHEN the customer opens the planner, the planner shall show the seven days of the week that contains today, Monday to Sunday, with the meals planned on each day grouped by slot.
- **E01-REQ-02 — Step between weeks:** WHEN the customer chooses the previous or next week, the planner shall show that week with its saved meals.
- **E01-REQ-03 — Empty days:** WHEN a day has no planned meal, the planner shall show that day as empty.
- **E01-REQ-04 — Browse recipes:** WHEN the customer chooses to add a meal, the planner shall list the catalogue recipes by name.
- **E01-REQ-05 (OKR-1) — Schedule a recipe:** WHEN the customer selects a recipe, a date in the open week and a slot and confirms, the planner shall save a planned meal and shall show it on that date under that slot.
- **E01-REQ-06 — Slot required:** IF the customer confirms without choosing a slot, THEN the planner shall not save the meal and shall tell the customer to choose a slot.
- **E01-REQ-11 (OKR-2) — Return to the saved plan:** WHEN the customer reloads the page or restarts the app in a normal window and opens the same week, the planner shall show every saved meal on its saved date and slot.
- **E01-REQ-12 — Recipe details:** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps read from the catalogue by the recipe `@id`.
- **E01-REQ-13 — Saving fails:** IF saving fails, THEN the planner shall not show the meal as saved and shall tell the customer that the save failed.
- **E01-REQ-14 — Date outside the week:** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer which dates the week covers.

## Invariants & Boundaries

- Binding invariants: `INV-1` (reference, never copy), `INV-2` (catalogue read-only), `INV-3` (valid recipe only), `INV-4` (date inside the week), `INV-5` (saved means saved), `INV-6` (week and today), `INV-8` (language), `INV-9` (text only, no fetching), `INV-10` (planned meal identity).
- Must not change: any recipe record in the catalogue.
- Not in this story: several meals per day beyond one slot each, the repeat-recipe confirmation, the snack limit (story 2), and moving or removing a meal (epic-change-your-mind).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | Open the planner with the device date Wednesday 6 January 2027 | The days Monday 4 to Sunday 10 January 2027 show, each empty | Live app check |
| E01-REQ-02 | From the week of 4 January 2027 choose previous | The week of Monday 28 December 2026 shows, and 3 January 2027 sits in it as Sunday | Live app check |
| E01-REQ-03 | A day with no meal | The day shows empty, and planning on another day still works | Live app check |
| E01-REQ-04 | Choose to add a meal | The 11 catalogue recipes list by name, and the pending buche is absent | Live app check |
| E01-REQ-05 | Select Pompoenrisotto met pecorino (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`), Tuesday 5 January 2027, dinner, confirm | The meal shows on Tuesday under dinner | Live app check |
| E01-REQ-06 | Same selection with no slot chosen | Nothing saved; a message asks for a slot | Negative check |
| E01-REQ-14 | Week of 4 January 2027 with the date Monday 11 January 2027, then Sunday 3 January 2027 | Nothing saved; a message names the covered dates | Negative check |
| E01-REQ-13 | Make saving fail, for example storage blocked, then save | The meal does not show as saved; the earlier saved plan is unchanged | Negative check |
| E01-REQ-11 | After the save above, fully quit the browser or app, reopen in a normal window at the same address, open the week of 4 January 2027 | The meal shows on Tuesday 5 January under dinner | Live app check |
| E01-REQ-12 | Open the planned meal | Name, category, yield, ingredients and steps match the catalogue file; no image; the source shows as text only | Live app check |
| INV-1 | Inspect the stored plan | It holds the recipe `@id`, date, slot and its own identity, and no ingredient list | Inspection of stored data |

Verify: Open the week of 4 January 2027, plan Pompoenrisotto met pecorino on Tuesday 5 January as dinner, fully quit and reopen the app in a normal window, open that week, see the meal on Tuesday and open it to see the catalogue's name, category, yield, ingredients and steps.

## References

- parent — initiative-store/initiative-meal-planner/tickets/epic-plan-a-week/epic-plan-a-week.md, Requirements
- source — initiative-store/exercise/03-information-model.md, Storing is not showing
- source — initiative-store/exercise/05-customer-journey.md, journey table

## Notes

- Decision: 2026-12-29 (PO-Prasad) Sally (UX) checks the screens in a fresh chat; her UX companion will be cited here as `context:` and `references:`. Story approved 2026-12-29 (PO-Prasad).
- Risk: medium because persistence across restart is the riskiest path. One check beyond the criteria: repeat the restart check after the browser is fully quit, not only after a reload.
