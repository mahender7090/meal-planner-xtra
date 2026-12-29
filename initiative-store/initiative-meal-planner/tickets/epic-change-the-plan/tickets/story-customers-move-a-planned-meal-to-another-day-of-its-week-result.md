---
title: "Customers move a planned meal to another day of its week"
ticket: 2.1
status: in-progress
interactive: false
review: "medium"
baseline_revision: "f82bf25a2942e507be2f670024a04282f25b22c6"
---

# Result: story 2.1, move a planned meal to another day of its week

The story has no story file (it was still a thin entry); the build follows the refined epic [epic-change-the-plan](../epic-change-the-plan.md) (E02-REQ-01 to E02-REQ-11 and its Notes). Built together with story 2.2 because both use the same Change sheet and the same planner functions.

## Verification & AC Proof

Commands (Node needs `export ASDF_NODEJS_VERSION=24.18.0` on this machine), all run fresh after the last edit:
- `cd mobile-app && node --test "tests/unit/*.test.js"` → 78 pass, 0 fail ([results](../../../../../mobile-app/tests/results/unit-test-results.md))
- `node tests/run-journeys.mjs` → 27 pass, 0 fail, run twice with no retries ([results](../../../../../mobile-app/tests/results/e2e-journeys-results.md))
- `node tests/e2e/run.mjs` (28 pass) and `node tests/e2e/story2.mjs` (11 pass): epic 1 regression, no failures

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E02-REQ-01 Offer to move | `src/view.js:109` (changeSheetView), `src/view.js:53` (Change button) | unit `view.test.js`; journey J16, J24 | Change button on every meal row; sheet offers "Move to another day" |
| E02-REQ-02 Move to another day | `src/planner.js:72` (move), `src/main.js:176` (confirmMove) | unit `planner-change.test.js`; J16, J17, J18, J26 | Only the date changes; same id and recipe; Tuesday to Friday shows on Friday only; toast "Moved to Friday 8 Jan." |
| E02-REQ-03 Days of the week only | `src/view.js:124` (moveSheetView) | unit (week 53 case); J16, J18 | Seven chips Mon 4 to Sun 10; for a meal on 2 Jan 2027: Mon 28 Dec to Sun 3 Jan, never 4 Jan |
| E02-REQ-04 Invalid target | `src/planner.js:72` | unit: 3 Jan, 11 Jan, 28 Dec, 30 Feb, undefined, "tomorrow" refused with "That day is not in this week."; nothing saved | Pass. The screen cannot offer these days; checked at the planner seam only |
| E02-REQ-08 Nothing else changes | `src/planner.js:72` | unit (two same-recipe meals; recipe files compared); J16 (catalogue hash), J17 | The twin and other days stay; recipe files byte-identical |
| E02-REQ-10 Kept after restart | `src/planner.js`, `src/store.js` | J22, J26 (full Chrome quit and reopen) | Moved meal still on its new day |
| E02-REQ-11 Change fails | `src/planner.js:106` (commit) | unit (failing store); J23 (browser write refused) | Message "We couldn't save this change. Your plan has not changed. Try again."; meal stays on its day; choice kept; works again after recovery |
| INV-1, INV-4, INV-5, INV-6 | as above | as above | Pass |
| OKR-3 | measured by the pilot | — | NOT VERIFIED (out of scope here) |

Test sanity: four deliberate breaks (remove deletes by recipe, move creates a new identity, move accepts other weeks, undo puts the meal at the end) each failed 2 to 6 tests, except "accepts other weeks", which only the unit tests can catch (the screen never offers other weeks); code restored, all pass.

## Rulings

- Ruling: no screens were designed by the UX designer for epic 2 (Sally was not run, and no questions were to be asked). I reused epic 1's design language and its Accessibility Floor. Cost if wrong: a UX pass may change layout and wording; behavior and tests stay.
- Ruling: a "⋯" Change button sits beside each meal row (name "Change <recipe> on <day>") and opens a Change meal sheet with "Move to another day" and "Remove from plan". The row itself still opens the recipe details. Cost if wrong: restyle or replace the control.
- Ruling: choosing the day the meal is already on is not possible on screen: the button reads "Choose another day" and stays disabled. At the planner, such a move saves nothing and reports no change (epic assumption). Cost if wrong: none.
- Ruling: a moved meal goes to the end of the target day's list (epic assumption).
- Ruling: moving, removing and undoing re-read storage before writing, so a second tab cannot overwrite them; a meal that another tab already removed closes the sheet and shows "That meal is no longer in your plan." and the real plan.

## Review

Level: medium, one fresh reviewer (default host subagent on the session model, no reviewer target). Verdict: no unmet requirement and no crash path in the happy paths. Findings, all verified against the code:
1. Undo was the last tab stop and its 8 s timer ignored focus → fixed (see 2.2).
2. After a cross-tab conflict the planner kept showing a stale meal or a move that did not happen → fixed: `stale()` in `src/planner.js:100`; unit test added.
3. `find()` returning null would crash render (not reachable before, reachable after fix 2) → fixed: render closes a sheet whose meal is gone, `mealGone()` in `src/main.js:163`; journey J27 checks it.
4. Opening any sheet clears a pending Undo → not changed: the message would cover the sheet's confirm button; recorded as a ruling in 2.2.
Coverage gaps: real screen-reader behavior; keyboard order was tested with real key events (J24) but not with VoiceOver. Rejected findings: none.
