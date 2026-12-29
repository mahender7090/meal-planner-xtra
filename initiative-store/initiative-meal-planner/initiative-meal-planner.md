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
companions: []
after: []
risk: low
---

# Meal Planner: plan my week

## Description

Xtra customers get a weekly view where they schedule catalogue recipes on days and meal slots, leave, and return to the same saved plan. The first release proves planning is useful on its own, without shopping lists or checkout. Built for the exercise with one simulated customer.

## Outcome

A customer schedules recipes on the days of a week and finds those choices again, measured by KR1 to KR3 below.

## OKRs

These are proposed validation targets for the fictional case, not current Xtra results.

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | KR1: participants who schedule three meals on different days within three minutes without help | None | 8 of 10 | not set | not set | Observe a first-use task from the weekly view | E01 |
| OKR-2 | KR2: participants who reopen the plan and name what is planned for a given day within 30 seconds | None | 9 of 10 | not set | not set | Separate retrieval task after closing the planner | E01 |
| OKR-3 | KR3: pilot participants who plan in week one and also schedule a meal for the following week | None | 4 of 10 | not set | not set | Count repeat planners over a two-week pilot (early signal only) | E02 |

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Plan a week and find it again (source R1, R2, R3, R5): see a week, schedule a recipe on a day and slot, return to the same week, open a planned meal to see its recipe | E01 | OKR-1, OKR-2 |
| CAP-2 | Change your mind (source R4): move or remove a planned meal without changing the recipe | E02 | OKR-3 |

## Invariants

- **INV-1 — Reference, never copy:** The planner shall store only the recipe `@id` with each planned meal and shall read name, category, yield, ingredients and preparation steps from the catalogue each time it shows them.
- **INV-2 — Catalogue is read-only:** The planner shall leave every recipe record unchanged.
- **INV-3 — Valid recipe only:** IF the selected recipe is not in the supplied catalogue, THEN the planner shall not save the meal and shall tell the customer why.
- **INV-4 — Date inside the week:** IF a meal's date is outside the week it is added to, THEN the planner shall not save the meal and shall tell the customer why.
- **INV-5 — Saved means saved:** IF saving fails, THEN the planner shall not show the meal as saved and shall leave the last saved plan intact.
- **INV-6 — Week and today:** The planner shall identify a week by its ISO year-week, Monday to Sunday, and shall read today from the device clock in the Europe/Brussels time zone.
- **INV-7 — Change touches one entry:** WHEN the customer moves or removes a planned meal, the planner shall change only that planned meal.
- **INV-8 — Language:** The planner shall show screen text in English and recipe names and content exactly as the catalogue holds them.
- **INV-9 — Text only, no fetching:** The planner shall show a recipe's source (`isBasedOn`) as text only and shall not follow or fetch it, and shall show no recipe images.
- **INV-10 — Planned meal identity:** The planner shall give each planned meal its own identity, so the same recipe can appear on several dates or slots.

## Done when

- A customer schedules a recipe on a day and slot, reloads the page or restarts the app in a normal window, and sees the meal on the same day (INV-5).
- Opening a planned meal shows the catalogue's name, category, yield, ingredients and steps (INV-1, INV-9).
- A second planned meal appears in the same week, including a second meal on the same day (OKR-1).
- The team explains how it would test KR1 to KR3 with customers (OKR-1, OKR-2, OKR-3).
- Moving or removing a meal leaves the recipe and other meals unchanged, once the first slice is verified (INV-7).

## Boundaries

- Non-goal: recipe authoring, generated meal plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services and production deployment.
- Non-goal: building R4 before the first slice (E01) is verified.
- Non-goal: needing installs on the work laptop; prefer what is already present.
- Touch point: recipe catalogue (`initiative-store/exercise/data/recipes/*.recipe.jsonld`) — read-only lookup by `@id`; owner: supplied fixture. The `pending/` buche record is not part of the catalogue.

## References

- source — initiative-store/exercise/01-lean-business-case.md, Objective and key results
- source — initiative-store/exercise/02-scope-and-requirements.md, requirements R1 to R5 and working assumptions
- source — initiative-store/exercise/03-information-model.md, meal plan, planned meal, recipe
- source — initiative-store/exercise/04-business-rules.md, BR1 to BR6
- source — initiative-store/exercise/05-customer-journey.md, journey table

## Notes

- Decision: 2026-12-29 (PO-Prasad) A day can hold several planned meals, each in a slot: breakfast, lunch, dinner or snack. This adds a slot to the planned meal beyond the information model's date and recipe reference.
- Decision: 2026-12-29 (PO-Prasad) The same recipe twice on one day is allowed, for example at lunch and dinner.
- Decision: 2026-12-29 (PO-Prasad) On a repeated save, the planner asks the customer to confirm before adding again.
- Decision: 2026-12-29 (PO-Prasad) Several snacks per day are allowed.
- Decision: 2026-12-29 (PO-Prasad) The first story needs all of the decisions above.
- Decision: 2026-12-29 (PO-Prasad) Split approved: E01 plan a week and find it again (first slice), E02 change your mind (after E01).
- Decision: 2026-12-29 (PO-Prasad) Adding a recipe that is already planned on the same date, in any slot, prompts the customer to confirm. Confirming saves it as another planned meal. This replaces the earlier same-slot assumption.
- Decision: 2026-12-29 (PO-Prasad) A day holds at most 3 snacks.
- Decision: 2026-12-29 (PO-Prasad) The customer must choose a slot for every planned meal.
- Decision: 2026-12-29 (PO-Prasad) Removing a planned meal asks the customer to confirm first.
- Decision: 2026-12-29 (PO-Prasad) Sally (UX) checks the screens in a fresh chat before the remaining stories are detailed. An architecture spine now exists (see the next note), which supersedes the earlier "no architecture companion; the builder chooses storage" decision.
- Decision: 2026-12-29 (PO-Prasad) Architecture (Winston) is in place: [arch-spine-meal-planner](arch-spine-meal-planner/arch-spine-meal-planner.md). Stack: GraphQL BFF on Node.js, TypeScript and Fastify in `bff/`, Node.js backend in `backend/`, React Native with Expo in `mobile-app/`. Storage is SQLite through Node's built-in `node:sqlite`, settled by the spine (AD-6), so the builder no longer chooses it. The backend reads the catalogue directly from `initiative-store/exercise/data/recipes/`. The demo runs in a browser and on a phone with Expo Go.
- Decision: 2026-12-29 (PO-Prasad) Moving a planned meal triggers the same-day repeat prompt and the 3-snack limit, like adding one.
- Parked: KR3 needs a two-week pilot that the exercise does not build; no instrumentation owner. E02 owns OKR-3 on paper only.
