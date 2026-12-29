---
tracker_id: ""
type: initiative
title: "Customers decide what to cook this week and find those decisions again"
okrs: [OKR-1, OKR-2, OKR-3]
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/exercise/data/README.md
companions:
  - initiative-store/initiative-plan-my-week/open-questions-by-role.md
risk: low
---

# Plan my week

## Description

Xtra customers get a weekly view where they schedule recipes from the supplied catalogue, return to the same week later, open a planned meal to read its recipe, and change their mind. The first release proves that planning is useful on its own, without shopping lists or checkout. Inputs: the five exercise files in `sources:`.

## Outcome

One simulated Xtra customer decides what to cook on several days of a week and finds those decisions again, measured by OKR-1 to OKR-3.

## OKRs

<!-- Targets are proposed validation targets for the fictional case, not current results or workshop pass criteria. Source gives one target per key result, so it sits in Good. -->

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 (KR1) | Participants who schedule three meals on different days within three minutes, without help | None | — | At least 8 of 10 | — | Observe a first-use task from the weekly view; count completions within the time limit | E01 |
| OKR-2 (KR2) | Participants who reopen the plan and correctly name what is scheduled for a specified day within 30 seconds | None | — | At least 9 of 10 | — | Separate retrieval task after closing the planner | E01 |
| OKR-3 (KR3) | Pilot participants who plan a meal in week one and also plan a meal for the following week | None | — | At least 4 of 10 | — | Count repeat planners over a two-week pilot; early signal, not proof of adoption | E01, E02 (supports) |

## Capabilities

<!-- IDs are the brief's R1 to R5, verbatim. -->

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| R1 | See the days of a selected week and what is planned on each day | E01 | OKR-1, OKR-2 |
| R2 | Browse the supplied recipes and schedule one on a day in that week | E01 | OKR-1 |
| R3 | Leave the planner, return to the same week and see the saved meals on the correct days | E01 | OKR-2, OKR-3 |
| R5 | Open a planned meal and see its recipe details: name, category, yield, ingredients, preparation steps | E01 | OKR-1, OKR-2 |
| R4 | Move or remove a planned meal without changing the original recipe | E02 | OKR-3 |

## Invariants

<!-- INV-1..INV-6 restate the brief's BR1..BR6 in order; INV-7 and INV-8 come from the brief's information model and the user's 2026-12-29 decisions. -->

- **INV-1 — Week bounds (BR1):** The planner shall run a week from Monday to Sunday and accept a meal only on a date inside the week it is added to.
- **INV-2 — Catalogue only (BR2):** IF a selected recipe is not in the supplied catalogue, THEN the planner shall not save the meal and shall tell the customer what happened.
- **INV-3 — Empty days (BR3):** The planner shall treat a day with no planned meal as valid.
- **INV-4 — Own identity (BR4):** The planner shall give each planned meal its own identity, including when the same recipe is planned on different dates.
- **INV-5 — Honest saving (BR5):** IF saving a meal fails, THEN the planner shall not show it as saved and shall leave the last saved plan intact.
- **INV-6 — Isolated change (BR6):** WHEN a planned meal is moved or removed, the planner shall change only that entry and shall not edit the recipe or any other planned meal.
- **INV-7 — Recipe by reference:** The planner shall store only the recipe `@id` with a planned meal and shall read name, category, yield, ingredients and preparation steps from the catalogue each time they are shown.
- **INV-8 — No duplicate on a day:** IF a request would plan a recipe on a date that already holds that recipe, THEN the planner shall add no second entry and shall show the customer a message that the recipe is already planned for that day.

## Done when

- A first-use task from the weekly view lets at least 8 of 10 participants schedule three meals on different days within three minutes without help (OKR-1).
- After closing and reopening the planner, at least 9 of 10 participants name the meal scheduled for a given day within 30 seconds (OKR-2).
- A meal saved on one date is still on that date after a full browser or app restart in a normal window (INV-5).
- A planned meal opens to the catalogue's name, category, yield, ingredients and steps, and the plan holds no copy of them (INV-7).
- A moved or removed meal leaves the recipe and all other planned meals unchanged (INV-6).
- Over a two-week pilot, at least 4 of 10 participants who plan in week one also plan a meal in the following week (OKR-3).

## Boundaries

- Non-goal: recipe authoring, generated meal plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services and production deployment.
- Non-goal: recipe images (the catalogue has none) and following or fetching a recipe's `isBasedOn` link; showing it as text is allowed.
- Touch point: recipe catalogue `initiative-store/exercise/data/recipes/*.recipe.jsonld` (11 read-only recipes) — read for browsing and for recipe details; owner: supplied fixture, no epic edits it. `data/pending/` is not part of the catalogue.
- Touch point: UI and local storage approach — chosen by the team during design and architecture; owner: E01.

## References

- source — initiative-store/exercise/01-lean-business-case.md, Objective and key results
- source — initiative-store/exercise/02-scope-and-requirements.md, R1 to R5, First slice, Working assumptions
- source — initiative-store/exercise/03-information-model.md
- source — initiative-store/exercise/04-business-rules.md, BR1 to BR6
- source — initiative-store/exercise/05-customer-journey.md
- companion — initiative-store/initiative-plan-my-week/open-questions-by-role.md, open questions grouped by the role who answers them

## Notes

- Decision: 2026-12-29 — two epics: E01 plan meals on a week (R1, R2, R3, R5), then E02 change my plans (R4). R5 stays in E01 because it needs a saved meal; E02 waits on E01 being verified.
- Decision: 2026-12-29 — a day can hold more than one planned meal.
- Decision: 2026-12-29 — the same recipe cannot be planned twice on the same date; different dates stay allowed (INV-4, INV-8).
- Decision: 2026-12-29 — a repeated Save of the same recipe and date adds no entry and shows an already-planned message (INV-8).
- Assumption: Today is the device clock read in Europe/Brussels, and the planner opens on the week containing today. Weeks are ISO year-week, Monday to Sunday: 1 to 3 January 2027 belong to 2026-W53.
- Assumption: R1 includes stepping to the previous or next week, so the demo week of 4 January 2027 is reachable and never hard-coded.
- Assumption: A restart means fully quitting and reopening the browser or app at the same address in a normal window; private windows do not count. Screen text is English, recipe content stays Dutch, and the solution needs no installs beyond what the work laptop has.
- Decision: 2026-12-29 — UX-1 to UX-5 settled by the user: message wording as proposed, day first then recipe, a plan-could-not-be-loaded state (E01-REQ-16), confirm once before removing (E02-REQ-09, E02-REQ-10), and move reusing the day buttons with week arrows.
- Decision: 2026-12-29 — story 1 includes several meals per day, the duplicate rule and message, the same recipe on different dates, and invalid or failed saves (PO-2).
- Decision: 2026-12-29 — Winston settled UI and storage (ARCH-1, ARCH-2); see `arch-spine-plan-my-week/`.
- Open question: Real brand colours for Xtra (UX-6). Owner: facilitator or Xtra; before a demo.
