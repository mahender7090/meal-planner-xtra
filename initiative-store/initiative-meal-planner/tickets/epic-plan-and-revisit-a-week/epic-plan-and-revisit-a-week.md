---
tracker_id: ""
type: epic
title: "Customers plan meals in a week and find them again"
parent: initiative-meal-planner
covers: ["R1", "R2", "R3", "R5"]
okrs: ["OKR-1", "OKR-2"]
invariants: ["INV-1", "INV-2", "INV-3", "INV-4", "INV-5", "INV-7", "INV-8"]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
companions:
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
after: []
status: done
refined: true
risk: medium
---

# Customers plan meals in a week and find them again

## Description

The first slice to build. A customer opens the planner on the current week, steps to other weeks, schedules a catalogue recipe on a day, returns after a full restart and still sees the meal on that day, and opens it to read the recipe. Parent: [initiative-meal-planner](../../initiative-meal-planner.md).

## Outcome

A customer plans meals on several days and finds the same meals on the same days later, with the recipe one tap away (OKR-1, OKR-2).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Participants scheduling three meals on different days within three minutes, unaided | None | 8 of 10 | — | — | Observed first-use task | S1 |
| OKR-2 | Participants reopening the plan and naming a day's meal within 30 seconds | None | 9 of 10 | — | — | Separate retrieval task | S1, S2 |

## Invariants

Inherited from the initiative: INV-1 Week boundaries, INV-2 Catalogue only, INV-3 Empty days, INV-4 Own identity, INV-5 Honest saving, INV-7 Reference, not copy, INV-8 No outbound fetch.

## Requirements

- **E01-REQ-01 — Open the current week (R1):** WHEN the customer opens the planner, the planner shall show the seven days of the week that contains today, today being the device clock read in the Europe/Brussels time zone, with the meals planned on each day.
- **E01-REQ-02 — Empty days (R1):** WHEN a day has no planned meal, the planner shall show that day as empty.
- **E01-REQ-03 — Step between weeks (R1):** WHEN the customer selects previous or next week, the planner shall show the adjacent ISO year-week, Monday to Sunday, with its planned meals.
- **E01-REQ-04 — Browse recipes (R2):** WHEN the customer chooses to add a meal, the planner shall list every recipe in the supplied catalogue by its catalogue name.
- **E01-REQ-05 — Schedule a recipe (R2):** WHEN the customer chooses a recipe and a date inside the open week and confirms, the planner shall save a planned meal with its own identity, that date and the recipe `@id`, and shall show it on that day.
- **E01-REQ-06 — More than one meal a day (R2):** WHEN the customer schedules a meal on a day that already has a planned meal, the planner shall show all planned meals of that day.
- **E01-REQ-07 — Same recipe twice in a day (R2):** WHEN the customer schedules a recipe on a day that already holds that recipe, the planner shall save it as a separate planned meal.
- **E01-REQ-08 — Invalid choice (R2):** IF the date lies outside the open week or the recipe is not in the catalogue, THEN the planner shall not save the meal, shall tell the customer why, and shall leave the saved plan unchanged.
- **E01-REQ-09 — Save failure (R2):** IF saving fails, THEN the planner shall not show the meal as saved, shall show a clear message, and shall leave the last saved plan intact.
- **E01-REQ-10 — Return later (R3):** WHEN the customer fully quits the browser or app, reopens it in a normal window at the same address and goes to the same week, the planner shall show every saved meal on its saved date.
- **E01-REQ-11 — Open a planned meal (R5):** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps, read from the catalogue by the recipe `@id` at that moment.
- **E01-REQ-12 — Source as text (R5):** WHERE a recipe has a source (`isBasedOn`), the planner shall show it as text and shall not follow or fetch it.
- **E01-REQ-13 — Nothing copied (R5):** The planner shall store no recipe detail beyond the `@id` in a planned meal.

OKR-1 and OKR-2 are measured by observing people, not by in-product instrumentation, so no `(OKR-N)` telemetry clause is written. Parked: instrumentation, out of the exercise.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Plan meals in a week and see them after a restart | E01-REQ-01 to E01-REQ-10 | INV-1, INV-2, INV-3, INV-4, INV-5 | OKR-1, OKR-2 |
| **S2** | Open a planned meal and read its recipe | E01-REQ-11 to E01-REQ-13 | INV-7, INV-8 | OKR-2 |

## Done when

- On the demo week of 4 January 2027, a person schedules *Pompoenrisotto met pecorino* on Tuesday 5 January and sees it on that day (E01-REQ-05, INV-1).
- After a full quit and reopen in a normal window, week 2027-W01 still shows it on 5 January (E01-REQ-10, INV-5; OKR-2).
- Opening the meal shows name, category, yield, ingredients and steps from the catalogue (E01-REQ-11, INV-7).
- A second meal, on another day and on the same day, shows correctly if time permits (E01-REQ-06, E01-REQ-07).

## Boundaries

- Non-goal: moving or removing a planned meal. Owner: epic-change-the-plan.
- Non-goal: recipe search, filters, images, shopping lists.
- Touch point: recipe catalogue `initiative-store/exercise/data/recipes/`, read-only; owner: the exercise.

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, section Capabilities
- business rules — initiative-store/exercise/04-business-rules.md
- journey — initiative-store/exercise/05-customer-journey.md

## Notes

- Decision (2026-12-29, user): A day may hold more than one planned meal (E01-REQ-06).
- Decision (2026-12-29, user): The same recipe may be planned twice on the same day (E01-REQ-07).
- Decision (2026-12-29, user): Story split approved: S1 plan and persist, S2 recipe details.
- Open question: What does a double press on Save store, given same-day duplicates are allowed? Owner: analyst with the team. Not covered by a requirement until answered.
- Assumption: Pressing previous or next week is the way to reach the demo week; no date picker (brief, working assumptions).
- Decision (2026-12-29, user): Epic 1 confirmed complete after both stories were built and verified (49 unit tests at the time of story 1, 56 later, 28 and 11 live checks, 15 end-to-end journeys). Known bug: day chips are 42 px wide on 360 px screens (spec: 48 px), tracked as the expected-failure journey J15; Sally fixes it in epic 2's design.
- Parked: OKR-3 belongs to epic-change-the-plan and the pilot; not built here.
- Decision (2026-12-29): UX design done in ux-epic-plan-and-revisit-a-week/ (DESIGN.md, EXPERIENCE.md, mockups/planner.html).
