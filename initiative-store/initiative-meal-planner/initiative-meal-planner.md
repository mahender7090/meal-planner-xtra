---
tracker_id: ""
type: initiative
title: "Plan my week — Meal Planner"
parent: ""
covers: []
okrs: ["KR1", "KR2", "KR3"]
sources: [
  "initiative-store/exercise/01-lean-business-case.md",
  "initiative-store/exercise/02-scope-and-requirements.md",
  "initiative-store/exercise/03-information-model.md",
  "initiative-store/exercise/04-business-rules.md",
  "initiative-store/exercise/05-customer-journey.md"
]
companions: []
after: []
risk: low
---

<!-- Container contract: hold only the reconciled contract — Outcome, OKRs, verbatim Capabilities, EARS Invariants, Done when, Boundaries, typed References, and Notes. Full prose, the customer journey, and the data model stay in sources:. -->

# Plan my week — Meal Planner

## Description

Xtra customers who plan several meals currently have to remember their choices or keep a separate note; recipe search answers "what could I cook?" but not "what are we eating on Tuesday?". This initiative gives them a simple weekly view where they can schedule recipes from the bundled catalogue, leave and return to find their choices intact, open a planned meal to see what it takes to cook, and change their mind without disturbing other meals — proving planning is useful on its own, before any shopping list or checkout exists.

## Outcome

Customers can decide what to cook this week from a weekly view and reliably find those decisions again later, measured by first-use scheduling speed (KR1) and retrieval accuracy (KR2), with early repeat-use as a signal of lasting value (KR3).

## OKRs

<!-- Single pass/fail thresholds from the lean business case, not tiered bands; see Notes for the tiering assumption. -->

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| KR1 | Participants who can schedule three meals on different days within three minutes, unaided | n/a — no planner exists today | 8 of 10 | n/a (source gives one threshold) | n/a (source gives one threshold) | First-use task observed from the weekly view; count completions within the time limit | |
| KR2 | Participants who can reopen the plan and correctly identify what they scheduled for a specified day within 30 seconds | n/a — no planner exists today | 9 of 10 | n/a (source gives one threshold) | n/a (source gives one threshold) | Separate retrieval task run after closing the planner | |
| KR3 | Pilot participants who plan in week one and also schedule a meal for the following week | n/a — no pilot run yet | 4 of 10 | n/a (source gives one threshold) | n/a (source gives one threshold) | Count of repeat planners over a two-week pilot (early signal, not proof of sustained adoption) | |

## Capabilities

<!-- R1-R5 preserved verbatim from 02-scope-and-requirements.md; legacy non-PRD numbering, never renumbered. Owning Children filled when sliced into epics. -->

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| R1 | See the days of a selected week and what is planned on each day, with a way to step to the previous/next week | | KR1, KR2 |
| R2 | Browse the supplied recipes and schedule a chosen recipe on a day in that week | | KR1 |
| R3 | Leave the planner, return to the same week, and see saved meals on the correct days (survives a full restart) | | KR2, KR3 |
| R5 | Open a planned meal and see its recipe details (name, category, yield, ingredients, preparation steps) read live from the catalogue | | KR1, KR2 |
| R4 | Move or remove a planned meal without changing the original recipe (second slice — refine after R1-R3/R5 are verified) | | KR3 |

## Invariants

<!-- BR1-BR6 preserved verbatim from 04-business-rules.md. -->

- **INV-1 (BR1) — Date in week:** A planned meal's date shall belong to the Monday-Sunday week it is added to.
- **INV-2 (BR2) — Valid recipe reference:** IF a planned meal's recipe selection is not in the supplied catalogue, THEN the planner shall not save it and shall tell the customer what happened.
- **INV-3 (BR3) — Empty days allowed:** The planner shall treat a day with no planned meal as valid.
- **INV-4 (BR4) — Independent identity:** The planner shall allow the same recipe to be planned on different dates, each as its own planned meal with its own identity.
- **INV-5 (BR5) — Saved means shown:** IF a meal is saved successfully, THEN reopening the same week shall show it on its saved date; IF saving fails, THEN the planner shall not show it as saved.
- **INV-6 (BR6) — Isolated change:** Moving or removing a planned meal shall affect only that entry and shall not alter the recipe or any other planned meal.

