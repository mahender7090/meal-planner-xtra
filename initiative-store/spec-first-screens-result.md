---
title: "Result: first three screens"
spec: spec-first-screens.md
status: built
created: "2026-12-29"
---

# Result: first three screens

The week view, "Add a meal" and the recipe details work in the browser, with the real backend. Run `npm install` one time, because there are new packages. Then run `npm start` and open <http://localhost:3003>.

## Verification

All tests ran with `npm test` (168 passed) and `npm run typecheck` (no errors) on Node 26.5.0. "Live" means a check in the built-in browser of the Claude app, with the real backend. The tests of the screens are in `mobile-app/test/app.test.tsx`.

| ID | Test or check | Result |
|---|---|---|
| REQ-01 | Today just after midnight in Brussels. Live | Pass |
| REQ-02 | Meals at each meal time, in the order of the courses. Live | Pass |
| REQ-03 | Both arrows, New Year, two fast presses, and a week that does not open. Live | Pass |
| REQ-04 | Plan not available, all names missing, one name missing | Pass |
| REQ-05 | Course filter, and the day and meal time from which the user came. Live | Pass |
| REQ-06 | The new meal and the confirmation. Live, also after a reload of the page | Pass |
| REQ-07 | The same recipe in the same meal time. Live | Pass |
| REQ-08 | Not saved, not certain, saved without an answer, and the same meal id in a second attempt. Live for "not certain" | Pass |
| REQ-09 | All parts of the recipe. Live | Pass |
| REQ-10 | Recipe not available (also live) and no longer in the catalogue | Pass |
| REQ-11 | Live at 360, 375, 820 and 1280 pixels wide. Tests for the keyboard focus and Escape | Pass |
| REQ-12 | `npm start`, and a test that the BFF gives the user app | Pass |
| INV-1 | The week does not show the meal while the save is busy | Pass |
| INV-2 to INV-4 | Code review. A test shows that the source is not a link | Pass |

**NOT VERIFIED:** Node 22.13, a real phone, other browsers, and a screen reader.

## Different from the prototype

- After the user picks a recipe on a desktop, the list folds into one line, as on a phone. Otherwise the day and the meal time cover the list on a small screen.
- "Add a meal" also has a "Close" button on a phone.
- An empty day has a small icon instead of the large drawing.
- The parts that do nothing are left out: the tab bar, "History", "Plan options" and the back arrow.
- As in the prototype, a day without meals shows "Nothing planned yet" and one button, and not the three meal times.

## Known limit

When a week has only recipes that left the catalogue, the app says that the names cannot be loaded right now. The BFF does not yet tell the difference between a catalogue that is down and a recipe that is gone.

## Review

- **Level:** medium, with one independent reviewer, who found seven problems. Six are solved. The seventh is solved for the main case, and the rest of it is the known limit above.
- **Main problems:** a late answer could replace the open week, a confirmed meal could disappear from the screen, and the keyboard focus could get lost. Each has a new test, except for the selected day on a narrow phone, which was checked live.
- **After the corrections:** all tests and a new live check, but no second review.
- **Not done:** the extra Copilot review. The monthly quota was used up earlier on 2026-12-29.
