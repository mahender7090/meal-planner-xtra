---
sources:
  - ../../../initiative-meal-planner.md
  - ../epic-change-your-mind.md
  - ../../epic-plan-a-week/ux-epic-plan-a-week/DESIGN.md
  - ../../epic-plan-a-week/ux-epic-plan-a-week/EXPERIENCE.md
status: final
updated: "2026-12-29"
---

# Change your mind: Experience

Inherits tokens from [plan-a-week DESIGN.md](../../epic-plan-a-week/ux-epic-plan-a-week/DESIGN.md) read-only, and the screens S1 to S5 and patterns from [plan-a-week EXPERIENCE.md](../../epic-plan-a-week/ux-epic-plan-a-week/EXPERIENCE.md). Wireframes: [change-your-mind-wireframes.html](wireframes/change-your-mind-wireframes.html) (M1 to M6). This epic is built only after story 1 of plan-a-week is verified.

## Screens

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| S5 Meal details (changed) | Tap a meal on S1 | Adds two buttons, "Move" and "Remove", under the recipe content | E02-REQ-01, 03 |
| S6 Move meal | "Move" on S5 | Choose a new day and slot in the open week | E02-REQ-01, 02, 07, 08 |
| S7 Move repeat confirm (sheet) | "Move meal" on S6 when the recipe is already on the target date | Ask before moving onto a date with the same recipe | E02-REQ-07 |
| S8 Remove confirm (sheet) | "Remove" on S5 | Ask before removing | E02-REQ-03, 04 |

Non-UI: E02-REQ-02 and E02-REQ-04 (other meals and recipe stay unchanged) are data rules; the UI shows the week after a change with every other meal still in place. E02-REQ-06 (plan a following week) is already served by week stepping in plan-a-week S1; no new screen. OKR-3 measurement is not built (parked in the initiative).

## Key flows

**Flow 1: Fatima moves Tuesday dinner to Friday.**
1. On S1 she taps the meal, S5 opens, she taps Move.
2. S6 shows the meal, its current day and slot, and a day strip and slot grid. Current day and slot are preselected. She taps Fr and keeps Dinner.
3. She taps Move meal. S1 shows with Friday selected, the meal under Friday dinner and Tuesday empty at that slot. A toast says "Moved to Friday dinner" with an Undo button.

**Flow 2: Move onto a date that holds the same recipe (E02-REQ-07).** If the recipe is already on the target date in any slot, S7 opens. "Move anyway" saves and returns to S1. "Don't move" returns to S6 with choices kept; nothing changes.

**Flow 3: Move onto a full snack day (E02-REQ-08).** Choosing Snack on a day that holds 3 snacks and tapping Move meal shows the snack-limit message on S6. Nothing changes.

**Flow 4: Remove a meal.** On S5 she taps Remove. S8 opens. "Remove" removes only that meal and returns to S1 with a toast "Removed" and an Undo button. "Keep it" closes S8. If the same recipe is planned on other days or slots, those stay.

## State patterns

| Surface | State | Behaviour |
| --- | --- | --- |
| S6 | Same day and slot as now | "Move meal" stays active; the move does nothing and returns to S1 without a toast. |
| S6 | Snack limit (E02-REQ-08) | Show "A day holds at most 3 snacks. Choose another day or slot." Nothing changes. The meal being moved does not count against its own old snack slot. |
| S6 | Repeat on target date | Open S7. Moving within the same date does not trigger S7 for the meal itself. |
| S6 and S8 | Save fails (E02-REQ-05) | Close the sheet, return to S1 showing the last saved plan, and show "We couldn't save the change. Your plan is as it was." Meal stays on its old date and slot. |
| S8 | Meal already gone (changed elsewhere) | Return to S1 with "This meal is no longer planned." |
| K0 to K2 for Move | K0 form ready, K1 "Moving…" button disabled, K2 success toast on S1 or error message. |

## Undo
Decided 2026-12-29 (Vamshi). After a successful move or removal, the toast stays for 6 seconds with an "Undo" button.
- Undo after a move puts the meal back on its old date and slot. Undo after a removal restores the meal on its old date and slot, with the same planned-meal identity (INV-10). Only that one meal changes (INV-7).
- If the toast closes, or the customer opens another screen, Undo is gone.
- If Undo fails to save (E02-REQ-05 pattern), show "We couldn't undo that. Your plan is as it was." and leave the plan unchanged.
- Undo toasts must stay reachable above the bottom button and be announced as text, not only a colour.
- **Requirement gap:** the epic has no requirement for Undo. The PO must add one (suggest E02-REQ-09) before the story is detailed. The snack-limit and repeat rules do not apply to Undo of a removal when the old slot is now full; the PO must decide this case. Suggested answer: show the snack-limit message and keep the meal removed.

## Component patterns
- **Move and Remove buttons:** Move is secondary, Remove is secondary with `{colors.error}` text. Neither is primary, because the main action of S5 is reading the recipe.
- **Remove sheet:** same sheet pattern as plan-a-week S4. Focus starts on "Keep it". Back gesture counts as "Keep it".
- **Day strip and slot grid:** reused from plan-a-week S3, with current values preselected.

## Microcopy

| Moment | Text |
| --- | --- |
| Buttons on S5 | Move, Remove |
| Move confirm | Move meal |
| Move repeat sheet | "[Recipe] is already planned on [weekday] ([slot]). Move it there anyway?" with "Move anyway" and "Don't move" |
| Remove sheet | "Remove this meal?" "[Recipe], [weekday] [slot], will be removed. Other meals stay." with "Remove" and "Keep it" |
| Success toasts | Moved to [weekday] [slot]; Removed (each with Undo) |
| Undo failure | We couldn't undo that. Your plan is as it was. |
| Failure | We couldn't save the change. Your plan is as it was. |

## Accessibility
Same sensible defaults as plan-a-week: 44 px targets, 4.5 to 1 text contrast, errors never by colour alone. Remove uses words, not only a colour.
