---
tracker_id: ""
id: 1
type: story
title: "Plan a meal and find it again"
parent: epic-plan-my-week
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-09, REQ-10, REQ-11, REQ-12, REQ-13, REQ-14, REQ-19]
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6]
context:
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/mockups/meal-planner-xtra.html
  - initiative-store/exercise/data/README.md
  - initiative-store/arch-spine-meal-planner/arch-spine-meal-planner.md
after: []
refined: true
hitl: false
risk: medium
---

# Plan a meal and find it again

## Description

A customer plans what to cook on a week and finds it again later, in a mobile app (iOS first, Android a stretch). This story builds the whole first journey end to end.

- **See and move through weeks.** The planner opens on the week containing today and steps to the previous or next week. It does not hard-code any week.
- **Choose and save a meal.** The customer browses the 11 catalogue recipes, picks one and a day, and saves. A day can hold several meals, but not the same recipe twice. Save is disabled after the first press.
- **Return and read.** Saved meals survive a full restart of the mobile app. Opening a meal shows its recipe details, read from the catalogue and never copied into the plan.

The worked examples in the decisions companion are the test data. Moving and removing meals belong to the next story. Build it as an Expo React Native app in `mobile-app/`, as the architecture sets out, and follow the screens, states and messages in the UX design.

## Requirements

- **REQ-01 — See the week:** WHEN the customer opens the planner, the planner shall show the seven days of the week that contains today, with the meals planned on each day.
- **REQ-02 — Step between weeks:** WHEN the customer chooses previous week or next week, the planner shall show that adjacent week.
- **REQ-03 — Browse recipes:** WHEN the customer opens the recipe list, the planner shall list every recipe in `recipes/*.recipe.jsonld` by name and no other record.
- **REQ-04 (OKR-1) — Schedule a meal:** WHEN the customer saves a chosen recipe on a chosen day of the open week, the planner shall store a planned meal with its own identity, that date and that recipe's `@id`.
- **REQ-05 — Date outside the week:** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-06 — Recipe not in catalogue:** IF the chosen recipe is not in the catalogue, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-07 — Empty days:** WHILE a day has no planned meal, the planner shall show that day as empty and valid.
- **REQ-08 — Several meals a day:** WHERE a day has more than one planned meal, the planner shall show every one of them on that day.
- **REQ-09 — No same recipe twice a day:** IF the chosen recipe is already planned on the chosen date, THEN the planner shall not save a second meal and shall tell the customer why.
- **REQ-10 — Same recipe on other days:** WHEN the customer plans a recipe on a date where it is not yet planned, the planner shall save it even if the recipe is planned on other dates.
- **REQ-11 — Save once:** WHEN the customer presses Save, the planner shall disable Save so that a second press does not submit again.
- **REQ-12 (OKR-2) — Return later:** WHEN the customer reopens a week after fully quitting and restarting the mobile app, the planner shall show every saved meal on its saved date.
- **REQ-13 — Failed save:** IF saving fails, THEN the planner shall not show the meal as saved.
- **REQ-14 — Recipe details:** WHEN the customer opens a planned meal, the planner shall show the recipe's name, category, yield, ingredients and preparation steps from the catalogue.
- **REQ-19 — Recipe photos:** WHEN the planner shows a recipe on a card, in a list or in its details, the planner shall show that recipe's photo, and IF no photo is available or it fails to load, THEN the planner shall show the photo-fallback tile with the recipe's category and name instead. Photo files are kept outside the catalogue (INV-2).

## Invariants & Boundaries

