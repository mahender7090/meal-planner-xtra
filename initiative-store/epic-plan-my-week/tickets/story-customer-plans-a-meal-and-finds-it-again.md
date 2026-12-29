---
id: 1
type: story
title: "Customer plans a meal and finds it again"
parent: epic-plan-my-week
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-10, REQ-11, REQ-16, REQ-17]
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4]
context:
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/exercise/data/README.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html
  - initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md
after: []
refined: false
hitl: false
risk: medium
---

# Customer plans a meal and finds it again

## Description

A customer sees a Monday-to-Sunday week, adds one catalogue recipe to a day, and finds it on that day after the app is force-quit and opened again. This is the first slice and it must work alone, before recipe details (S2), repeat confirmation (S3) or move and remove (S4).

- **See the week:** the planner opens on the week that contains today and lets the customer step to the previous or next week, because the demo week of 4 January 2027 is usually not the current week.
- **Add a meal:** from a day's "Add meal" link the customer sees the 11 catalogue recipes and adds one to that day with one tap on +.
- **Keep it:** the meal is saved with only its identity, its date and the recipe `@id`, and shows on that day after a force-quit and reopen.
- **Fail safely:** a rejected or failed save is explained and never shown as saved.

It is a mobile app that runs on the device with no server. The UX design and the technical design for this epic are in References; the layout and storage follow them.

## Requirements

- **REQ-01 — Week view:** WHEN the customer opens the planner, the planner shall show the Monday-to-Sunday ISO week that contains today, with each day and the meals planned on it.
- **REQ-02 — Step between weeks:** WHEN the customer selects previous week or next week, the planner shall show the adjacent ISO week with its saved meals.
- **REQ-03 — Browse recipes:** WHEN the customer starts adding a meal, the planner shall list the 11 recipes in `initiative-store/exercise/data/recipes/` by name and category.
- **REQ-03 — Pending excluded:** The planner shall not list any recipe from `initiative-store/exercise/data/pending/`.
- **REQ-04 — Schedule a meal:** WHEN the customer taps + on a recipe for a day of the shown week, the planner shall save one planned meal with its own identity, that date and the recipe `@id`.
- **REQ-04 — Show it:** WHEN a meal is saved, the planner shall show it on its date in the shown week.
- **REQ-05 — Empty days:** The planner shall show a day with no planned meal as an empty day without an error.
- **REQ-05 — Several meals:** WHEN a day holds more than one saved meal, the planner shall show every one of them on that day.
- **REQ-06 — Date inside the week:** IF the chosen date is not in the shown week, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-07 — Recipe in the catalogue:** IF the chosen recipe `@id` is not one of the 11 catalogue recipes, THEN the planner shall not save the meal and shall tell the customer why.
- **REQ-10 — Save failure:** IF saving fails, THEN the planner shall show the message "Problem saving the Meal. Please try again".
- **REQ-10 — Nothing shown as saved:** IF saving fails, THEN the planner shall not show the meal as saved and shall leave the last saved plan unchanged.
- **REQ-11 — Persistence:** WHEN the customer force-quits the app and opens it again, and opens the same week, the planner shall show each saved meal on its saved date.
- **REQ-16 (OKR-1) — First-use planning:** WHEN a first-time customer is asked to schedule three meals on three different days, the planner shall let the customer finish within three minutes without help.
- **REQ-17 (OKR-2) — Retrieval:** WHEN the customer reopens the planner after closing it, the planner shall let the customer name the meal on a given day within 30 seconds without help.

## Invariants & Boundaries

- Binding invariants: `INV-1` (reference only), `INV-2` (Central European date), `INV-3` (saved means saved), `INV-4` (language)
- Must not change: the recipe files in `initiative-store/exercise/data/recipes/`; the planner reads them and never edits them.
- Out of this story: recipe details and adding from them (S2), the repeat confirmation (S3), moving and removing (S4). Until S3 ships, a repeat of the same recipe on a day is saved without a question.

## Verification

