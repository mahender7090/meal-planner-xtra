# End-to-end journey results: Plan my week

Run: 2026-12-29T08:40:58.606Z · Node v24.18.0 · Chrome headless · 56 s
Command: `node tests/run-journeys.mjs` (journeys in `tests/e2e/journeys/`, one fresh server, catalogue copy and Chrome profile each, no retries)

**Result: 30 passed, 0 failed, 0 expected failure (known app bug), 30 journeys.**

| Result | Journey | Time |
| --- | --- | --- |
| PASS | J16 Move a meal: Tuesday to Friday; only that meal changes (E02-REQ-01, 02, 03, 08; INV-4, INV-6) | 1.0 s |
| PASS | J17 Two meals of the same recipe on one day: moving one leaves the other (E02-REQ-08, INV-4) | 1.0 s |
| PASS | J18 Week edges: Monday to Sunday and back; a meal in week 53 of 2026 stays in that week (E02-REQ-02, 03, 04, INV-1) | 1.0 s |
| PASS | J19 Remove at once with Undo: no question first; a lone meal leaves an empty day; Undo brings it back (E02-REQ-05, 06, 07, 09) | 1.0 s |
| PASS | J20 Remove one of three: only that one goes, and Undo puts it back in its place (E02-REQ-06, 07, 08) | 1.0 s |
| PASS | J21 Undo lasts a short time and survives leaving the week; afterwards the meal stays removed (E02-REQ-07) | 9.1 s |
| PASS | J22 Changes survive a full browser quit: move, remove and undo are all kept (E02-REQ-10) | 1.8 s |
| PASS | J23 Failed saves: move, remove and undo each say so and leave the plan as it was (E02-REQ-11, INV-5) | 1.1 s |
| PASS | J24 Keyboard only: move and remove with Tab, Enter and Escape; focus returns to a sensible place | 2.5 s |
| PASS | J25 Phone size (360 x 640): change, move and remove fit the screen and work (layout) | 1.0 s |
| PASS | J26 Whole week story: plan, change your mind, come back later (epics 1 and 2 together) | 1.7 s |
| PASS | J27 Undo waits while it is pointed at or focused, and a meal removed in another tab is handled calmly (E02-REQ-07, E02-REQ-11) | 10.2 s |
| PASS | J1 First plan: add one recipe on Tuesday and see it there (E01-REQ-01, E01-REQ-04, E01-REQ-05) | 1.0 s |
| PASS | J2 First-use task: three meals on three different days from a fresh start (E01-REQ-05; OKR-1 behavior) | 1.0 s |
| PASS | J3 Come back later: plan, quit the browser fully, reopen, find the meals and read a recipe (E01-REQ-10, E01-REQ-11; OKR-2 behavior) | 1.7 s |
| PASS | J4 Private window: starts empty and keeps nothing after it closes, as the brief states (E01-REQ-10 boundary) | 1.7 s |
| PASS | J5 Busy day: several meals on one day, including the same recipe twice (E01-REQ-06, E01-REQ-07, INV-4) | 1.0 s |
| PASS | J6 Week boundaries: 1 to 3 January 2027 belong to week 53 of 2026 (E01-REQ-03, INV-1) | 1.0 s |
| PASS | J7 Plan across weeks: each meal shows only in its own week (E01-REQ-03, E01-REQ-05, INV-1) | 1.0 s |
| PASS | J8 Read the recipe: every planned recipe opens with its catalogue details; the source is text only (E01-REQ-11, E01-REQ-12) | 1.9 s |
| PASS | J9 Recipe edited later: the opened meal shows the new text; the stored plan does not change (E01-REQ-11, E01-REQ-13, INV-7) | 1.3 s |
| PASS | J10 Save fails: clear message, nothing shown as saved, choice kept; pressing again works once storage recovers (E01-REQ-09, INV-5) | 1.1 s |
| PASS | J11 Recipe gone: a planned meal whose recipe left the catalogue explains itself and the week stays intact (E01-REQ-11 failure path) | 1.3 s |
| PASS | J12 Keyboard only: plan a meal with Tab, Enter and Escape; focus always returns to where it came from (accessibility floor) | 3.0 s |
| PASS | J13 Phone size (360 x 640): pick a recipe far down the list; no sideways scroll; the confirm button stays reachable (layout, scroll position) | 1.1 s |
| PASS | J15 Phone size (360 x 640): every control is at least 48 px high and wide (accessibility floor) | 0.9 s |
| PASS | J14 Default date: without any override the planner opens on the real current week in Europe/Brussels (E01-REQ-01) | 0.9 s |
| PASS | J28 The browser accepts it as an installable app: manifest, icons, no installability errors | 1.3 s |
| PASS | J29 Offline: with no connection the app still opens, shows the plan and the recipe | 1.5 s |
| PASS | J30 Static build: dist/ works on a plain static host (no app server) and plans and reads a recipe | 1.0 s |
