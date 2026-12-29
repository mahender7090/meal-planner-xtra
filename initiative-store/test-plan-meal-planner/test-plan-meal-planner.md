---
title: "Test plan: Meal Planner (black box)"
status: draft
created: "2026-12-29"
author: Mary, acting as tester
sources:
  - initiative-store/epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md
  - initiative-store/epic-plan-my-week/tickets/story-change-my-mind.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/arch-spine-meal-planner/arch-spine-meal-planner.md
---

# Test plan: Meal Planner (black box)

Scenarios a tester runs against the built app and reads results without looking at the code. Each case traces to a requirement or invariant. Nothing here has been run: on 2026-12-29 `mobile-app/` held only the blank Expo starter, with no planner code.

## Before you start

- Run on the iOS simulator first (Android is a stretch target), using the Expo app in `mobile-app/`.
- Test data comes from the worked examples in [business-rule-decisions.md](../epic-plan-my-week/business-rule-decisions.md). The demo week is 2027-W01, Monday 4 to Sunday 10 January 2027. The planner must reach it by stepping weeks, because the device date will not be in that week.
- Recipes used: Pompoenrisotto met pecorino, Lamsschenkel met kruidenrisotto, Rudolfjes. The `pending/` Christmas buche must never be plannable.
- Start each case from an empty plan unless it says otherwise.
- Record: Pass, Fail or Blocked, with the app build and the date. Raise any Fail as a bug with the case id.

## Priority cases (the three areas asked for)

### A. Add a meal

| ID | Steps | Expected | Traces to |
| --- | --- | --- | --- |
| A1 | Open 2027-W01, plan Pompoenrisotto on Tue 5 Jan, and save | The week returns and Tuesday shows the meal | REQ-04 |
| A2 | Plan Pompoenrisotto on Mon 4 Jan, then Lamsschenkel on Sun 10 Jan | Both appear, on the first and last day of the week | REQ-04 |
| A3 | Plan Pompoenrisotto, then Rudolfjes, both on Tue 5 Jan | Both shown on Tuesday | REQ-08 |
| A4 | Plan Pompoenrisotto on Tue 5 Jan, then on Thu 7 Jan | Saved as a second meal on Thursday | REQ-10 |
| A5 | Press Save twice quickly on Pompoenrisotto, Wed 6 Jan | Exactly one planned meal | REQ-11 |
| A6 | Plan a meal, fully close the app, reopen, step back to 2027-W01 | Same meal on the same day | REQ-12 |
| A7 | Open a planned Pompoenrisotto | Name, category, yield, ingredients and steps match the catalogue file | REQ-14, INV-1 |
| A8 | Plan three different recipes on three different days, timing yourself | Done within three minutes without hints | OKR-1 |

### B. Empty week

| ID | Steps | Expected | Traces to |
| --- | --- | --- | --- |
| B1 | Open the planner and step to 2027-W01 with nothing planned | Seven days, Mon 4 to Sun 10 Jan, all shown as empty, none as an error | REQ-01, REQ-07 |
| B2 | Press next week from 2027-W01 | 2027-W02 (starts Mon 11 Jan), empty | REQ-02 |
| B3 | View the week that holds Sun 3 Jan 2027 | It is week 2026-W53, not 2027-W01 | REQ-02, INV-4 |
| B4 | Open the planner when the plan is empty | The planner opens on the week that holds today, with no crash | REQ-01 |
| B5 | Plan then remove the only meal of a day | The day shows as empty, not broken | REQ-07 |

### C. Invalid input

| ID | Steps | Expected | Traces to |
| --- | --- | --- | --- |
| C1 | With 2027-W01 open, try to plan on Sun 3 Jan, then on Mon 11 Jan | Not saved; a message says why; the week is unchanged | REQ-05 |
| C2 | Plan Pompoenrisotto on Tue 5 Jan, then try it again on the same day | Second not saved; message; one entry | REQ-09 |
| C3 | Try to plan a recipe id that is not in the catalogue, such as the `pending/` buche | Not saved; message | REQ-06 |
| C4 | Check the recipe list | 11 names and no buche | REQ-03 |
| C5 | Make storage fail, then try to save | The meal is not shown as saved; a message; earlier meals still there | REQ-13, INV-3 |
| C6 | Try to save with no recipe chosen | Save is not possible (design assumption A6) | Design only; confirm with the PO |

Notes: C3 and C5 may not be reachable from the screen. The architecture tests them through a test harness (an injected failing store) and not through the interface, so ask the developer how to trigger each, or mark them Blocked.

## Other cases from the stories

| ID | Steps | Expected | Traces to |
| --- | --- | --- | --- |
| D1 | Open the recipe list and details; make one recipe's photo unavailable | Each recipe shows its photo; the missing one shows the fallback tile with its category and name; layout does not shift; catalogue files unchanged | REQ-19, INV-2 |
| D2 | Move Pompoenrisotto from Tue 5 Jan to Thu 7 Jan | On Thursday; nothing on Tuesday; other meals unchanged | REQ-15 |
| D3 | Move Pompoenrisotto from Tue 5 Jan to Mon 11 Jan | Meal in 2027-W02 on Mon 11 Jan; gone from 2027-W01 | REQ-15 |
| D4 | Move a meal to a day that already holds the same recipe | Stays on its saved date; message | REQ-17 |
| D5 | Remove Rudolfjes on Tue 5 Jan and confirm | Only Rudolfjes removed; Undo shown for 5 seconds | REQ-16, REQ-18 |
| D6 | Press Undo within 5 seconds | Rudolfjes back on Tue 5 Jan | REQ-20 |
| D7 | After a removal, open the recipe list | All 11 recipes still listed, unchanged | REQ-16, INV-2 |
| D8 | Make storage fail, then move a meal | The meal shows on its old date; message | REQ-21, INV-3 |
| D9 | Plan two meals, move one to another week, remove the other, undo, fully close and reopen | Same result after reopening | Story 2 verify path |

## Not testable yet

- OKR-3 (plan again in a second week): out of the exercise and unowned.
- Photo rights: an open question, so only the fallback tile can be checked for now.
- Landscape and large text: parked as not reviewed.
