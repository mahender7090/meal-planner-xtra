---
tracker_id: ""
type: epic
title: "Customers plan meals on a week and find them again"
parent: initiative-plan-my-week
covers: [R1, R2, R3, R5]
okrs: [OKR-1, OKR-2, OKR-3]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-8]
sources:
  - initiative-store/initiative-plan-my-week/initiative-plan-my-week.md
companions:
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml
after: []
refined: true
risk: medium
---

# Customers plan meals on a week and find them again

## Description

This is the first slice of the brief: a customer opens a week, schedules catalogue recipes on its days, reopens the same week after a restart and opens a planned meal to read its recipe. It carries the riskiest path first: save, persist, retrieve, and display from the catalogue. Scope and requirements are agreed.

## Outcome

A customer schedules one or more recipes on days of a chosen week, finds them on the same days after a restart, and reads each planned recipe's details, supporting OKR-1, OKR-2 and OKR-3.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Participants who schedule three meals on different days within three minutes, without help | None | — | At least 8 of 10 | — | First-use task from the weekly view | S1, S2 |
| OKR-2 | Participants who reopen the plan and name the meal on a given day within 30 seconds | None | — | At least 9 of 10 | — | Separate retrieval task | S1, S2 |
| OKR-3 | Week-one planners who also plan a meal for the following week | None | — | At least 4 of 10 | — | Two-week pilot count; E02 supports | S1 |

## Invariants

Binding from the initiative: INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-8 (see `initiative-plan-my-week.md`). INV-6 belongs to E02.

## Requirements

<!-- Derived from the initiative's R1, R2, R3, R5 and INV-1 to INV-8; wording is EARS. -->

- **E01-REQ-01 — Open on this week (R1):** WHEN the customer opens the planner, the planner shall show the seven days Monday to Sunday of the ISO week that contains today, with today read from the device clock in the Europe/Brussels time zone, and the planned meals under each day.
- **E01-REQ-02 — Step between weeks (R1):** WHEN the customer selects the previous or next week, the planner shall show the days and planned meals of that week.
- **E01-REQ-03 — Empty days (R1, INV-3):** WHILE a day has no planned meal, the planner shall show that day as empty and valid.
- **E01-REQ-04 — Browse recipes (R2):** WHEN the customer opens recipe browsing, the planner shall list the recipes of the supplied catalogue by their catalogue name.
- **E01-REQ-05 — Schedule a meal (R2, INV-4, INV-7):** WHEN the customer confirms a recipe and a date in the open week, the planner shall save a planned meal with its own identity and the recipe `@id`, and shall show it on that date. (OKR-1)
- **E01-REQ-06 — Several meals per day (R2):** WHEN the customer schedules a different recipe on a day that already holds a planned meal, the planner shall show both planned meals on that day.
- **E01-REQ-07 — Same recipe on other dates (INV-4):** WHEN the customer schedules a recipe that is already planned on another date, the planner shall save a separate planned meal for the new date.
- **E01-REQ-08 — No duplicate on a day (INV-8):** IF a request would plan a recipe on a date that already holds that recipe, including a repeated Save, THEN the planner shall add no second entry and shall show a message that the recipe is already planned for that day.
- **E01-REQ-09 — Date inside the week (INV-1):** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer why.
- **E01-REQ-10 — Recipe in the catalogue (INV-2):** IF the chosen recipe is not in the supplied catalogue, THEN the planner shall not save the meal and shall tell the customer why.
- **E01-REQ-11 — Honest saving (INV-5):** IF saving a meal fails, THEN the planner shall not show the meal as saved, shall leave the last saved plan intact and shall tell the customer the save failed.
- **E01-REQ-12 — Meals survive a restart (R3, INV-5):** WHEN the customer reopens the planner after fully quitting and restarting the browser or app in a normal window at the same address, the planner shall show every saved planned meal on its saved date in its week. (OKR-2, OKR-3)
- **E01-REQ-13 — Open a planned meal (R5, INV-7):** WHEN the customer opens a planned meal, the planner shall read the recipe from the catalogue by its `@id` and show its name, category, yield, ingredients and preparation steps, in text only and without copying them into the plan. (OKR-1, OKR-2)
- **E01-REQ-14 — Recipe source as text (R5):** WHERE a recipe has an `isBasedOn` source, the planner shall show it as plain text and shall not follow or fetch it.
- **E01-REQ-15 — Recipe not found (R5, INV-7):** IF the recipe of a planned meal cannot be found in the catalogue when the meal is opened, THEN the planner shall tell the customer and shall leave the planned meal unchanged.
- **E01-REQ-16 — Plan could not be loaded:** IF the planner cannot load the saved plan, THEN the planner shall tell the customer the plan could not be loaded, shall offer to try again, and shall not show the week as empty.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Customers plan and keep meals on a week | E01-REQ-01 to E01-REQ-12, E01-REQ-16 | INV-1, INV-2, INV-3, INV-4, INV-5, INV-8 | OKR-1, OKR-2, OKR-3 |
| **S2** | Customers read the recipe of a planned meal | E01-REQ-13 to E01-REQ-15 | INV-7 | OKR-1, OKR-2 |

## Done when

- A customer schedules a recipe on a date, restarts the browser or app, reopens the same week and sees the meal on that date (INV-5).
- A day holds more than one planned meal, and the same recipe on one date is refused with an already-planned message (INV-8).
- A planned meal opens to the catalogue's name, category, yield, ingredients and steps, with nothing copied into the plan (INV-7).
- A first-use task and a retrieval task can be run against the week view to measure OKR-1 and OKR-2.
- The demo week of 4 January 2027 is reachable by stepping weeks and is not hard-coded.

## Boundaries

- Non-goal: moving or removing a planned meal (E02, `epic-change-my-plans`).
- Non-goal: everything the initiative lists as out of scope.
- Touch point: recipe catalogue `initiative-store/exercise/data/recipes/` — read-only; owner: supplied fixture.

## References

- parent — initiative-store/initiative-plan-my-week/initiative-plan-my-week.md, sections Capabilities and Invariants
- source — initiative-store/exercise/02-scope-and-requirements.md, First slice to build
- source — initiative-store/exercise/04-business-rules.md

## Notes

- Decision: 2026-12-29 — UX and architecture questions go to Sally and Winston through `open-questions-by-role.md` and are answered when they start their work; the user chose not to hold story slicing for them.
- Decision: 2026-12-29 — keep E01-REQ-15: when a planned meal's recipe cannot be found in the catalogue, the planner tells the customer and leaves the meal unchanged. The brief does not state it; the user added it.
- Decision: 2026-12-29 — the user accepted the UX wording and placement of messages (UX-1) in `ux-epic-plan-meals-on-a-week/EXPERIENCE.md`, State Patterns and the microcopy table of the run summary.
- Decision: 2026-12-29 — the customer chooses the day first, then the recipe (UX-4).
- Decision: 2026-12-29 — add a plan-could-not-be-loaded state with a try-again action (UX-5); written as E01-REQ-16.
- Decision: 2026-12-29 — Winston settled UI and storage (ARCH-1, ARCH-2): React Native app, GraphQL BFF on Node.js, .NET backend, SQLite file; see the architecture companions.
- Open question: Real brand colours for Xtra, if any (UX-6). Owner: facilitator or Xtra; needed before a demo.
- Decision: 2026-12-29 — story 1 is not a bare tracer. It includes several meals per day, the duplicate rule and message (INV-8), the same recipe on different dates (INV-4), and invalid or failed saves (INV-2, INV-5), besides one recipe on one date saved, reloaded and opened. Answers PO-2.
