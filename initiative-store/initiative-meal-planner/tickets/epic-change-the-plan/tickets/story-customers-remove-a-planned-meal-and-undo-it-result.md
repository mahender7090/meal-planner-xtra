---
title: "Customers remove a planned meal and undo it"
ticket: 2.2
status: in-progress
interactive: false
review: "medium"
baseline_revision: "f82bf25a2942e507be2f670024a04282f25b22c6"
---

# Result: story 2.2, remove a planned meal and undo it

No story file existed; the build follows the refined epic [epic-change-the-plan](../epic-change-the-plan.md) (E02-REQ-05 to E02-REQ-11 and its Notes, with the user's decision: remove at once with Undo, no confirmation question). Story 2.1 is in the same result set ([result](story-customers-move-a-planned-meal-to-another-day-of-its-week-result.md)).

## Verification & AC Proof

Same commands and counts as story 2.1: 78 unit, 27 journeys (twice), epic 1 live checks 28 and 11, all passing.

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E02-REQ-05 Offer to remove | `src/view.js:109` | unit; J16, J19 | "Remove from plan" beside Move |
| E02-REQ-06 Remove | `src/planner.js:82` (remove), `src/main.js:199` (removeMeal) | unit; J19, J20, J22, J26 | The sheet closes at once, no question; only that meal goes; message "Removed Rudolfjes from Tuesday 5 Jan." with Undo |
| E02-REQ-07 Undo | `src/planner.js:90` (restore), `src/main.js:216` (undoRemoval) | unit; J19, J20, J21, J27 | Same id, date, recipe and place in the list; stored plan equals the plan before the removal; Undo is used up; works after leaving the week; ends after 8 s |
| E02-REQ-08 Nothing else changes | `src/planner.js:82` | unit; J20 | One of two same-recipe meals removed; the twin and Thursday meal stay |
| E02-REQ-09 Empty day | `src/view.js` (week view) | J19 | Tuesday shows "No meal yet" and the summary "Nothing planned yet." |
| E02-REQ-10 Kept after restart | `src/store.js` | J22, J26 | Removed meals stay removed; restored meal stays |
| E02-REQ-11 Change fails | `src/planner.js:106` | unit (failed remove, failed undo); J23 | Failed remove: error in the sheet, meal stays, no Undo offered. Failed undo: message, plan unchanged, Undo still offered, works on retry |
| INV-3, INV-4, INV-5, INV-6 | as above | as above | Pass |

Accessibility and layout checks tied to this story: keyboard-only flow with real key events (J24: focus lands on Undo after a removal, returns to the day's add button after Undo), Undo waits while it has focus (J27), phone 360 x 640 with every control at least 48 px (J25, J15).

## Rulings

- Ruling: no screens were designed by the UX designer for epic 2 (Sally was not run, and no questions were to be asked). I reused epic 1's design language and its Accessibility Floor. Cost if wrong: a UX pass may change layout and wording; behavior and tests stay.
- Ruling: a "⋯" Change button sits beside each meal row (name "Change <recipe> on <day>") and opens a Change meal sheet with "Move to another day" and "Remove from plan". The row itself still opens the recipe details. Cost if wrong: restyle or replace the control.
- Ruling: Undo stays for 8 seconds (the epic left the duration open). It waits while the pointer is over it or focus is inside it. Cost if wrong: change `UNDO_MS` in `src/main.js:16`.
- Ruling: Undo survives stepping to another week (the epic left this open), because someone who removes a meal and steps on should not lose the chance. Opening any sheet clears it, because the message would cover the sheet's confirm button. Cost if wrong: small change in `src/main.js`.
- Ruling: after a removal, focus moves to the Undo button so keyboard and screen-reader users can reach it in time. Cost if wrong: one line.
- Ruling: the 42 px day-chip bug found by journey J15 in the first test run is fixed here (chips wrap to a second row on narrow screens; "+ Add meal" and "Back to this week" are 48 px). J15 no longer carries an expected-failure marker.

## Review

Same independent review as story 2.1 (one pass over the whole epic 2 change). Finding 1, Undo hard to reach by keyboard and its timer ignoring focus, was verified and fixed: focus moves to Undo, and the timer re-checks focus when it fires. While fixing it I found that the first fix was incomplete (focus targets were searched only inside the app area; headless Chrome does not fire focus events in an unfocused window); journeys J24 and J27 caught both and now pass. Coverage gaps: no VoiceOver run; announcement order of the polite message against the focus move is unverified. Rejected findings: none.