The examples use real catalogue recipes and the exercise demo week, Monday 4 January 2027 to Sunday 10 January 2027. Recipe ids start `urn:xtra:mealplanner:fixture:`.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01 | Today is Tue 29 Dec 2026; the customer opens the planner | Week 2026-W53 is shown, Mon 28 Dec to Sun 3 Jan, with 7 empty days | Live app check with the device clock set to that date |
| REQ-01 | Device clock is set to another time zone while the Brussels date is Tue 29 Dec 2026 | The same week is shown (INV-2) | Live app check |
| REQ-02 | From 2026-W53, select next week | Week of Mon 4 Jan to Sun 10 Jan 2027 is shown | Live app check |
| REQ-03 | Start adding a meal | Exactly 11 recipes are listed, including `Pompoenrisotto met pecorino` (Hoofdgerecht) and `Rudolfjes` (Dessert); `Buche met kerstboompjes van marsepein` is absent | Live app check; count the list |
| REQ-04 | In the week of 4 Jan, tap "Add meal" on Tue 5 Jan, then + on `libelle-lekker-1991` (Pompoenrisotto met pecorino) | A saved meal appears on Tue 5 Jan; the saved record holds an identity, `2027-01-05` and `urn:xtra:mealplanner:fixture:libelle-lekker-1991` only (INV-1) | Live app check; inspect stored data |
| REQ-05 | Add `libelle-lekker-79605` (Hindestoofpot met vijgen en chocolade) to Tue 5 Jan as well | Tue 5 Jan shows two meals; the other six days stay empty and show no error | Live app check |
| REQ-06 | Chosen date is Sun 3 Jan 2027 while the week of 4 Jan is shown | Nothing is saved; a message explains the date is outside the week; Sun 3 Jan belongs to 2026-W53 | Negative test on the save step |
| REQ-06 | Chosen date is Mon 11 Jan 2027 while the week of 4 Jan is shown | Nothing is saved; a message explains the date is outside the week | Negative test |
| REQ-06 | Chosen date is Mon 4 Jan 2027, then Sun 10 Jan 2027, in the week of 4 Jan | Both are saved on those days | Live app check |
| REQ-07 | Save with recipe `urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein` | Nothing is saved; a message says the recipe is not in the catalogue | Negative test at the save step |
| REQ-10 | Force the save to fail while adding `libelle-lekker-1991` to Tue 5 Jan | "Problem saving the Meal. Please try again" is shown; Tue 5 Jan shows no new meal; earlier saved meals are still there (INV-3) | Live app check with the dev-only failure switch (AD-9) turned on |
| REQ-11 | After the REQ-04 save, force-quit the app, open it again, step to the week of 4 Jan | The meal is on Tue 5 Jan | Live app check |
| REQ-16 (OKR-1) | A first-time tester is asked to schedule three meals on three different days of the week of 4 Jan | All three are saved within three minutes without help | Observed first-use task |
| REQ-17 (OKR-2) | After the restart, a first-time tester is asked what is planned for Tuesday | The tester names Pompoenrisotto met pecorino within 30 seconds without help | Observed retrieval task |

Verify: In the week of 4 January 2027 a tester adds Pompoenrisotto met pecorino to Tuesday 5 January, force-quits and reopens the app, steps to that week and sees the meal on Tuesday; a rejected date (Sunday 3 January) and a forced failed save each leave the week unchanged and show their message.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, sections Requirements, Invariants
- scope — initiative-store/exercise/02-scope-and-requirements.md, sections Working assumptions (Today, Weeks, Restart)
- model — initiative-store/exercise/03-information-model.md, section Storing is not showing
- rules — initiative-store/exercise/04-business-rules.md, rules BR1, BR2, BR3, BR5
- data — initiative-store/exercise/data/README.md
- design — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/DESIGN.md; initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md#state-patterns (surfaces S-1 and S-2, Flow 1, Flow 2)
- mockup — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html, screens 1 to 6
- architecture — initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md (AD-1 to AD-7, AD-9)

## Notes

- Decision: 2026-12-29 — restart means force-quit the app and open it again; no private-window case (arch AD-2). (PO)
- Decision: 2026-12-29 — a tester forces a failed save with the dev-only switch (arch AD-9). (PO)
- Note: this is the first code in the repo. The first task is a smoke scaffold in `mobile-app/` to confirm the toolchain runs on the installed Node (arch, Open questions). The developer also checks that the Brussels date holds when the device time zone changes.
- Note: the UX also shows category chips, recipe thumbnails with a placeholder, a saving spinner and a success toast on S-2. They follow the design and add no requirement.
