---
id: 4
type: story
title: "Customer changes plans by moving or removing a meal"
parent: epic-plan-my-week
covers: [REQ-14, REQ-15, REQ-18]
okrs: [OKR-3]
invariants: [INV-1, INV-3]
context:
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html
  - initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md
after: [3]
refined: false
hitl: false
risk: low
---

# Customer changes plans by moving or removing a meal

## Description

A customer moves a planned meal to another day of the shown week, or removes it, and plans a meal in the next week. Only the chosen meal changes. Build this after S1 to S3 are verified (epic decision).

- **Actions:** the three-dots button on a meal row opens a sheet with "View recipe", "Move to another day" and "Remove from plan".
- **Move:** the customer picks another day of the shown week; the same recipe on that day asks the S3 question first.
- **Remove:** the customer confirms in a dialog.
- **Next week:** the customer steps to the following week and adds a meal there.

## Requirements

- **REQ-14 — Meal actions:** WHEN the customer taps the three-dots button on a meal row, the planner shall show the rows "View recipe", "Move to another day" and "Remove from plan".
- **REQ-14 — Day choice:** WHEN the customer chooses "Move to another day", the planner shall show the seven days of the shown week and shall not allow the meal's current day.
- **REQ-14 — Move a meal:** WHEN the customer picks a day and taps "Move here", the planner shall change only that meal's date.
- **REQ-14 — Rest unchanged:** WHEN a meal is moved, the planner shall leave its recipe and all other meals unchanged.
- **REQ-14 — Move onto the same recipe:** IF the chosen day already holds the same recipe, THEN the planner shall show the "Already planned" confirmation before moving.
- **REQ-14 — Cancel the move:** WHEN the customer selects "Cancel" on that confirmation, the planner shall leave the meal on its original date.
- **REQ-14 — Move failure:** IF saving the move fails, THEN the planner shall show "Problem saving the change. Please try again" and shall leave the meal on its original date.
- **REQ-15 — Confirm removal:** WHEN the customer chooses "Remove from plan", the planner shall show a dialog with the buttons "Remove" and "Cancel".
- **REQ-15 — Remove a meal:** WHEN the customer selects "Remove", the planner shall delete only that meal and shall leave the recipe and all other meals unchanged.
- **REQ-15 — Cancel the removal:** WHEN the customer selects "Cancel", the planner shall leave the plan unchanged.
- **REQ-15 — Remove failure:** IF saving the removal fails, THEN the planner shall show "Problem saving the change. Please try again" and shall keep the meal.
- **REQ-18 (OKR-3) — Next week:** WHEN a customer who planned a meal in one week opens the following week, the planner shall let the customer schedule a meal there.

## Invariants & Boundaries

- Binding invariants: `INV-1` (reference only), `INV-3` (saved means saved)
- Must not change: the recipe files; the stored meal keeps only identity, date and recipe `@id`; a moved meal keeps its identity.
- Out of this story: moving a meal to another week; moving by drag and drop.

## Verification

Recipe ids start `urn:xtra:mealplanner:fixture:`. Week of Monday 4 January to Sunday 10 January 2027. Start with `libelle-lekker-1991` and `libelle-lekker-79605` on Tue 5 Jan.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-14 | Tap the three dots on the risotto row | Sheet with the three rows | Live app check |
| REQ-14 | Choose "Move to another day" | Seven day chips for 4 to 10 Jan; Tuesday dimmed and not selectable | Live app check |
| REQ-14 | Pick Thu 7 Jan, tap "Move here" | Risotto on Thursday; the other meal still on Tuesday; stored date `2027-01-07`, same identity and recipe `@id` | Live app check; inspect stored data |
| REQ-14 | Force-quit and reopen; open the week of 4 Jan | Risotto still on Thursday | Live app check |
| REQ-14 | Thu 7 Jan already holds the risotto; move a second risotto there | "Already planned" dialog; "Cancel" leaves it on its day | Live app check |
| REQ-14 | Failure switch on, move a meal | Banner "Problem saving the change. Please try again"; meal on original day | Live app check |
| REQ-15 | Choose "Remove from plan" | Dialog "Remove" and "Cancel" | Live app check |
| REQ-15 | Select "Remove" on the Tuesday stew | Only the stew disappears; the risotto is unchanged; the recipe file is unchanged | Live app check; inspect stored data |
| REQ-15 | Select "Cancel" | Plan unchanged | Live app check |
| REQ-15 | Failure switch on, remove a meal | Banner shown; meal still there | Live app check |
| REQ-18 (OKR-3) | After planning in the week of 4 Jan, step to Mon 11 Jan and add a meal | Saved and shown in the week of 11 Jan | Live app check; early signal in a two-week pilot, target 4 of 10 |

Verify: In the week of 4 January 2027 a tester moves one of two planned Tuesday meals to Thursday and removes the other; the recipes and all other meals are unchanged, also after force-quitting and reopening the app.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, sections Requirements, Notes (move onto a repeat)
- rules — initiative-store/exercise/04-business-rules.md, rule BR6
- design — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md#component-patterns (Meal actions sheet, Remove dialog, Day chips), #state-patterns (Move or remove failed), Flow 5
- mockup — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html, screens 10 to 12
- architecture — initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md (AD-3, AD-6; `move` and `remove` on the plan store)

## Notes

- Decision: 2026-12-29 — build after S1 to S3 are verified (epic Notes).
- Decision: 2026-12-29 — a move onto the same recipe uses the S3 confirmation; Cancel keeps the original day (epic Notes).
- Open question: the S3 button reads "Add again", which is odd when moving. Keep the wording from the epic or add a move-specific label? Owner: PO with Sally.
- Note: REQ-18 only needs next week to be reachable; OKR-3 is an early signal from a pilot, not a build gate.
