---
tracker_id: ""
type: epic
title: "Weekly Planner"
parent: "initiative-meal-planner"
covers: ["CAP-1", "CAP-2", "CAP-3", "CAP-4"]
okrs: ["OKR-1", "OKR-2", "OKR-3"]
invariants: ["INV-1", "INV-2", "INV-3", "INV-4", "INV-5"]
sources: []
companions:
  - initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md
  - initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
  - initiative-store/initiative-meal-planner/ux-mobile-design/DESIGN.md
  - initiative-store/initiative-meal-planner/ux-mobile-design/EXPERIENCE.md
after: []
refined: true
risk: medium
---

# Weekly Planner

## Description

The full plan-and-review loop: a customer opens a week, browses the recipe catalogue, schedules a recipe on a day, reopens later (including after a full restart) and finds it still there, and opens it for full recipe detail. First epic in the initiative; nothing in Change Your Plans (`epic-change-your-plans`) is testable without it.

## Outcome

A customer schedules a meal on a day of their choosing, closes and reopens the app, and finds it on the right day with its recipe detail visible — proving the plan-and-review loop end to end.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 — First-use scheduling | % of first-time participants who schedule 3 meals on different days within 3 minutes, unaided | 0 (not built) | 6/10 | 8/10 | 9/10 within 2 min | Moderated first-use task from the weekly view | S1 |
| OKR-2 — Retrieval | % of participants who reopen the plan and correctly identify a specified day's meal within 30s | 0 (not built) | 7/10 | 9/10 | 10/10 within 15s | Separate retrieval task after closing and reopening | S1, S2 |
| OKR-3 — Repeat planning (baseline only) | % of pilot participants who plan week 1 and also schedule week 2 | 0 (not built) | 2/10 | 4/10 | 6/10 | Two-week pilot; not measured by this build — this epic supplies the baseline loop | S2 |

## Invariants

- **INV-1 — Week boundary:** IF a planned meal's date falls outside the Monday–Sunday range of the week it is being added to, THEN the Mealplanner shall reject the save and shall not add the meal.
- **INV-2 — Catalogue-only reference:** IF a planned meal's recipe reference does not match a recipe in the supplied catalogue, THEN the Mealplanner shall not save the planned meal and shall tell the customer what happened.
- **INV-3 — Empty days are valid:** The Mealplanner shall treat a day with no planned meal as a valid, normal state.
- **INV-4 — Independent identity:** The Mealplanner shall give each planned meal its own identity, even when two planned meals share the same recipe reference.
- **INV-5 — No false saves:** IF a save operation fails, THEN the Mealplanner shall not display the planned meal as saved.

## Requirements

- **E01-REQ-01 (OKR-2) — Weekly view:** WHEN a customer opens the planner, the Mealplanner shall display the selected week's seven days (Monday–Sunday) and what is planned on each, the surface the retrieval task measures.
- **E01-REQ-02 — Week navigation:** WHEN a customer steps to the previous or next week, the Mealplanner shall display that week's days and plan, correctly across a year boundary (e.g. 2026-W53 into 2027-W01).
- **E01-REQ-03 — Browse catalogue:** WHEN a customer browses the catalogue, the Mealplanner shall show every recipe in the supplied catalogue as available to schedule.
- **E01-REQ-04 (OKR-1) — Schedule a recipe:** WHEN a customer schedules a chosen recipe on a day of the open week, the Mealplanner shall save a new planned meal with its own identity, independent of any other planned meal that shares its recipe or date — the action the first-use scheduling task measures.
- **E01-REQ-05 — Multiple meals per day:** The Mealplanner shall allow a day to hold more than one planned meal, with no cap tied to recipe category or course type.
- **E01-REQ-06 — Repeat recipe same day:** The Mealplanner shall allow the same recipe to be scheduled twice on the same date as two independent planned meals.
- **E01-REQ-07 — Idempotent save per action:** WHEN a single schedule action's save request is retried or duplicated, the Mealplanner shall create exactly one planned meal for that action, distinguished by a client-generated idempotency key scoped to the action.
- **E01-REQ-08 — Separate action creates a new meal:** WHEN a customer deliberately repeats the schedule flow as a new action (reopening the recipe and choosing the day again), the Mealplanner shall save it as a new, independent planned meal.
- **E01-REQ-09 — Reject out-of-week date:** IF a planned meal's date falls outside the Monday–Sunday range of the week it is being added to, THEN the Mealplanner shall reject the save and shall not add the meal.
- **E01-REQ-10 — Reject invalid recipe reference:** IF a planned meal's recipe reference does not match a recipe in the supplied catalogue, THEN the Mealplanner shall not save the planned meal and shall tell the customer what happened.
- **E01-REQ-11 — No false saves:** IF a save operation fails, THEN the Mealplanner shall not display the planned meal as saved.
- **E01-REQ-12 (OKR-2, OKR-3) — Persisted plan:** WHEN a customer leaves and returns to the planner, including after a full restart, the Mealplanner shall show every previously saved planned meal on its correct date — the retrieval task's precondition, and the loop OKR-3's baseline needs.
- **E01-REQ-13 — Recipe detail lookup:** WHEN a customer opens a planned meal, the Mealplanner shall display that recipe's live detail (name, category, yield, ingredients, steps) looked up from the catalogue by `@id`.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Open a week, navigate it, browse the catalogue, and schedule a recipe onto a day — including the reject/idempotency/multi-meal edge cases | E01-REQ-01 to E01-REQ-11 | INV-1, INV-2, INV-4, INV-5 | OKR-1 |
| **S2** | Leave and return to the plan (incl. full restart) and open a planned meal for live recipe detail by `@id` | E01-REQ-12, E01-REQ-13 | INV-5 | OKR-2, OKR-3 (baseline) |

