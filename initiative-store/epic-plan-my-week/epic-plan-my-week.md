---
tracker_id: ""
type: epic
title: "Customers plan what to cook this week and find it again"
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6]
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
companions:
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/ux-epic-meal-planner.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/DESIGN.md
after: []
refined: true
risk: medium
---

# Customers plan what to cook this week and find it again

## Description

A customer opens a weekly view, schedules recipes from the supplied catalogue on days of that week, and returns later to see the same meals on the same days. A planned meal opens to its recipe details, read from the catalogue. Moving or removing a meal comes second. Shopping lists, checkout and recommendations are out. See [business-rule-decisions.md](business-rule-decisions.md) for the agreed rules with worked examples.

## Outcome

A customer can schedule three meals on different days within three minutes without help, and can reopen the plan and name what is planned on a given day within 30 seconds.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 (KR1) | Participants who schedule three meals on different days within three minutes, without help | none | — | at least 8 of 10 | — | Observed first-use task from the weekly view | S1 |
| OKR-2 (KR2) | Participants who reopen the plan and correctly name the meal on a given day within 30 seconds | none | — | at least 9 of 10 | — | Separate retrieval task after closing the planner | S1 |
| OKR-3 (KR3) | Pilot participants who plan in week one and also plan the following week | none | — | at least 4 of 10 | — | Two-week pilot | unowned |

The targets are proposed product validation targets for a fictional case, not current Xtra results or pass criteria. The exercise demonstrates the behaviour for OKR-1 and OKR-2 only.

## Invariants

- **INV-1 — Details read, not copied:** The planner shall read recipe details from the catalogue each time it shows them, using the planned meal's recipe `@id`.
- **INV-2 — Catalogue untouched:** The planner shall never change a catalogue recipe.
- **INV-3 — Failed save is not shown as saved:** IF a save fails, THEN the planner shall show a clear message and leave the last saved plan unchanged.
- **INV-4 — Week and day rules:** The planner shall identify a week by its ISO year-week, Monday to Sunday, and shall read "today" from the device clock in the Europe/Brussels time zone.
- **INV-5 — Language:** The planner shall show screen text in English and recipe names and content exactly as in the catalogue.
- **INV-6 — No source fetching:** The planner shall not follow or fetch a recipe's `isBasedOn` link; it may show the link as text.

## Requirements

- **REQ-01 — See the week (R1):** WHEN the customer opens the planner, the planner shall show the seven days of the week that contains today, with the meals planned on each day.
- **REQ-02 — Step between weeks (R1):** WHEN the customer chooses previous week or next week, the planner shall show that adjacent week.
- **REQ-03 — Browse recipes (R2):** WHEN the customer opens the recipe list, the planner shall list every recipe in `recipes/*.recipe.jsonld` by name and no other record.
- **REQ-04 (OKR-1) — Schedule a meal (R2, BR4):** WHEN the customer saves a chosen recipe on a chosen day of the open week, the planner shall store a planned meal with its own identity, that date and that recipe's `@id`.
- **REQ-05 — Date outside the week (BR1):** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-06 — Recipe not in catalogue (BR2):** IF the chosen recipe is not in the catalogue, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-07 — Empty days (BR3):** WHILE a day has no planned meal, the planner shall show that day as empty and valid.
- **REQ-08 — Several meals a day:** WHERE a day has more than one planned meal, the planner shall show every one of them on that day.
- **REQ-09 — No same recipe twice a day:** IF the chosen recipe is already planned on the chosen date, THEN the planner shall not save a second meal and shall tell the customer why.
- **REQ-10 — Same recipe on other days (BR4):** WHEN the customer plans a recipe on a date where it is not yet planned, the planner shall save it even if the recipe is planned on other dates.
- **REQ-11 — Save once:** WHEN the customer presses Save, the planner shall disable Save so that a second press does not submit again.
- **REQ-12 (OKR-2) — Return later (R3, BR5):** WHEN the customer reopens a week after fully quitting and restarting the mobile app, the planner shall show every saved meal on its saved date.
- **REQ-13 — Failed save (BR5):** IF saving fails, THEN the planner shall not show the meal as saved.
- **REQ-14 — Recipe details (R5):** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps from the catalogue.
- **REQ-15 — Move a meal (R4, BR6):** WHEN the customer moves a planned meal to another date, the planner shall change that meal's date only.
- **REQ-16 — Remove a meal (R4, BR6):** WHEN the customer removes a planned meal, the planner shall delete that meal only.
- **REQ-17 — Invalid move (R4, BR1):** IF the chosen new date is invalid, THEN the planner shall leave the meal on its saved date and tell the customer why.
- **REQ-18 — Confirm removal, then undo (R4):** WHEN the customer confirms removing a planned meal, the planner shall remove that meal and offer Undo for 5 seconds.
- **REQ-19 — Recipe photos (PO decision 2026-12-29):** WHEN the planner shows a recipe on a card, in a list or in its details, the planner shall show that recipe's photo, and IF no photo is available or it fails to load, THEN the planner shall show the photo-fallback tile with the recipe's category and name instead. Photo files are kept outside the catalogue (INV-2).
- **REQ-20 — Undo restores:** WHEN the customer chooses Undo within 5 seconds, the planner shall restore that meal on its previous date.
- **REQ-21 — Failed change:** IF saving a move or removal fails, THEN the planner shall show the meal as it was before and tell the customer why.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Plan a meal and find it again | REQ-01 to REQ-14, REQ-19 | INV-1 to INV-6 | OKR-1, OKR-2 |
| **S2** | Change my mind | REQ-15 to REQ-18, REQ-20, REQ-21 | INV-1 to INV-6 | none |

