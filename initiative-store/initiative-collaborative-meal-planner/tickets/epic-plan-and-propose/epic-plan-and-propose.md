---
tracker_id: ""
type: epic
title: "Plan and propose"
parent: "initiative-collaborative-meal-planner"
covers: ["CAP-1"]
okrs: []
invariants: ["INV-1", "INV-7", "INV-8", "INV-9", "INV-10", "INV-11", "INV-12", "INV-13", "INV-19", "INV-20", "INV-23", "INV-28"]
sources: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
companions: []
after: []
refined: false
risk: medium
---

# Plan and propose

## Description

A user creates a plan and adds meals to days, alone, each meal in a slot of its day. Cut from the PRD epic map (E01, CAP-1) and the requirements workbook (US-01 to US-12). Stories are thin entries in `tickets/tickets.toml` until someone picks one up.

## Outcome

A user creates a plan and adds meals to days, alone, each meal in a slot of its day.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| none | This epic moves counter-metrics CM-1 (first plan stays fast) and CM-2 (plans are findable), not an OKR | | | | | First-use and retrieval tasks | all stories |

## Invariants

- **INV-1 — Votes advise:** The planner shall keep the final choice for every meal, whatever the votes are.
- **INV-7 — Week:** The system shall treat a week as Monday to Sunday, and a meal's date shall belong to the week it is added to (BR1).
- **INV-8 — Catalogue recipes only:** IF a meal does not refer to a catalogue recipe, THEN the system shall not save, propose or accept votes on it, and shall tell the user (BR2).
- **INV-9 — Empty days:** The system shall allow days with no meals (BR3).
- **INV-10 — Repeat recipes:** The system shall allow the same recipe on different dates, each planned meal having its own identity (BR4).
- **INV-11 — Saved means saved:** The system shall show a saved meal on its saved date when the week is reopened, and IF saving fails, THEN the system shall not show the meal as saved (BR5).
- **INV-12 — Edits stay local:** The system shall apply moving or removing a planned meal to that entry only (BR6).
- **INV-13 — Several meals per day:** The system shall allow several meals on one day, and a day's vote shall pick one winner while the planner may add more.
- **INV-19 — Brief working rules:** The system shall read "today" from the device clock in the Europe/Brussels time zone, shall open on the week that contains today, shall let the user step to the previous and next week, shall show screen text in English while recipe content stays as in the Dutch catalogue, and shall keep stored data after the browser or app is fully closed and reopened in a normal window. It shall need no installs beyond what a locked-down work laptop already has.
- **INV-20 — A plan is one week:** The system shall hold a plan as exactly one ISO week (Monday to Sunday, so 1 to 3 January 2027 belong to week 2026-W53), and the share link shall share that week only. Days that cross a week boundary belong to two plans, each with its own link.
- **INV-23 — Same recipe twice:** The system shall allow the same recipe twice on one day as two separate meals only in different meal slots, and IF the user adds the same recipe twice to the same slot of the same day, THEN the system shall save nothing and tell the user. IF the user saves twice, THEN the system shall create one meal only.
- **INV-28 — Meal slots:** The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), shall require a slot for every meal, and shall allow one slot to hold several different recipes (for example a dinner of starter, main and dessert). The week view shall group a day's meals by slot.

## Done when

- A user can create a plan, add 3 meals on different days, each in a slot, and find the plan again after a restart (CM-1, CM-2; INV-23, INV-28).

## Boundaries

- Non-goal: real login for voters, checkout or payment, and groups outside a household (PRD Scope).
- Touch point: the Collect and Go basket is a stub in the exercise.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/initiative-collaborative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Epic map (E01)
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories and Test Cases (US-01 to US-12)

## Notes

- Decision: epic and story split taken from the PRD epic map and the requirements workbook, 2026-12-29 (Suresh, PO).
