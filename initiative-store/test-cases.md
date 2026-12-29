# Test cases | Meal Planner (code built so far)

Author: Radha Krishna Maddukuru (quality, security, performance, run readiness)
Date: 2026-12-29. Companion to `test-strategy.md`.
Basis: I read the source in `backend/src/`, `bff/src/` and `mobile-app/src/`, and the names of all existing tests. **I have not run any test suite myself**; "Automated" below means a test with that behaviour exists by name, taken from the developers' reports. Anything marked Gap has no test I could find.

Legend. Type: **A** automated, **M** manual on a device or simulator, **F** fault injection. Status: **Exists** (already automated), **Gap** (no test found, proposed), **Manual** (cannot be automated cheaply). Priority P1 (must pass for the demo), P2, P3.

Fixtures: demo week 2027-W01 (Mon 4 to Sun 10 Jan 2027). Risotto = *Pompoenrisotto met pecorino* (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`). Camembert = *Camembertkroketjes*. Rudolfjes = `...-75380`.

## A. What the existing tests already cover

About 68 automated tests: backend 27 (plus the move and remove tests), BFF 14, mobile app 27. Coverage is strong on the business rules. Summary by requirement:

| Requirement | Covered by (test, in short) | Layer |
|---|---|---|
| E01-REQ-01 week from today, Brussels | opens on ISO week of today; Brussels not UTC; follows summer time | app |
| E01-REQ-01, 03 meals under days, empty days | week 2027-W01 runs Mon 4 to Sun 10 and is empty | backend, app |
| E01-REQ-02 step weeks | steps next and previous; across year end without skipping a day | app |
| E01-REQ-04 browse | lists the 11 recipes, never the Buche | backend, app |
| E01-REQ-05 to 07 | save and show; several meals per day; same recipe on two dates gives two ids | backend, app |
| E01-REQ-08 duplicate | same recipe and date keeps one meal; two simultaneous saves store one; double press sends one save | backend, app |
| E01-REQ-09 outside week | 3 Jan and 11 Jan refused; first and last day accepted; 2027-W53 is 400 | backend |
| E01-REQ-10 unknown recipe | refused, nothing saved | backend |
| E01-REQ-11 failed save | storage failure leaves the plan; unreachable, slow or garbled backend gives SAVE_FAILED; Try again works | backend, BFF, app |
| E01-REQ-12 restart | backend restart keeps meals | backend |
| E01-REQ-13 to 15 recipe details | from the file by `@id`; yield as written; source is plain text; edited file shows next time; not found keeps the meal | backend, app |
| E02-REQ-01 to 08 | move in week, next week, week before (into 2026-W53); identity kept; busy day; same-recipe refusal; remove; others untouched; failure; restart | backend, BFF, app |

## B. New automated test cases (gaps)

| ID | Req / rule | Case | Expected | Layer | Pri | Status |
|---|---|---|---|---|---|---|
| TC-001 | INV-1 | Plan on Sun 27 Dec 2026 in week 2026-W52, and Mon 28 Dec in 2026-W53 | Sun 27 Dec is a valid day of 2026-W52; Mon 28 Dec is outside W52 and valid in W53 | backend | P1 | Gap |
| TC-002 | INV-1 | Leap day: plan on 2028-02-29 in 2028-W09, and 2027-02-29 | 29 Feb 2028 saved on the right day; 2027-02-29 is 400 | backend | P2 | Gap |
| TC-003 | INV-1 | Week string edge: `2026-W53` accepted, `2027-W53`, `2026-W54`, `0000-W01`, `9999-W01` | W53 of 2026 valid; others 400; no crash | backend | P2 | Gap |
| TC-004 | INV-2 | Recipe `@id` with SQL characters (`' OR 1=1 --`, `"; DROP TABLE planned_meal;--`) | RECIPE_NOT_IN_CATALOGUE; table intact | backend | P1 | Gap |
| TC-005 | INV-2 | Recipe `@id` of the pending Buche | Refused as not in catalogue | backend | P1 | Gap |
| TC-006 | Validation | `recipeId` or `date` of 10 000 characters, null bytes, control characters | 400 or not-in-catalogue; no 500, no crash | backend | P2 | Gap |
| TC-007 | Validation | POST with wrong content type, empty body, or JSON arrays instead of an object | 4xx, nothing saved | backend | P2 | Gap |
| TC-008 | AD-12 | Move onto a date that holds the same recipe, while a simultaneous save adds it | Exactly one entry for that recipe and date remains | backend | P2 | Gap |
| TC-009 | E02 | Move a meal to a malformed or impossible date (`2027-02-30`, empty, `0001-01-01`) | 400 (or accepted per rule) and the meal stays | backend | P2 | Exists for malformed; Gap for edge years |
| TC-010 | E02 | Move a meal whose recipe was removed from the catalogue | Meal moves, `recipeFound=false` stays | backend | P2 | Gap |
| TC-011 | E01-REQ-15 | Catalogue folder missing or empty at startup | Empty recipe list, no crash; plan still readable with `recipeFound=false` | backend | P2 | Gap |
| TC-012 | E01-REQ-13 | Recipe with no steps, no ingredients, steps out of order, unusual `position` | Shown in position order; empty lists handled | backend, app | P2 | Partly exists |
| TC-013 | Data | Database file from a newer version (`user_version` 2) | Backend refuses to start with a clear message | backend | P3 | Gap |
| TC-014 | Data | Database file locked or read-only | Save returns SAVE_FAILED and the plan stays | backend | P2 | Partly exists (simulated failure) |
| TC-015 | BFF | GraphQL: missing required field, wrong enum, `recipeId: null` | GraphQL validation error, no call to the backend | BFF | P2 | Gap |
| TC-016 | BFF | Very deep or very large GraphQL query, and introspection | Documented behaviour (limit or accepted risk for a local app) | BFF | P3 | Gap |
| TC-017 | BFF | Backend returns 500 with an HTML body, or a 200 with an empty body | SAVE_FAILED for mutations, GraphQL error for queries | BFF | P2 | Exists (garbled) |
| TC-018 | App | Recipe name from the longest catalogue file at the largest text size | Name wraps, not cut off | app | P2 | Gap |
| TC-019 | App | Recipe, ingredient or step text containing `<script>`, markup, emoji and RTL characters | Shown as plain text | app | P2 | Gap |
| TC-020 | App | Double tap on Add where the first save succeeds and the sheet closes | No warning shown after a success (see RV-UX-4) | app | P1 | Gap |
| TC-021 | App | Week change while a save is pending | The meal appears in the week it was saved for, not the one on screen | app | P2 | Gap |
| TC-022 | App | Device clock rolls over midnight (Sun to Mon) while the app is open | Defined behaviour (see RV-PO-2) | app | P3 | Gap |
| TC-023 | App | Tap a day with 5 or more meals, and a week with 30 meals | List scrolls, no layout break | app | P3 | Gap |

## C. Manual and device cases (end to end)

None of these are automated today. The developers' own "not verified" list matches this section.

| ID | Req | Steps | Expected | Pri |
|---|---|---|---|---|
| TC-101 | E01-REQ-12 | Plan Risotto and Camembert on Tue 5 Jan and Risotto on Thu 7 Jan. Force-quit the **app**, reopen. Step to 4 Jan week. | Same three meals on the same days | P1 |
| TC-102 | E01-REQ-12 | As TC-101, but stop and restart the backend, BFF and app (all three tiers) | Same three meals | P1 |
| TC-103 | E01-REQ-11 | Plan a meal, then stop the BFF and plan another | Message "Couldn't save. Your plan has not changed." Meal not shown. Restart the BFF and Try again saves it. | P1 |
| TC-104 | E01-REQ-11 | Stop the backend only, plan a meal | Same as TC-103 | P1 |
| TC-105 | E01-REQ-01 | Set the device date to Sun 3 Jan 2027, 23:30 Brussels, open the app. Then set 00:30 on Mon 4 Jan. | First shows 2026-W53 (28 Dec to 3 Jan), then 2027-W01 | P1 |
| TC-106 | E01-REQ-01 | Set the device time zone to a different one (for example New York) at 23:30 Brussels time | Week follows Brussels, not the device zone | P1 |
| TC-107 | E01-REQ-14 | Open a recipe with a source link, tap the source text, watch the network | Nothing opens, no request leaves the device | P1 |
| TC-108 | E01-REQ-13 | Open all 11 recipes and compare name, category, yield, ingredients, steps against each file | Identical to the file, in Dutch, accents intact | P1 |
| TC-109 | E01-REQ-15 | Temporarily remove a catalogue file whose recipe is planned, reopen the meal, then restore the file | Message "We can't find this recipe any more. It is still on your plan." Remove still offered. | P1 |
| TC-110 | E02 | Move Camembert Tue 5 to Mon 11 Jan, then to Sun 3 Jan, then remove it. Restart all tiers. | Each step shows on the right day and week; final state survives restart | P1 |
| TC-111 | E02-REQ-04 | Move Risotto from Thu 7 to Tue 5 (already holds it) | Meal stays on Thu 7; message names the recipe and day | P1 |
| TC-112 | UX | First-time user schedules three meals on different days, timed, no help | Under 3 minutes (KR1) | P2 |
| TC-113 | UX | After a restart, user says what is on a named day, timed | Under 30 seconds (KR2) | P2 |
| TC-114 | Accessibility | VoiceOver or TalkBack on the week, a sheet and recipe details | Day tiles read "Tuesday 5 January, 2 planned"; messages announced | P2 |
| TC-115 | Accessibility | Largest system text size, then reduce-motion on | No cut-off names, no slide animation | P2 |
| TC-116 | Platform | Build and run on Android emulator (uses `10.0.2.2`) | Same behaviour as iOS; cleartext HTTP to the BFF works or is configured | P1 |
| TC-117 | Platform | Run on a physical phone on the same network | App reaches the BFF address; document how | P3 |
| TC-118 | Run | Fresh checkout on a clean machine, follow the written start steps | App, BFF and backend start in under 10 minutes with one command per tier | P1 |

## D. Security cases

| ID | Area | Case | Expected | Layer | Pri | Status |
|---|---|---|---|---|---|---|
| SEC-01 | Injection | SQL injection through recipe id, date and week (see TC-004) | Parameters are bound in `PlannedMealStore.cs`; no effect | backend | P1 | Gap (code looks safe) |
| SEC-02 | Exposure | Backend and BFF listen on localhost only (spine AD-8). The backend is configured `http://localhost:5000`; check the BFF and run `netstat` to confirm no listener on all interfaces | Not reachable from another machine | run | P1 | Manual |
| SEC-03 | Exposure | Android and iOS reach the host over cleartext HTTP. Confirm this is limited to development builds | No production cleartext allowance | mobile | P2 | Manual |
| SEC-04 | No auth | Any local process can call the backend and BFF (no login by design). Accepted risk for the exercise, record it | Documented in run-readiness notes | all | P2 | Manual |
| SEC-05 | CORS | Browser from another origin calls the BFF | Refused or documented | BFF | P3 | Gap |
| SEC-06 | Outbound | No request leaves the machine other than app to BFF to backend. The `isBasedOn` URL is never fetched | Verified with a network capture | all | P1 | Manual |
| SEC-07 | Secrets | Search repo for tokens, keys and passwords; confirm `.gitignore` covers `*.db`, `.env`, build output | No secrets, no database file committed | repo | P1 | Gap |
| SEC-08 | Dependencies | `npm audit` in `bff/` and `mobile-app/`; `dotnet list package --vulnerable` in `backend/` | No high or critical findings, or accepted with a reason | repo | P1 | Gap |
| SEC-09 | Errors | Error responses and logs do not expose stack traces, file paths or SQL | Only outcomes and request ids | backend, BFF | P2 | Gap |
| SEC-10 | Logging | Logs hold no personal data and no recipe text; they carry request ids (spine telemetry) | As stated | backend, BFF | P3 | Gap |
| SEC-11 | Data file | The SQLite file location and permissions | Not world-writable; path configurable | run | P3 | Manual |
| SEC-12 | Tooling | Run `security-review` on the branch | No unresolved high findings | repo | P1 | Gap |

## E. Performance cases

Targets are my proposals (see `test-strategy.md` section 14), not agreed requirements. Measure on the work laptop, 5 runs each, report the median and worst case.

| ID | Case | Proposed target | Note |
|---|---|---|---|
| PERF-01 | Backend `GET /weeks/2027-W01` with an empty plan | under 50 ms | The catalogue is re-read from disk on every request (spine AD-5). This is the first place to look. |
| PERF-02 | Same week with 200 planned meals across the year, then week 2027-W01 | under 100 ms | Index on (customer, date) exists. |
| PERF-03 | `GET /recipes` and `GET /recipes/{id}` | under 50 ms | 11 files read per call, and `GetWeek`, `PlanMeal` and `MoveMeal` each parse the catalogue too. |
| PERF-04 | Catalogue with 500 recipe files (test copy) | week and save stay under 300 ms | Shows how the re-read cost scales. Not a requirement. |
| PERF-05 | 50 saves in a row, and 8 simultaneous saves (exists as a test) | no failures, no lost or duplicate meals | `synchronous = FULL` makes each save wait for disk. |
| PERF-06 | Through the BFF, save to visible on the week (app) | under 300 ms on localhost | Includes the BFF timeout path (AD-16). |
| PERF-07 | App cold start to week visible, on the simulator and a real phone | under 2 s | Measure after install and after force-quit. |
| PERF-08 | 100 week switches in the app | no growth in memory | Profile with the platform tools (optional). |

## F. Findings from reading the code

These are observations, not confirmed defects. Please verify before logging them.

1. **The catalogue is parsed from disk on every call** (`FileCatalogue.All()`), and `GetWeek`, `PlanMeal` and `MoveMeal` each call it. This is deliberate (recipes must be read at display time), but it is the main performance cost. PERF-01 and PERF-04 will show how much.
2. **Move does not check the new date against the catalogue or any week.** That matches the PO decision (any day, any week), but there is no upper or lower date limit beyond a valid calendar date (year 0001 to 9999). Consider whether a sensible range is wanted.
3. **Move of a meal whose recipe is gone** is allowed. Probably right (the meal stays on the plan), but there is no test (TC-010).
4. **Cleartext HTTP and `10.0.2.2`** for Android (`mobile-app/src/config.ts`). Android blocks cleartext by default on recent versions unless configured. TC-116 will show whether the Android build works.
5. **No authentication on the BFF or backend**, by design. Anyone on the machine can read and change the plan. Acceptable here; record it as an accepted risk.
6. **Story result file says "NOT VERIFIED" for Android, full app restart and code review.** TC-101, TC-116 and SEC-12 cover those.

## G. Suggested order

1. Run the three suites myself and record the counts (a fresh baseline).
2. Add P1 gap tests: TC-001, TC-004, TC-005, TC-020.
3. Run the manual P1 cases on the iOS simulator: TC-101 to TC-111.
4. Run SEC-07, SEC-08 and SEC-12.
5. Measure PERF-01 to PERF-03 and PERF-06.
6. Try the Android build (TC-116).