## Done when

- A tester schedules one recipe on one date, fully quits and reopens the mobile app, and sees the meal on the same day (REQ-12).
- The tester opens that planned meal and sees name, category, yield, ingredients and steps matching the catalogue file (REQ-14, INV-1).
- The tester plans a second meal on the same day and a same-day duplicate is refused with a message (REQ-08, REQ-09).
- The tester presses Save twice quickly and exactly one meal exists (REQ-11).
- The tester moves and removes a meal and no other meal or recipe changes (REQ-15, REQ-16, INV-2).

## Boundaries

- Non-goal: recipe authoring, generated plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services, production deployment.
- Non-goal: the `pending/` Christmas buche record. It is not in the catalogue.
- Non-goal: measuring OKR-3 (repeat use); the exercise does not do it.
- Stack, UI and storage approach are left to design and architecture.

## References

- source — initiative-store/exercise/02-scope-and-requirements.md, requirements R1 to R5 and working assumptions
- source — initiative-store/exercise/04-business-rules.md, BR1 to BR6
- companion — initiative-store/epic-plan-my-week/business-rule-decisions.md
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/ux-epic-meal-planner.md (UX summary and open questions)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md (screens, states, flows, messages; maps REQ-01 to REQ-17)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/DESIGN.md (Xtra tokens, components, motion)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/mockups/meal-planner-xtra.html (clickable prototype)
- data — initiative-store/exercise/data/README.md

## Notes

- Decision: 2026-12-29 — one standalone epic with two stories; story 2 stays thin until story 1 is verified.
- Decision: 2026-12-29 — a planned meal can move to a different week, not only within the open week (UX team decision, Sofia informed). REQ-15 and REQ-17 apply to any date.
- Open question: KR3 (OKR-3) has no owning story. Owner: Sofia. Parked: it needs a two-week pilot outside the exercise.
- Assumption: a locked-down work laptop may block installs, so design and architecture prefer a solution needing none (brief, working assumptions).
- Design: UX design exists for both stories (Sally, 2026-12-29). Builders follow `EXPERIENCE.md` and `DESIGN.md` in the design folder. Architecture design (Winston) does not exist yet.
- Decision: 2026-12-29 — recipe photos are included in the design (UX team decision, Sofia informed). The catalogue has no image field; where the photo files come from and whether Xtra may use them are open. PO decision 2026-12-29: photos are in scope for story 1 and are covered by REQ-19 (REQ-15 to REQ-17 are move, remove and invalid move; REQ-18 is the proposed confirm-and-undo). Still open: where the photo files come from and whether Xtra may use them (OQ-6); until answered the photo-fallback tile is shown.
- Decision: 2026-12-29 — the product is a native app for iOS and Android, built with React Native. There is no web or installable-PWA version (UX team decision, Sofia informed). Some wording in the brief and tickets assumes a browser (REQ-12 "browser or app", "same address", "normal window", a locked-down laptop). Sofia to align the wording and say how the team will run the app.
- Decision: 2026-12-29 — removing a meal asks for confirmation and then offers Undo for a few seconds (UX team decision, Sofia informed). Not yet written as a requirement.
- Decision: 2026-12-29 — the PO accepts the UX team's proposals: move across weeks, photos (REQ-19), and confirm-then-Undo for 5 seconds (REQ-18, REQ-20). REQ-21 covers a failed move or remove. This replaces the earlier "UX team decision, Sofia informed" wording above.
- Decision: 2026-12-29 — the planner is a native mobile app (Expo React Native), iOS simulator first, Android a stretch (architecture AD-1). The browser wording in REQ-12 and its checks is replaced by "mobile app".
- Decision: 2026-12-29 — Mary's suggestion to split story 1 is declined. The PO's rule decision 5 says the first story covers Q1 to Q3 together (REQ-08, REQ-09, REQ-11). Revisit if story 1 proves too big to build.
- Decision: 2026-12-29 — design assumptions A1 to A20 are accepted, except A11 (bundled photos) applies only once photo files and rights are confirmed, and A14 (landscape) and A16 (large text) are parked as not reviewed.
- Decision: 2026-12-29 — OKR terms. "Without help" means the observer gives no hint beyond the task prompt. "Correctly name" means naming the exact recipe planned for the asked day. The retrieval task runs straight after the participant closes the planner.
- Decision: 2026-12-29 — the plan lives on one device with no sync, and a meal has only a date, no mealtime.
- Parked: a go or no-go rule and cost for the planner (PRD OQ-1) is a sponsor matter outside the exercise.