## Done when

- A customer can schedule one recipe on one date within the open week (R1, R2) and the choice survives a full browser/app restart, shown back on the correct day (R3), satisfying INV-1, INV-2, INV-5.
- Opening that planned meal shows the recipe's name, category, yield, ingredients, and preparation steps read live from the catalogue by `@id`, never copied into the plan (R5).
- A second planned meal is demonstrated if time permits, including the same recipe on a different date, without disturbing the first (R4 scope; INV-4, INV-6).
- An invalid date (outside the open week) or an invalid recipe reference is rejected with a clear message, and the last saved plan remains intact (INV-1, INV-2, INV-5).
- The open analyst questions (see Notes) are answered with a worked example on real catalogue data, including the first/last day of a week and the days just outside it, before the first story is built.

## Boundaries

- Non-goal: recipe authoring, editing, or the pending/`buche-met-kerstboompjes-van-marsepein` draft record.
- Non-goal: generated meal plans or recommendations.
- Non-goal: allergy or nutrition advice.
- Non-goal: real login or household sharing — one simulated customer only.
- Non-goal: shopping lists or checkout.
- Non-goal: live recipe services — the catalogue is the bundled, read-only JSON-LD fixture set.
- Non-goal: production deployment.
- Touch point: recipe catalogue (`initiative-store/exercise/data/recipes/*.recipe.jsonld`) — read-only Schema.org Recipe fixtures, looked up by `@id`; owner: whichever epic implements R5.

## References

- brief — initiative-store/exercise/01-lean-business-case.md, Objective and key results
- requirements — initiative-store/exercise/02-scope-and-requirements.md, Scope table and working assumptions
- domain-model — initiative-store/exercise/03-information-model.md, Meal plan / Planned meal / Recipe
- business-rules — initiative-store/exercise/04-business-rules.md, BR1-BR6 and Questions for the analyst
- journey — initiative-store/exercise/05-customer-journey.md, Customer journey table
- data — initiative-store/exercise/data/recipes/, bundled read-only recipe catalogue (`@id` is the stable reference)

## Notes

- Assumption: the lean business case gives one pass/fail threshold per KR, not Passable/Good/Excellent bands; the OKR table's Good/Excellent cells are left blank rather than invented.
- Decision 2026-12-29: "Today" is the device clock in Europe/Brussels; the planner opens on the week containing today.
- Decision 2026-12-29: a week is identified by ISO year-week, Monday-Sunday (e.g. 1-3 Jan 2027 belong to 2026-W53, not 2027-W01).
- Decision 2026-12-29: R1 includes stepping to the previous/next week so the demo week of 4 Jan 2027 is reachable; the demo week is never hard-coded.
- Decision 2026-12-29: a "restart" (R3) means fully quitting and reopening the browser/app at the same address in a normal (non-private) window; a private/incognito window does not count.
- Decision 2026-12-29: screen text is English; recipe names and content stay exactly as in the catalogue (Dutch).
- Decision 2026-12-29: assume a locked-down work laptop — prefer a solution needing no installs beyond what is already present.
- Open question: can a day contain more than one planned meal? Base the answer on the supplied catalogue, not habit (owner: Analyst).
- Open question: is the same recipe allowed twice on the same day (owner: Analyst)?
- Open question: what should happen if the customer presses Save twice (owner: Analyst)?
- Open question: check the above two answers against each other — for each, state exactly what the planner receives and stores; if they imply different outcomes from the same input, say how the product tells the cases apart and who decides (owner: Analyst).
- Open question: which of these decisions does the first story need, and which can wait? Record agreed answers with a worked example on real catalogue data, including the first/last day of a week and the days just outside it (owner: Analyst).