- Binding invariants: `INV-1` (details read, not copied), `INV-2` (catalogue untouched), `INV-3` (failed save is not shown as saved), `INV-4` (week and day rules), `INV-5` (language), `INV-6` (no source fetching).
- Must not change: catalogue files, and the `pending/` record, which stays out of the recipe list.
- In: a photo for each recipe (PO decision 2026-12-29: in scope for this story). The catalogue has no image field, so the photo files come from outside it.
- Open question: where the photo files come from and whether Xtra may use them (OQ-6, owner Sofia and architecture). Until answered, the photo-fallback tile is shown.
- Out: move and remove (next story).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01, REQ-07 | Open the planner with the device date in 2027-W01 | Seven days Mon 4 to Sun 10 Jan, all empty | Live app check |
| REQ-02 | Press next week from 2027-W01 | Week 2027-W02 shown (Mon 11 Jan) | Live app check |
| REQ-02, INV-4 | View the week containing Sun 3 Jan 2027 | Week 2026-W53 | Live app check |
| REQ-03 | Open the recipe list | 11 names; no buche | Live app check |
| REQ-04 | Save Pompoenrisotto on Tue 5 Jan | App returns to the week; meal appears on Tue 5 Jan | Live app check |
| REQ-04 | Save Pompoenrisotto on Mon 4 Jan and Lamsschenkel on Sun 10 Jan | Both appear on their days | Live app check |
| REQ-05 | Save a meal on Sun 3 Jan or Mon 11 Jan with 2027-W01 open | Not saved; message; week unchanged | Negative test |
| REQ-06 | Submit an id not in the catalogue | Not saved; message | Negative test |
| REQ-08 | Save Rudolfjes on Tue 5 Jan after Pompoenrisotto | Both shown on Tue | Live app check |
| REQ-09 | Save Pompoenrisotto on Tue 5 Jan again | Not saved; message; one entry | Negative test |
| REQ-10 | Save Pompoenrisotto on Thu 7 Jan | Second planned meal on Thu | Live app check |
| REQ-11 | Press Save twice quickly | Exactly one planned meal | Live app check |
| REQ-12 | Fully quit and reopen the mobile app | Same meals on same days | Live app check |
| REQ-13, INV-3 | Save with a storage double that fails | Not shown as saved; message; earlier meals still there | Automated test with an injected failing store |
| REQ-14, INV-1 | Open Pompoenrisotto on Tue 5 Jan | Name, category, yield, ingredients, steps match the catalogue file | Live app check |
| REQ-19, INV-2 | Open the recipe list and Pompoenrisotto's details; then make one recipe's photo unavailable | Each recipe shows its photo; the recipe with no photo shows the fallback tile with its category and name; layout does not shift; catalogue files unchanged | Live app check |

Verify: With the demo week 2027-W01 reached by stepping weeks, plan Pompoenrisotto on Tue 5 Jan, fully quit and reopen the mobile app, return to 2027-W01, and open the meal to read its recipe details.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, section Requirements
- companion — initiative-store/epic-plan-my-week/business-rule-decisions.md, section Worked examples
- data — initiative-store/exercise/data/README.md
- architecture — initiative-store/arch-spine-meal-planner/arch-spine-meal-planner.md (AD-1 to AD-7, Capability map)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md (Week, Add a meal, Recipe details; states and exact messages for REQ-01 to REQ-14 and REQ-19)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/DESIGN.md (tokens, components, motion)
- design — initiative-store/epic-plan-my-week/ux-epic-meal-planner/mockups/meal-planner-xtra.html (clickable prototype)

## Notes

- Design: the product is a native iOS and Android app (React Native); build the screens, states and messages as described in `EXPERIENCE.md` and `DESIGN.md` (context above). `EXPERIENCE.md` wins over the prototype if they differ.
- Decision (UX proposed, PO accepted 2026-12-29): each recipe shows a photo, and photos are in scope for this story. The catalogue has no image field, so do not change catalogue files; keep photo files outside it. Show the photo-fallback tile described in `EXPERIENCE.md` where no photo is available. The photo source and usage rights are still open (OQ-6).
- Decision: 2026-12-29 — after a successful Save the app returns to the week and shows the new meal. The brief's journey ends "show updated week" (made by the assistant for the PO, to confirm).
- Decision: 2026-12-29 — build target is the iOS simulator first (architecture AD-1). Android is a stretch.
- Risk medium: it builds the whole first journey and its storage. Extra check beyond the criteria: run the restart check by fully quitting the app, not just sending it to the background.
- Check first: the New Year date test (set today to 3 January 2027, expect week 2026-W53), because the iOS runtime's Brussels time zone support is unverified (architecture, open questions).
