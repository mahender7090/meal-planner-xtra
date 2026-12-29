---
tracker_id: ""
type: initiative
title: "Plan My Week — Meal Planner"
parent: ""
covers: []
okrs: ["OKR-1", "OKR-2", "OKR-3"]
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/exercise/data/README.md
companions:
  - initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md
  - initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
  - initiative-store/initiative-meal-planner/ux-mobile-design/DESIGN.md
  - initiative-store/initiative-meal-planner/ux-mobile-design/EXPERIENCE.md
  - initiative-store/initiative-meal-planner/ux-mobile-design/visual-directions.html
after: []
risk: medium
---

# Plan My Week — Meal Planner

## Description

A hybrid mobile app (iOS and Android, React Native via Expo) that lets one simulated customer plan what to cook across a selected week, browse the bundled recipe catalogue, schedule meals on specific days, and find those decisions again later — proving the planning step is useful on its own before Xtra builds anything (shopping lists, checkout) that depends on it.

## Outcome

A customer who already knows what they want to cook can turn that intent into a plan they can revisit: schedule 3 meals in a sitting (OKR-1) and find any day's meal again in under a minute after reopening the app (OKR-2).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 — First-use scheduling | % of first-time participants who schedule 3 meals on different days within 3 minutes, unaided | 0 (not built) | 6/10 | 8/10 | 9/10 within 2 min | Moderated first-use task from the weekly view; count completions within the time limit | E01 |
| OKR-2 — Retrieval | % of participants who reopen the plan and correctly identify a specified day's meal within 30s | 0 (not built) | 7/10 | 9/10 | 10/10 within 15s | Separate retrieval task run after closing and reopening the planner | E01 |
| OKR-3 — Repeat planning | % of pilot participants who plan week 1 and also schedule a meal for week 2 | 0 (not built) | 2/10 | 4/10 | 6/10 | Two-week pilot, counting repeat planners; early signal, not proof of sustained adoption | E01, E02 |

Counter-metric: save-error rate (meals rejected or lost to a failed save, per INV-2/INV-5) stays at 0 while chasing OKR-1 speed.

## Capabilities

| ID | Capability | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Weekly view & navigation — shows a selected week's days and what's planned; steps to previous/next week | E01 | OKR-1, OKR-2 |
| CAP-2 | Browse & schedule — browse the catalogue and schedule a chosen recipe on a day | E01 | OKR-1 |
| CAP-3 | Persisted plan — plan survives leaving and a full restart, on the correct days | E01 | OKR-2, OKR-3 |
| CAP-4 | Recipe detail lookup — opens a planned meal to its live catalogue detail by `@id` | E01 | OKR-1, OKR-2 |
| CAP-5 | Edit a planned meal — move or remove a planned meal in isolation | E02 | OKR-3 |

## Invariants

- **INV-1 — Week boundary:** IF a planned meal's date falls outside the Monday–Sunday range of the week it is being added to, THEN the Mealplanner shall reject the save and shall not add the meal.
- **INV-2 — Catalogue-only reference:** IF a planned meal's recipe reference does not match a recipe in the supplied catalogue, THEN the Mealplanner shall not save the planned meal and shall tell the customer what happened.
- **INV-3 — Empty days are valid:** The Mealplanner shall treat a day with no planned meal as a valid, normal state.
- **INV-4 — Independent identity:** The Mealplanner shall give each planned meal its own identity, even when two planned meals share the same recipe reference.
- **INV-5 — No false saves:** IF a save operation fails, THEN the Mealplanner shall not display the planned meal as saved.
- **INV-6 — Isolated edits:** WHEN a customer moves or removes a planned meal, the Mealplanner shall change only that planned meal and shall leave the referenced recipe and every other planned meal unchanged.

## Done when

- A customer schedules at least one meal (a second if time permits) and sees it placed on the correct day of the open week (CAP-1, CAP-2).
- Closing and reopening the app (including a full restart) shows the same meals on the same days (CAP-3, INV-3, INV-5).
- Opening a planned meal shows its recipe detail (name, category, yield, ingredients, steps) read live from the catalogue by `@id` (CAP-4).
- The week of 4 Jan 2027 (2026-W53) is reached by stepping, never hard-coded, and displays correctly across the year boundary (INV-1).
- A rejected or failed save never shows as saved, and the customer is told what happened (INV-2, INV-5).
- E02 ships only after E01 (R1–R3, R5) is verified, and moving or removing one meal leaves every other meal and the referenced recipe unchanged (INV-4, INV-6).

