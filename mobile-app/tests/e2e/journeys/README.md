# End-to-end user journeys

Black-box tests of the running app in real headless Chrome. Each journey is one self-cleaning test: its own server, its own copy of the catalogue (when it edits recipes) and its own Chrome profile. They find things the way a person does (role, label, text, keys) and never import app code. No retries, no fixed sleeps. Tests fix the device date to Wednesday 6 January 2027 with `?today=2027-01-06`, except J14.

Run: `cd mobile-app && node tests/run-journeys.mjs` (writes [results](../../results/e2e-journeys-results.md)), or `node --test tests/e2e/journeys/`. Needs Chrome (set `CHROME_PATH` for another path), Python 3 and Node 24 (`export ASDF_NODEJS_VERSION=24.18.0` here).

| # | Journey | Traced to |
| --- | --- | --- |
| J1 | First plan: one recipe on Tuesday, seen there with a confirmation | E01-REQ-01, 04, 05 |
| J2 | First-use task: three meals on three days from a fresh start | E01-REQ-05, OKR-1 (behavior only) |
| J3 | Come back later: full Chrome quit, reopen, same meals, read a recipe | E01-REQ-10, 11, OKR-2 (behavior only) |
| J4 | Private window starts empty and keeps nothing after it closes | E01-REQ-10 boundary |
| J5 | Busy day: several meals, same recipe twice, own identities | E01-REQ-06, 07, INV-4 |
| J6 | Week boundaries: 1 to 3 Jan 2027 are week 53 of 2026 | E01-REQ-03, INV-1 |
| J7 | Plan across weeks: each meal only in its own week | E01-REQ-03, 05, INV-1 |
| J8 | Read all 11 recipes: details equal the files; source is text, never requested | E01-REQ-11, 12 |
| J9 | Recipe edited later: new text shown, stored plan unchanged | E01-REQ-11, 13, INV-7 |
| J10 | Save fails: message, nothing saved, choice kept; second press saves once | E01-REQ-09, INV-5 |
| J11 | Recipe gone: clear message, week intact | E01-REQ-11 failure path |
| J12 | Keyboard only: Tab, Enter, Escape; focus returns to the opener | Accessibility floor |
| J13 | Phone 360 x 640: no sideways scroll, list keeps its scroll, confirm reachable | Layout, review gap |
| J14 | Default date: no override opens the real Brussels week | E01-REQ-01 |
| J15 | Phone: every control at least 48 px (was a bug, fixed) | Accessibility floor |
| J16 | Move a meal Tuesday to Friday; only that meal changes | E02-REQ-01, 02, 03, 08 |
| J17 | Move one of two same-recipe meals; the twin stays | E02-REQ-08, INV-4 |
| J18 | Week edges: Monday and Sunday, and week 53 of 2026 | E02-REQ-02, 03, 04, INV-1 |
| J19 | Remove at once with Undo; a lone meal leaves an empty day | E02-REQ-05, 06, 07, 09 |
| J20 | Remove one of three; Undo restores it in its place | E02-REQ-06, 07, 08 |
| J21 | Undo survives leaving the week and ends after a short time | E02-REQ-07 |
| J22 | Move, remove and undo survive a full browser quit | E02-REQ-10 |
| J23 | Failed saves for move, remove and undo; plan unchanged | E02-REQ-11, INV-5 |
| J24 | Keyboard only: move and remove; focus lands on Undo | Accessibility floor |
| J25 | Phone 360 x 640: change, move and remove fit and work | Layout |
| J26 | Whole week story: plan, change your mind, come back later | Epics 1 and 2 |
| J27 | Undo waits while focused; a meal removed in another tab is handled | E02-REQ-07, 11 |
| J28 | The browser accepts it as an installable app (manifest, icons, no installability errors) | App version |
| J29 | Offline: the app opens, shows the plan and the recipe with the server gone | App version |
| J30 | The static build in dist/ works on a plain static host | App version |

Out of scope: moving to another week (decided: not allowed), and what a double press on Save stores (open question).

## Bug history

J15 first failed because the seven day chips in the add-meal sheet were 42 px wide on a 360 px screen (the spec asks for 48 px). It was kept as an expected failure, then the layout was fixed (chips wrap onto a second row on narrow screens; the "+ Add meal" and "Back to this week" buttons grew to 48 px) and J15 passed. The marker was removed.
