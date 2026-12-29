---
title: "Customers plan meals in a week and see them after a restart"
ticket: 1
status: done
interactive: true
review: "medium"
baseline_revision: "f82bf25a2942e507be2f670024a04282f25b22c6"
---

# Result: story 1, plan meals in a week and see them after a restart

Built as a plain web app in `mobile-app/` (HTML, CSS, JavaScript modules; no installs). Story 2 (recipe details, E01-REQ-11 to E01-REQ-13) is also in the code because it shares the same screens; it is not marked built here.

## Verification & AC Proof

Unit tests: `cd mobile-app && node --test "tests/unit/*.test.js"` → 49 pass, 0 fail ([results](../../../../../mobile-app/tests/results/unit-test-results.md)). Live check: `node tests/e2e/run.mjs` in headless Chrome → 28 pass, 0 fail ([output](../../../../../mobile-app/tests/results/e2e-output.txt)). Node needs `export ASDF_NODEJS_VERSION=24.18.0` on this machine.

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E01-REQ-01 Open the current week | `src/main.js` (today), `src/week.js:57`, `src/view.js:11` | unit `week.test.js`, `view.test.js`; e2e "opens on the week of the device date" | Week 4 to 10 Jan 2027, today tagged; Brussels date read correctly across midnight UTC |
| E01-REQ-02 Empty days | `src/view.js:11` | unit `view.test.js` empty week; e2e | Seven "No meal yet", "Nothing planned yet." |
| E01-REQ-03 Step between weeks | `src/week.js:43`, `src/main.js` prev/next | unit ISO-week cases (2026-W53, 2020-W53, 2025-W01); e2e previous/next | 1 to 3 Jan 2027 sit in Week 53, 2026; next week empty |
| E01-REQ-04 Browse recipes | `src/catalogue.js:4`, `src/view.js:60`, `serve.py` | unit `catalogue.test.js`; e2e add sheet | 11 recipes listed, the pending buche absent |
| E01-REQ-05 Schedule a recipe | `src/planner.js:48` | unit `planner.test.js`; e2e adds on Mon, Tue and Sun | Meal on its day; first and last day accepted; toast "Added to Tuesday 5 Jan." |
| E01-REQ-06 Several meals a day | `src/planner.js:48`, `src/view.js:11` | unit; e2e | Tuesday shows three meals in the order added |
| E01-REQ-07 Same recipe twice a day | `src/planner.js:48` | unit; e2e | Two entries with different ids |
| E01-REQ-08 Invalid choice | `src/planner.js:48` | unit: 3 Jan and 11 Jan, 30 Feb, unknown recipe id, empty, null | Refused with message, nothing saved. The UI cannot send these; checked at the planner seam only |
| E01-REQ-09 Save failure | `src/planner.js:48`, `src/store.js:18`, `src/main.js:93` | unit with failing store, blocked storage; e2e with `Storage.setItem` throwing | Message shown, no row added, choice kept; second press saves once storage works |
| E01-REQ-10 Return later | `src/store.js`, `src/planner.js:26` | unit (new planner over same store, two tabs); e2e full Chrome quit and reopen, same profile and address | All five meals on their saved days |
| INV-1 Week boundaries | `src/week.js:52`, `src/planner.js:48` | unit | Pass |
| INV-2 Catalogue only | `src/planner.js:26` | unit | Pass |
| INV-3 Empty days | `src/view.js:11` | unit, e2e | Pass |
| INV-4 Own identity | `src/planner.js:5` (id per meal) | unit | Pass |
| INV-5 Honest saving | `src/planner.js:48` (list changes only after save) | unit, mutation check | Pass; a mutant that updates the list before saving fails a test |
| OKR-1, OKR-2 | not instrumented (measured by observing people, per the epic) | — | NOT VERIFIED (out of scope here) |
| E01-REQ-11 to 13 (story 2, built but not claimed) | `src/view.js:85`, `src/catalogue.js` | unit; e2e details, no outbound request, storage holds no recipe text | Pass |

Test sanity: four deliberate breaks (no week check, list updated before saving, no persistence in memory, ISO week off by one) each made 1 to 8 tests fail; code restored, all pass.

## Rulings

- Ruling: stack is plain web in `mobile-app/`, Python static server, browser local storage, Node built-in test runner. Why: no installs on a locked-down laptop, stack was undecided. Cost if wrong: the architect may pick another stack; `src/week.js` and `src/planner.js` are framework-free and move as they are.
- Ruling: `?today=YYYY-MM-DD` overrides the device clock. Why: lets a reviewer open the demo week without changing the system date; the default is the real Brussels date. Cost if wrong: remove one line in `src/main.js`.
- Ruling: the confirm button is disabled while saving, so a double press does nothing. The stored-plan answer to a double Save stays an open question in the story notes.
- Ruling: recipe catalogue is served from its original folder by `serve.py`, not copied.

## Review

Level: medium, one fresh reviewer, no reviewer target (default host subagent on the session model). Verdict: no defects in the scheduling, persistence or catalogue logic. Five findings, all confirmed and fixed:

1. Keyboard focus lost after most actions → focus now moves into the sheet, stays on the chosen row, and returns to the opener (live-checked).
2. Sheet scroll jumped to the top on each choice; toast timer re-rendered an open sheet → scroll is kept; the toast clears without re-rendering when a sheet is open.
3. Blocked browser storage showed "couldn't load the recipes" → storage is resolved safely; saving fails with the normal save-failed message (unit test).
4. Second tab could overwrite meals → `schedule` re-reads storage before appending (unit test).
5. Background not inert behind sheets; toast was not a persistent live region → background is `inert`; toast text goes into one persistent live region.

Coverage gaps (reviewer): real screen-reader behavior; phone-size scrolling at about 360x640 was not run live (the e2e window is 420x1000). Rejected findings: none.
