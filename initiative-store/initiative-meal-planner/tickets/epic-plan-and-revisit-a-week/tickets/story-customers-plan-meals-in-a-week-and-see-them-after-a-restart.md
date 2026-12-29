---
tracker_id: ""
id: 1
type: story
title: "Customers plan meals in a week and see them after a restart"
parent: epic-plan-and-revisit-a-week
covers: ["E01-REQ-01", "E01-REQ-02", "E01-REQ-03", "E01-REQ-04", "E01-REQ-05", "E01-REQ-06", "E01-REQ-07", "E01-REQ-08", "E01-REQ-09", "E01-REQ-10"]
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-1", "INV-2", "INV-3", "INV-4", "INV-5"]
context:
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/mockups/planner.html
  - initiative-store/exercise/data/README.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/03-information-model.md
after: []
refined: true
hitl: false
risk: medium
---

# Customers plan meals in a week and see them after a restart

## Description

A customer plans meals for a week and finds them again later. This is the tracer path: week view, recipe list, schedule, persistence.

- **See the week.** The planner opens on the week containing today (device clock, Europe/Brussels), shows Monday to Sunday with meals per day, and lets the customer step to the previous or next week.
- **Schedule.** The customer picks a catalogue recipe (read from `initiative-store/exercise/data/recipes/`) and a date in the open week, and confirms. A day may hold several meals, including the same recipe twice.
- **Keep.** Saved meals survive a full quit and reopen in a normal window at the same address.

The stack and screens are not decided yet; the architect and UX designer settle them. Screen text is English; recipe names stay Dutch.

## Requirements

- **E01-REQ-01 — Open the current week:** WHEN the customer opens the planner, the planner shall show the seven days of the week containing today (Europe/Brussels device clock) with the meals planned on each day.
- **E01-REQ-02 — Empty days:** WHEN a day has no planned meal, the planner shall show that day as empty.
- **E01-REQ-03 — Step between weeks:** WHEN the customer selects previous or next week, the planner shall show the adjacent ISO year-week, Monday to Sunday, with its planned meals.
- **E01-REQ-04 — Browse recipes:** WHEN the customer chooses to add a meal, the planner shall list every recipe in the supplied catalogue by its catalogue name.
- **E01-REQ-05 — Schedule a recipe:** WHEN the customer chooses a recipe and a date inside the open week and confirms, the planner shall save a planned meal with its own identity, that date and the recipe `@id`, and shall show it on that day.
- **E01-REQ-06 — More than one meal a day:** WHEN the customer schedules a meal on a day that already has a planned meal, the planner shall show all planned meals of that day.
- **E01-REQ-07 — Same recipe twice in a day:** WHEN the customer schedules a recipe on a day that already holds that recipe, the planner shall save it as a separate planned meal.
- **E01-REQ-08 — Invalid choice:** IF the date lies outside the open week or the recipe is not in the catalogue, THEN the planner shall not save the meal, shall tell the customer why, and shall leave the saved plan unchanged.
- **E01-REQ-09 — Save failure:** IF saving fails, THEN the planner shall not show the meal as saved, shall show a clear message, and shall leave the last saved plan intact.
- **E01-REQ-10 — Return later:** WHEN the customer fully quits the browser or app, reopens it in a normal window at the same address and goes to the same week, the planner shall show every saved meal on its saved date.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Week boundaries), `INV-2` (Catalogue only), `INV-3` (Empty days), `INV-4` (Own identity), `INV-5` (Honest saving)
- Must not change: any recipe record; the catalogue is read-only.
- Out here: opening a planned meal (story 2), moving or removing a meal (epic-change-the-plan), a double press on Save (open question).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | Device date inside 2027-W01 | Seven days Mon 4 Jan to Sun 10 Jan 2027 shown | Live app with the clock set |
| E01-REQ-01 | Device date Sun 3 Jan 2027 | Week 2026-W53 (Mon 28 Dec to Sun 3 Jan) shown, not 2027-W01 | Live app with the clock set |
| E01-REQ-02 | New plan, nothing saved | All seven days empty | Live app |
| E01-REQ-03 | From 2027-W01 select previous | 2026-W53 shown; 1 to 3 Jan 2027 are in it | Live app |
| E01-REQ-04 | Choose to add a meal | All 11 catalogue recipes listed; the pending buche is absent | Live app, compare with `data/recipes/` |
| E01-REQ-05 | Pompoenrisotto met pecorino (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`), Tue 5 Jan 2027 | Shown on Tuesday 5 Jan | Live app |
| E01-REQ-05 | Same recipe on Mon 4 Jan and Sun 10 Jan 2027 | Shown on the first and last day of the week | Live app |
| E01-REQ-06 | A second, different recipe on Tue 5 Jan | Both shown on Tuesday | Live app |
| E01-REQ-07 | Pompoenrisotto again on Tue 5 Jan | Two separate entries on Tuesday | Live app |
| E01-REQ-08 | Date Sun 3 Jan 2027 while 2027-W01 is open, or Mon 11 Jan | Not saved; message names the week problem; plan unchanged | Negative UI check |
| E01-REQ-08 | Recipe `@id` not in the catalogue | Not saved; message; plan unchanged | Negative test at the planner's public seam |
| E01-REQ-09 | Storage forced to fail | No meal shown as saved; message; prior meals intact | Negative test with storage failure injected |
| E01-REQ-10 | Save a meal, fully quit, reopen in a normal window, go to 2027-W01 | Meal on Tue 5 Jan | Live app, manual restart |

Verify: Open the planner, step to 2027-W01, schedule Pompoenrisotto met pecorino on Tuesday 5 January, quit the browser fully, reopen it in a normal window at the same address, return to 2027-W01 and see it on Tuesday 5 January.

## References

- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md#state-patterns and #key-flows
- design — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/mockups/planner.html (interactive prototype; the spine wins on conflict)
- parent — initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/epic-plan-and-revisit-a-week.md, section Requirements
- rules — initiative-store/exercise/04-business-rules.md, BR1 to BR5
- data — initiative-store/exercise/data/README.md

## Notes

- Open question: What does a double press on Save store? Same-day duplicates are allowed (user decision 2026-12-29), so the product must tell a double press from an intentional duplicate. Owner: analyst with the team. Settle before the build, or leave out of the first demo.
- Assumption: Today is read from the device clock; the stored week is an ISO year-week.
- Decision (2026-12-29): UX design done; build the screens from EXPERIENCE.md and DESIGN.md. Open: web page vs native app, to be settled by the architect.
