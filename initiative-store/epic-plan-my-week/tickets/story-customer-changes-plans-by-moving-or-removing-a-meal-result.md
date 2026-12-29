---
title: "Customer changes plans by moving or removing a meal (S4)"
ticket: "story-customer-changes-plans-by-moving-or-removing-a-meal"
status: built
interactive: true
review: "none (not executed; see Review)"
baseline_revision: "52e964875c8f8a32cff9bbaa80c94a113c298426"
---

# Result: Customer changes plans by moving or removing a meal

Built in `mobile-app/`: the three dots on a planned meal open an actions sheet (View recipe, Move to another day, Remove from plan). Move picks another day of the shown week; a move onto the same recipe uses the S3 confirmation; Remove asks first. Stored meals keep their id and recipe; only the date changes on a move (AD-3). Screens follow mockup screens 10 to 12.

## Verification & AC Proof

Command: `cd mobile-app && npx jest` → 5 suites, 102 tests passed; `npx tsc --noEmit` → exit 0. All rows ran as component or unit tests against a fake disk. **No live app check was run for this story.**

| ID | Implementation | Executed Test | Observed Result |
| --- | --- | --- | --- |
| REQ-14 (sheet) | `src/ui/MealActions.tsx`, `src/ui/WeekScreen.tsx` | `PlannerApp.test.tsx` "opens an actions sheet named after the recipe with view, move and remove" | Passed |
| REQ-14 (chips) | `MealActions.tsx`, `src/ui/components.tsx` (`DayChips`) | "moves a meal to another day…" | Passed: current day disabled. Seven chips are shown but only Tuesday's state is asserted |
| REQ-14 (move) | `src/store/planStore.ts` (`move`), `src/planner/planner.ts` | same test; `planStore.test.ts`, `planner.test.ts` | Passed: risotto on Thursday, stew still on Tuesday, stored `{m1, 2027-01-07, recipe}` |
| REQ-14 (restart) | `planStore.ts` | "keeps the change after a restart" (new app on the same fake disk) | Passed under a fake disk. NOT verified with a real force-quit |
| REQ-14 (repeat) | `MealActions.tsx` | "asks first when the move would repeat the recipe on that day, and Cancel keeps the meal where it was" | Passed, including confirming afterwards |
| REQ-14 (failure) | `MealActions.tsx` | "keeps the meal where it was and shows the problem message when a move fails" | Passed: banner "Problem saving the change. Please try again" |
| REQ-14 (no day chosen) | `MealActions.tsx` | "does not move anything until a day is chosen" | Passed |
| REQ-15 (dialog, Cancel) | `MealActions.tsx` | "asks before removing, and Cancel leaves the meal" | Passed |
| REQ-15 (remove) | `planStore.ts` (`remove`) | "removes only that meal and shows the day as empty again" | Passed. The recipe file is not touched by any code path; not separately asserted |
| REQ-15 (failure) | `MealActions.tsx` | "keeps the meal and shows the problem message when a removal fails" | Passed |
| REQ-18 (OKR-3) | `src/ui/PlannerApp.tsx` | "works in a week other than the demo week (REQ-18)" | Passed for moving a meal in the week of 11 Jan. Adding a meal there is covered by the S1 tests only for the demo week |

## Rulings

- Ruling: the open question on the "Add again" label when moving is not resolved; the S3 dialog is reused unchanged, as the epic Notes say - cost if wrong: one string and one prop. Owner: PO with Sally.
- Ruling: the meal row opens the recipe (S2) and the dots open the sheet, as two separate touch targets.

## Review

Executed level: none. No independent review ran. Coverage gap: all code for this story.

## Not done

- Live app check on a simulator or device, and a real force-quit.
- The system Back button on the sheet and dialogs.
- Adding a meal in the week of 11 Jan.
- OKR-3 (a pilot).
- `tickets.toml` was not changed.
