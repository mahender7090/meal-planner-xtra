---
tracker_id: ""
id: 1
type: story
title: "Customers plan and keep meals on a week"
parent: epic-plan-meals-on-a-week
covers: [E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12, E01-REQ-16]
okrs: [OKR-1, OKR-2, OKR-3]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-8]
context:
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml
  - initiative-store/exercise/data/README.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
after: []
refined: true
hitl: false
risk: medium
---

# Customers plan and keep meals on a week

## Description

A customer opens the planner, sees a Monday-to-Sunday week, schedules recipes from the supplied catalogue on days of that week, and finds the same meals on the same days after fully restarting the browser or app. This is the first slice of the Meal Planner and carries its riskiest path: save, store, and get back.

- **See the week.** The planner opens on the week containing today and lets the customer step to the previous or next week.
- **Plan meals.** The customer picks a recipe and a date. A day can hold several meals. The same recipe can be planned on different dates, never twice on one date.
- **Refuse bad input.** A repeat of the same recipe and date, a date outside the week, an unknown recipe and a failed save each leave the plan untouched and tell the customer.
- **Keep the plan.** Saved meals survive a full restart. Reading a recipe's details is the next story. The customer chooses the day first, then the recipe.

Screen text is English. Recipe names stay as in the catalogue, in Dutch. One simulated customer; no login.

## Requirements

- **E01-REQ-01 — Open on this week:** WHEN the customer opens the planner, the planner shall show Monday to Sunday of the ISO week that contains today, read from the device clock in Europe/Brussels.
- **E01-REQ-01 — Meals under their days:** WHEN the week is shown, the planner shall list each planned meal under its date.
- **E01-REQ-02 — Step between weeks:** WHEN the customer selects the previous or next week, the planner shall show that week's days and planned meals.
- **E01-REQ-03 — Empty days:** WHILE a day has no planned meal, the planner shall show that day as empty.
- **E01-REQ-04 — Browse recipes:** WHEN the customer opens recipe browsing, the planner shall list every recipe of the supplied catalogue by its catalogue name.
- **E01-REQ-05 (OKR-1) — Schedule a meal:** WHEN the customer confirms a recipe and a date in the open week, the planner shall save a planned meal with its own identity and the recipe `@id`.
- **E01-REQ-05 — Show it where it belongs:** WHEN a planned meal is saved, the planner shall show it on its date.
- **E01-REQ-06 — Several meals per day:** WHEN the customer schedules a different recipe on a day that holds a planned meal, the planner shall keep the existing meal and show both.
- **E01-REQ-07 — Same recipe, other dates:** WHEN the customer schedules a recipe that is already planned on another date, the planner shall save a separate planned meal for the new date.
- **E01-REQ-08 — No duplicate on a day:** IF a request would plan a recipe on a date that already holds that recipe, including a repeated Save, THEN the planner shall add no second entry.
- **E01-REQ-08 — Say so:** IF a request would plan a recipe on a date that already holds that recipe, THEN the planner shall show a message that the recipe is already planned for that day.
- **E01-REQ-09 — Date inside the week:** IF the chosen date is outside the open week, THEN the planner shall not save the meal and shall tell the customer why.
- **E01-REQ-10 — Recipe in the catalogue:** IF the chosen recipe is not in the supplied catalogue, THEN the planner shall not save the meal and shall tell the customer why.
- **E01-REQ-11 — Honest saving:** IF saving a meal fails, THEN the planner shall not show the meal as saved.
- **E01-REQ-11 — Keep the last plan:** IF saving a meal fails, THEN the planner shall leave the last saved plan intact and tell the customer the save failed.
- **E01-REQ-12 (OKR-2, OKR-3) — Meals survive a restart:** WHEN the customer reopens the planner after fully quitting and restarting the browser or app in a normal window at the same address, the planner shall show every saved planned meal on its saved date.
- **E01-REQ-16 — Plan could not be loaded:** IF the planner cannot load the saved plan, THEN the planner shall tell the customer the plan could not be loaded.
- **E01-REQ-16 — Try again:** IF the planner cannot load the saved plan, THEN the planner shall offer to try again.
- **E01-REQ-16 — Not empty:** IF the planner cannot load the saved plan, THEN the planner shall not show the week as empty.

## Invariants & Boundaries

- Binding invariants: `INV-1` (week bounds), `INV-2` (catalogue only), `INV-3` (empty days), `INV-4` (own identity), `INV-5` (honest saving), `INV-8` (no duplicate on a day)
- Must not change: the recipe files in `initiative-store/exercise/data/recipes/`, which are read-only.
- Must not change: any other planned meal when one is added.
- Out of this story: opening a planned meal to read its recipe (story 2); moving or removing meals (epic 2).

