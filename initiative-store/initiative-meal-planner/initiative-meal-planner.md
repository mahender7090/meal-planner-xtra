---
tracker_id: ""
type: initiative
title: "Customers decide what to cook this week and find those decisions again"
okrs: ["OKR-1", "OKR-2", "OKR-3"]
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
companions: []
after: []
risk: medium
---

# Plan my week

## Description

Xtra customers get a weekly view where they schedule catalogue recipes on days, return to the same week later and open a planned meal to read its recipe. The first release proves that planning is useful on its own, with no shopping list or checkout. One simulated customer; the exercise demonstrates KR1 and KR2 only.

## Outcome

A customer decides what to cook on several days of a week and finds those decisions again (OKR-1, OKR-2, OKR-3).

## OKRs

Targets are proposed validation targets for the fictional case, not current Xtra results.

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | KR1: participants who schedule three meals on different days within three minutes, without help | None (fictional case) | 8 of 10 | — | — | Observed first-use task from the weekly view | epic-plan-and-revisit-a-week |
| OKR-2 | KR2: participants who reopen the plan and correctly identify what is scheduled for a specified day within 30 seconds | None (fictional case) | 9 of 10 | — | — | Separate retrieval task after closing the planner | epic-plan-and-revisit-a-week |
| OKR-3 | KR3: pilot participants who plan in week one and also schedule a meal for the following week | None (fictional case) | 4 of 10 | — | — | Count repeat planners over a two-week pilot; early signal only | epic-change-the-plan (supports) |

## Capabilities

IDs are the brief's requirement IDs, kept verbatim.

| ID | Capability | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| R1 | See the days of a selected week and what is planned on each day | epic-plan-and-revisit-a-week | OKR-1, OKR-2 |
| R2 | Browse the supplied recipes and schedule a chosen recipe on a day in that week | epic-plan-and-revisit-a-week | OKR-1 |
| R3 | Leave the planner, return to the same week and see saved meals on the correct days | epic-plan-and-revisit-a-week | OKR-2, OKR-3 |
| R5 | Open a planned meal and see its recipe details: name, category, yield, ingredients and preparation steps | epic-plan-and-revisit-a-week | OKR-1, OKR-2 |
| R4 | Move or remove a planned meal without changing the original recipe | epic-change-the-plan | OKR-3 |

## Invariants

- **INV-1 — Week boundaries (BR1):** The planner shall treat a week as Monday through Sunday, identified by ISO year-week, and shall accept a meal only on a date inside the week it is added to.
- **INV-2 — Catalogue only (BR2):** IF a planned meal does not refer to a recipe in the supplied catalogue, THEN the planner shall not save it and shall tell the customer what happened.
- **INV-3 — Empty days (BR3):** The planner shall treat a week with empty days, or with no meals, as valid.
- **INV-4 — Own identity (BR4):** The planner shall give each planned meal its own identity.
- **INV-5 — Honest saving (BR5):** The planner shall show a meal as saved only after it is stored, and IF saving fails, THEN the planner shall leave the last saved plan intact and show a clear message.
- **INV-6 — Recipes untouched (BR6):** The planner shall change only the targeted planned meal when a meal is moved or removed, and shall never edit a recipe.
- **INV-7 — Reference, not copy:** The planner shall store only the recipe `@id` with a planned meal and shall read recipe details from the catalogue when it shows them.
- **INV-8 — No outbound fetch:** The planner shall show a recipe's `isBasedOn` source as text only and shall not follow or fetch it.

## Done when

- A first-time user schedules a recipe on a date of the demo week (4 January 2027) and sees it on the correct day (R1, R2, INV-1).
- After a full quit and reopen in a normal window at the same address, the same week shows the meal on the same day (R3, INV-5; OKR-2).
- Opening the planned meal shows the catalogue's name, category, yield, ingredients and steps, read at display time (R5, INV-7).
- Moving or removing a meal changes only that meal (R4, INV-6), once epic 2 is built.
- The team explains how it would test OKR-1 to OKR-3 with customers; the exercise itself demonstrates OKR-1 and OKR-2 behaviour only.

## Boundaries

- Non-goal: recipe authoring, generated meal plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services, production deployment.
- Non-goal: recipe images (the catalogue has none) and following any recipe source link.
- Non-goal: the title-only record in `initiative-store/exercise/data/pending/` is not in the catalogue and cannot be planned.
- Touch point: recipe catalogue (`initiative-store/exercise/data/recipes/*.recipe.jsonld`) — read-only source of recipes; owner: the exercise, not this initiative.

## References

- brief — initiative-store/exercise/01-lean-business-case.md
- requirements — initiative-store/exercise/02-scope-and-requirements.md, working assumptions
- information model — initiative-store/exercise/03-information-model.md
- business rules — initiative-store/exercise/04-business-rules.md
- journey — initiative-store/exercise/05-customer-journey.md

## Notes

- Decision (2026-12-29, user): A day may hold more than one planned meal. In scope.
- Decision (2026-12-29, user): The same recipe may be planned twice on the same day. In scope.
- Decision (2026-12-29, user): Epic split approved: plan-and-revisit first (R1, R2, R3, R5), change-the-plan second (R4). Epic 1 is cut into two stories.
- Decision (2026-12-29, user): Epic 2 scope: a meal moves to any day of the same week only; removing acts at once with Undo and no confirmation question.
- Open question: What does a double press on Save store, and how does the product tell it apart from an intentional same-day duplicate (BR4, brief question 3 and 4)? Owner: analyst with the team.
- Open question: Who decides the tie-break between a double Save and an intentional duplicate? Owner: the team.
- Assumption: "Same recipe twice on the same day" is read as allowed on purpose; each is its own planned meal (INV-4).
- Assumption: Stack, UI and local storage are decided later by the architect and UX designer.
