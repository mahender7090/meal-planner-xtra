---
name: Xtra Meal Planner — change the plan (experience spine)
status: final
sources:
  - ../epic-change-the-plan.md
  - ../tickets/story-customers-move-a-planned-meal-to-another-day-of-its-week-result.md
  - ../tickets/story-customers-remove-a-planned-meal-and-undo-it-result.md
  - ../../epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md
updated: 2026-12-29
---

# Xtra Meal Planner — change the plan (experience spine)

Extends the epic 1 spine ([EXPERIENCE.md](../../epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/EXPERIENCE.md)); its voice, state patterns and Accessibility Floor apply unchanged. Visual tokens: [DESIGN.md](DESIGN.md). Composition: [mockups/change.html](mockups/change.html). Decisions from the customer-facing owner: a meal moves only within its own week; removal acts at once and offers Undo.

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Change meal | "⋯" button beside a meal row | Offer the two actions: move, remove | E02-REQ-01, E02-REQ-05 |
| Move meal | "Move to another day" | Pick a new day of the same week and confirm | E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-08, E02-REQ-11 |
| Undo toast | Immediately after "Remove from plan" | Bring the meal back | E02-REQ-06, E02-REQ-07, E02-REQ-09, E02-REQ-11 |

Sheets never stack. The meal row itself still opens the recipe (epic 1); only the ⋯ button opens Change meal.

## Component Patterns

| Component | Behavior |
|---|---|
| Change button | One per meal row, including several on one day and the same recipe twice. |
| Change meal sheet | Title is the recipe name (Dutch). Line "Planned for <day date>". Buttons: "Move to another day" (primary), "Remove from plan" (destructive ghost). Close returns to My week with focus on the ⋯ that opened it. |
| Move meal sheet | Seven day chips of the meal's own week only (a meal on Sat 2 Jan 2027 shows Mon 28 Dec to Sun 3 Jan). Current day is marked "now". Confirm reads "Choose another day" and is disabled until a different day is picked, then "Move to <day date>"; while saving "Moving…" and disabled. |
| Move result | Sheet closes, toast "Moved to <day date>." (3.5 s), the meal appears on the new day (flash, or tint with Reduce Motion), only there. Moved meal goes to the end of that day's list. |
| Remove | No confirmation question: the sheet closes, the row disappears, toast "Removed <recipe> from <day date>." with "Undo" for 8 seconds. |
| Undo | Puts the meal back on its day and at its place in the list; toast "Restored <recipe> to <day date>." |

## State Patterns

| State | Surface | Treatment | Covers |
|---|---|---|---|
| Move saved | My week | As above | E02-REQ-02 |
| Day left empty | My week | Day card reads "No meal yet"; the summary line updates; no warning | E02-REQ-09 |
| Move, remove or Undo fails | Move sheet or Change sheet | Sheet stays open, choice kept, red message "We couldn't save this change. Your plan has not changed. Try again." The row does not move or vanish. A failed Undo keeps the Undo button for the rest of its time and shows the message in the toast. | E02-REQ-11 |
| Invalid day | Move meal | The screen cannot offer days outside the week. IF one reaches saving, THEN "That day is not in this week." and nothing changes. | E02-REQ-04 |
| Meal already gone | Change or Move sheet | Meal was removed in another tab: the sheet closes and the toast says "That meal is no longer in your plan." | E02-REQ-08 |
| Undo expired | My week | Toast leaves after 8 s unless hovered or focused; the removal is then final. No hidden bin. | E02-REQ-07 |
| Stale plan | My week | If another tab changed the plan, the next action re-reads it first; the customer sees the current plan. | INV-4 |
| Offline, permission | All | Not applicable (plan on device, no login). | — |

### Keyframes: remove with Undo

K0 My week → K1 Change meal → K2 Row gone, toast with Undo (focus on Undo) → K3a Undo pressed: meal back, "Restored…" toast, or K3b 8 s pass: toast leaves, removal stays.

## Interaction Primitives

- Tap only; no swipe-to-delete or long-press (hidden gestures are hard to discover and easy to trigger by accident).
- Undo is the safety net, not a confirm dialog: one decision per action.
- Undo survives stepping to another week. Opening any sheet clears it, because the toast would cover the sheet's confirm button.
- Keyboard: after a removal focus moves to Undo, so a keyboard or screen-reader customer can reach it in time; the timer waits while focus is inside the toast.
- **Banned:** drag-and-drop, auto-confirm timers on moves, red filled buttons, "Are you sure?" dialogs for an undoable action.

## Accessibility Floor

Same floor as epic 1, plus: ⋯ buttons are named with recipe and day (never a bare glyph); the toast is a polite live region outside the screen content so it is announced after the view changes; the Undo button is at least 48px; the drain line is decorative and static under Reduce Motion; the current day chip is described as "now planned" via a hidden description.

## Key Flows

### Flow 4 — Change of plans (Lotte, Tuesday morning)

1. Lotte sees Pompoenrisotto on Tuesday and taps its "⋯". (E02-REQ-01)
2. She taps "Move to another day", picks Friday; the button names "Move to Friday 8 Jan". (E02-REQ-03)
3. She confirms. **Climax:** the meal is on Friday only, toast "Moved to Friday 8 Jan.", everything else untouched. (E02-REQ-02, E02-REQ-08)
Failure: saving fails, the sheet stays with the red message and she tries again. (E02-REQ-11)

### Flow 5 — Remove by mistake (Lotte)

1. She taps "⋯" on Camembertkroketjes, then "Remove from plan". (E02-REQ-05)
2. The row disappears at once; toast "Removed Camembertkroketjes from Thursday 7 Jan." with Undo. (E02-REQ-06)
3. She realises it was the wrong row and taps Undo. **Climax:** it is back in its place. (E02-REQ-07)
Empty: if it was the only meal, the day reads "No meal yet". (E02-REQ-09)

## Review of the developer's Rulings (confirm or correct)

| Ruling | Sally's call |
|---|---|
| ⋯ button beside the row, named with recipe and day | **Confirm.** Keeps the row's tap for the recipe and is easy to find. |
| Change meal as a full-screen sheet | **Refine (recommended, small):** use a bottom action sheet over a scrim; two buttons do not need a full screen and the week stays visible. Move stays full-screen. Not blocking; behavior and tests are unchanged. |
| Move shows the seven days of the meal's week, confirm disabled until another day | **Confirm.** Add the "now" marker (already built). |
| Moved meal goes to end of the target day | **Confirm** [ASSUMPTION: no customer need to order meals within a day]. |
| Undo 8 s, pauses on hover or focus | **Confirm.** Add the thin draining line so the deadline is visible. [ASSUMPTION: built app has no drain line yet.] |
| Undo survives week stepping; opening a sheet clears it | **Confirm.** |
| Focus moves to Undo after removal | **Confirm.** |
| Remove is a plain button | **Correct:** style it as a destructive ghost (red text, no fill), second under Move. Already built that way. |

## Inspiration & Anti-patterns

- **Lifted from mail and chat apps:** act first, offer Undo for a few seconds.
- **Rejected — confirm dialog before removing:** adds a step to every removal to guard against rare mistakes; Undo is cheaper.
- **Rejected — drag meals between days:** needs a calendar grid, which epic 1 rejected on phones.
- **Rejected — move to another week:** decided by the product owner for this release.

## Prototype notes

[mockups/change.html](mockups/change.html): buttons at the top jump to My week, the Change sheet, the Move sheet, a failed move, Removed with Undo (the drain line pauses while the pointer is over the toast), a day left empty, and a meal already gone. In the prototype, Move really moves the meal; Undo restores the starting week.