## Verification

Worked example, week of Monday 4 January 2027. Its days are Mon 4, Tue 5, Wed 6, Thu 7, Fri 8, Sat 9, Sun 10. The week before is 2026-W53: Mon 28 Dec to Sun 3 Jan.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | Device date Wed 6 Jan 2027, Brussels time | Planner shows Mon 4 to Sun 10 Jan 2027 | Live app check with the device clock set to that date |
| E01-REQ-01 | Device date Sun 3 Jan 2027 | Planner shows Mon 28 Dec 2026 to Sun 3 Jan 2027 (2026-W53), not 2027-W01 | Live app check |
| E01-REQ-02 | Select next week from Mon 28 Dec 2026 to Sun 3 Jan 2027 | Planner shows Mon 4 to Sun 10 Jan 2027; selecting previous returns to W53 | Live app check |
| E01-REQ-03 | Week of 4 Jan with nothing saved | All seven days shown as empty | Live app check |
| E01-REQ-04 | Open recipe browsing | The 11 catalogue recipes appear by their Dutch names; the pending buche is not listed | Live app check against `data/recipes/` |
| E01-REQ-05 | Schedule *Pompoenrisotto met pecorino* on Tue 5 Jan | Tue 5 Jan shows it; no other day changes | Live app check |
| E01-REQ-05 | Same, then inspect what was stored | The stored meal holds its own identity, the date and `urn:xtra:mealplanner:fixture:libelle-lekker-1991`, and no ingredients | Inspect the stored data |
| E01-REQ-06 | Add *Camembertkroketjes* on Tue 5 Jan | Tue 5 Jan shows both meals | Live app check |
| E01-REQ-07 | Add *Pompoenrisotto met pecorino* on Thu 7 Jan | Thu 7 Jan and Tue 5 Jan each show it, as two separate meals | Live app check |
| E01-REQ-08 | Save *Pompoenrisotto met pecorino* on Tue 5 Jan again, or press Save twice | Tue 5 Jan still shows it once; an already-planned message appears | Live app check |
| E01-REQ-09 | Submit Sun 3 Jan while the week of 4 Jan is open | Nothing saved; message explains the date is outside the week | Live app check; negative test on the save rule |
| E01-REQ-09 | Submit Mon 4 Jan and Sun 10 Jan in the week of 4 Jan | Both saved, on Mon 4 and Sun 10 | Live app check |
| E01-REQ-10 | Submit a recipe `@id` not in the catalogue | Nothing saved; message says the recipe is unknown | Negative test on the save rule |
| E01-REQ-11 | Make storage unavailable, then save a meal | Meal not shown as saved; earlier meals unchanged; message says the save failed | Fault-injection check |
| E01-REQ-12 | Save the meals above, fully quit and reopen the browser or app in a normal window at the same address, step to the week of 4 Jan | Tue 5 Jan has two meals, Thu 7 Jan has one, all as saved | Live app check |
| E01-REQ-16 | Make the saved plan unreadable, then open the planner | Message says the plan could not be loaded; a try-again action is offered; the week is not shown as empty; once the plan is readable again, trying again shows the saved meals | Fault-injection check |

Verify: In the week of 4 January 2027, plan *Pompoenrisotto met pecorino* and *Camembertkroketjes* on Tuesday and *Pompoenrisotto met pecorino* again on Thursday. Press Save a second time on the Tuesday risotto and see the already-planned message. Quit the browser or app completely, reopen it in a normal window at the same address, step to that week, and see the same three meals on the same days.

## References

- parent — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md, section Requirements
- design — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md, initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md#state-patterns
- architecture — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md, initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml
- source — initiative-store/exercise/04-business-rules.md, BR1 to BR5
- source — initiative-store/exercise/03-information-model.md
- source — initiative-store/exercise/data/README.md

## Notes

- Decision: 2026-12-29 — message wording and placement are as in `EXPERIENCE.md`, State Patterns and the microcopy table (UX-1, accepted by the user). Day first, then recipe (UX-4). The plan-could-not-be-loaded state is in scope as E01-REQ-16 (UX-5).
- Decision: 2026-12-29 — Winston settled UI and storage (ARCH-1, ARCH-2); see the architecture companions.
- Open question: Real brand colours for Xtra (UX-6). Owner: facilitator or Xtra; before a demo.
- Open question: The architecture run does not yet cover E01-REQ-16 (loading failure). Owner: Winston; confirm or extend before the build.