## Boundaries

- Non-goal: recipe authoring or editing.
- Non-goal: generated meal plans or recommendations.
- Non-goal: allergy or nutrition advice.
- Non-goal: real login or multi-person/household sharing.
- Non-goal: shopping lists or checkout.
- Non-goal: live recipe services — the catalogue is bundled and read-only; `isBasedOn` is attribution text, never a followed link.
- Non-goal: production deployment.
- Touch point: recipe catalogue (`initiative-store/exercise/data/recipes/*.recipe.jsonld`) — read-only, looked up by `@id` at display time; owner: backend catalogue module (E01).

## References

- prd — initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md, section Capabilities Matrix
- arch-spine — initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
- companion — initiative-store/initiative-meal-planner/ux-mobile-design/DESIGN.md
- companion — initiative-store/initiative-meal-planner/ux-mobile-design/EXPERIENCE.md
- companion — initiative-store/initiative-meal-planner/ux-mobile-design/visual-directions.html

## Notes

- Decision 2026-12-29: 'Today' is the device clock in Europe/Brussels; planner opens on the week containing today.
- Decision 2026-12-29: A week is identified by ISO year-week, Monday–Sunday (e.g. 1–3 Jan 2027 belong to 2026-W53).
- Decision 2026-12-29: R1 includes stepping to the previous/next week so the demo week of 4 Jan 2027 is reachable; the demo week is never hard-coded.
- Decision 2026-12-29: 'Restart' means fully quitting and relaunching the app (simulator, emulator, or Dev Client) against the same BFF address.
- Decision 2026-12-29: Screen text is English; recipe names and content stay exactly as in the catalogue (Dutch).
- Decision 2026-12-29: Screen stack is React Native via Expo (managed workflow + Dev Client), not a web app — set by the architect to match UX's hybrid-app assumption; resolves a conflict previously flagged between the UX and architecture docs.
- Decision 2026-12-29: Adding a meal to a day in a past week is allowed (simulated customer; nothing blocks it), settled by the PO per UX's suggestion.
- Decision 2026-12-29: Sliced into two epics verbatim from the PRD's Epic Map — `epic-weekly-planner` (CAP-1 to CAP-4, first) and `epic-change-your-plans` (CAP-5, waits on `epic-weekly-planner`) — confirmed with the PO, no alternative split considered.
- Decision 2026-12-29 (OQ-1, Analyst): A day can contain more than one planned meal, per the catalogue's course-type categories (Hapje, Voorgerecht, Hoofdgerecht, Dessert) — see `epic-weekly-planner.md` Notes for the evidence and worked example.
- Decision 2026-12-29 (OQ-2, Analyst): The same recipe is allowed twice on the same day (BR4/INV-4 generalize from different dates to same-day) — see `epic-weekly-planner.md` Notes.
- Decision 2026-12-29 (OQ-3, Analyst): A double Save creates exactly one planned meal per distinct user action, never per request — see `epic-weekly-planner.md` Notes.
- Decision 2026-12-29 (OQ-4, Analyst): Recipe id + date alone cannot tell a genuine second helping from an accidental resend; the user action (one Add press, idempotency-keyed) is the distinguishing signal — see `epic-weekly-planner.md` Notes.
- Decision 2026-12-29 (OQ-5, Analyst): The first story needs the no-duplicate-blocking data model and the double-Save handling now; demonstrating more than one same-day meal in the UI can wait — see `epic-weekly-planner.md` Notes for the full worked example (week 2026-W53).
- Open question: How will the team actually test the OKR-3 repeat-use hypothesis with real customers? (OQ-6, owner: PM)
- Open question: Confirm `npx expo start` plus Expo Go or a Dev Client actually runs on every team laptop with no blocked install (owner: Architect, tracked in the arch spine's deferred decisions).