## Done when

- A customer schedules at least one meal (a second if time permits) on a day of the open week (CAP-1, CAP-2).
- Closing and reopening the app, including a full restart, shows the same meal on the same day (CAP-3, INV-3, INV-5).
- Opening the planned meal shows its recipe detail (name, category, yield, ingredients, steps) read live from the catalogue by `@id` (CAP-4).
- The week of 4 Jan 2027 (2026-W53) is reached by stepping the week navigator, never hard-coded, and renders correctly across the year boundary (INV-1).
- A rejected or failed save never displays as saved, and the customer is told what happened (INV-2, INV-5).

## Boundaries

- Non-goal: moving or removing a planned meal (owned by Change Your Plans, `epic-change-your-plans`).
- Non-goal: recipe authoring, generated plans, allergy/nutrition advice (initiative-level non-goals, unchanged here).
- Touch point: recipe catalogue (`initiative-store/exercise/data/recipes/*.recipe.jsonld`) — read-only, looked up by `@id`; owner: this epic's backend catalogue module.

## References

- parent — initiative-store/initiative-meal-planner/initiative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md, section Epic map (E01)
- arch-spine — initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
- design — initiative-store/initiative-meal-planner/ux-mobile-design/DESIGN.md
- design — initiative-store/initiative-meal-planner/ux-mobile-design/EXPERIENCE.md

## Notes

- Decision 2026-12-29 (OQ-1, Analyst): A day can contain more than one planned meal. Evidence: the catalogue's `recipeCategory` values (Hapje, Voorgerecht, Hoofdgerecht, Dessert) are course types, not meal-times — a customer plans a multi-course dinner as several planned meals on one date. No business rule restricts it; the data model must carry no per-day cardinality limit.
- Decision 2026-12-29 (OQ-2, Analyst): The same recipe is allowed twice on the same day. BR4 already allows the same recipe on different dates as independent planned meals (INV-4); nothing restricts that to different dates only.
- Decision 2026-12-29 (OQ-3, Analyst): A double Save creates exactly one planned meal per distinct user action, never per request. The UX already disables the Save button on tap (`EXPERIENCE.md`); the backend must additionally ensure a retried or duplicated request for that same action does not create a second planned meal.
- Decision 2026-12-29 (OQ-4, Analyst): Recipe id + date alone cannot distinguish a genuine second helping (OQ-2) from an accidental resend (OQ-3) — the distinguishing signal is the user action, not the stored fields. Each Add button press is one action (needs a client-generated idempotency key, scoped per press): a retry of that same press resolves to the same result; a new, separate Add press (reopening the recipe/sheet and choosing the day again) is a new action and a new planned meal. The idempotency key mechanism itself stays an architecture decision for Winston — see the arch spine's existing deferred-decision row on "a second Save ... including any idempotency key," which this business-behavior answer now informs.
- Decision 2026-12-29 (OQ-5, Analyst): Needed by the first story: (a) no uniqueness constraint on (date, recipe) or on meals-per-day in the data model, so OQ-1/OQ-2 aren't accidentally blocked; (b) the double-Save/idempotency behavior above, since INV-5 (no false saves) and the save-error counter-metric are measured from the first demo. Can wait: actually demonstrating more than one meal per day in the UI — the scope doc already limits the first story to one recipe on one date, a second "if time permits."
- Worked example (Analyst, 2026-12-29 — week 2026-W53, Mon 28 Dec 2026 to Sun 3 Jan 2027):
  - Mon 28 Dec 2026 (first day, OQ-2): customer adds Pompoenrisotto met pecorino (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`) for lunch, then adds it again for dinner the same day — two independent planned meals, same date and recipe, both save.
  - Sun 3 Jan 2027 (last day, OQ-1): customer builds a 3-course dinner — Gevulde nestjes van geitenkaas en zalm (`...-78623`, Voorgerecht) + Pompoenrisotto met pecorino (Hoofdgerecht) + Marmercake met chocoladeglazuur (`...-14473`, Dessert) — three planned meals, same date, three recipes, all save and show under Sunday.
  - Tue 29 Dec 2026 (OQ-3/OQ-4): customer taps "Add to Tuesday" for Pompoenrisotto once; the tap registers twice before the button visibly disables — result is one planned meal on Tuesday. Later the customer deliberately reopens Recipes and taps "Add to Tuesday" for Pompoenrisotto again as a separate action — a second, independent planned meal, same shape as the OQ-2 case.
  - Mon 4 Jan 2027 (day just outside the week; already-settled INV-1): belongs to 2027-W01, not 2026-W53 — adding a meal dated 4 Jan while viewing 2026-W53 is rejected.
- Open question: Confirm `npx expo start` plus Expo Go or a Dev Client actually runs on every team laptop with no blocked install (owner: Architect) — needed before this epic's stories start.
- Decision 2026-12-29 (PO): Epic refined (Requirements + Story Coverage Matrix written, `refined: true`) and sliced into S1/S2 per the Story Coverage Matrix above. Full story detail (`story-<slug>.md`) deferred until the backend (`/v1`) and BFF (`/api`) contracts exist — the arch spine's Contract index lists both as "Not written — to be created with E01's epic design." Recommended a fresh chat with Winston (`bmad-agent-architect`, `arch-epic`) next.
- Open question: Backend (`/v1`) and BFF (`/api`) contracts for E01 are not yet written (arch-spine Contract index). Needed before S1/S2 are detailed into Refined Stories (owner: Architect).
