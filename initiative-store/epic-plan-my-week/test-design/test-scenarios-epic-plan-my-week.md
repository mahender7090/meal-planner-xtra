# Test Scenarios — Epic "Plan my week"

Author: Sudhakar (Tester) · Date: 2026-12-30 · Status: draft for review (phase 1)
Scenarios group the existing 85 cases (`test-cases-epic-plan-my-week.md`) and add scenarios for gaps. Rows marked **NEW** have no existing test case yet; they are designed scenarios only, nothing here has been executed.
Types: F functional · N negative · B boundary · ST state · I integration · R resilience · A accessibility · S security/privacy · C compatibility · U usability.

| Scenario ID | Scenario name | Requirement IDs | Preconditions / trigger | Expected outcome | Priority | Test type | Existing TCs |
|---|---|---|---|---|---|---|---|
| TS-001 | Planner opens on current Brussels ISO week | REQ-01, INV-2 | Device date Tue 29 Dec 2026 | 2026-W53, Mon 28 Dec – Sun 3 Jan, 7 empty days, no error | P1 | F | TC-S1-001, S1-011 |
| TS-002 | Current week unaffected by device time zone | REQ-01, INV-2 | Device zone ≠ Brussels | Same week as Brussels date | P1 | B, C | TC-S1-002 |
| TS-003 | **NEW** App left open across Brussels midnight / Sunday→Monday | REQ-01, INV-2 | App open on Sun 23:59 Brussels, clock passes midnight, then reopened | Reopen shows the new week; no meal moves date | P2 | B, ST | none (GAP-03) |
| TS-004 | Step between weeks, incl. year edge | REQ-02 | Start 2026-W53 | Next → 4–10 Jan 2027; previous → 28 Dec–3 Jan; each week shows only its meals | P1 | F, B | TC-S1-003, S1-004, S1-005 |
| TS-005 | Browse the 11-recipe catalogue | REQ-03, INV-4 | Tap "Add meal" | Exactly 11 recipes, name + category (Dutch); Buche absent; screen text English | P1 | F, N | TC-S1-006, S1-007, S1-008 |
| TS-006 | Schedule one meal from the list | REQ-04, INV-1 | Tue 5 Jan, Risotto, tap + | Meal on Tue 5 Jan; stored record = id, `2027-01-05`, recipeId only | P0 | F | TC-S1-009, S1-010 |
| TS-007 | Empty days and several meals per day | REQ-05 | Risotto + Stew on Tue 5 Jan | Both shown; other six days empty, no error; same recipe on different days saves without dialog | P1 | F | TC-S1-011, S1-012, S1-013 |
| TS-008 | Week-edge dates accepted / rejected | REQ-06 | Week of 4 Jan | Mon 4, Sun 10 saved; Sun 3, Mon 11 not saved, reason shown | P1 | B, N | TC-S1-014..017, S2-014, E2E-005 |
| TS-009 | Recipe outside catalogue rejected | REQ-07 | Forced save with Buche id | Not saved; reason shown | P1 | N | TC-S1-018 |
| TS-010 | Save failure shows message, saves nothing | REQ-10, INV-3 | Failure switch on; add from list, from recipe screen, after "Add again", move, remove | Correct banner text per path; no meal shown as saved; earlier plan intact; nothing after restart | P0 | N, R | TC-S1-019, S1-020, S1-021, S1-024, S2-015, S3-013, S4-010, S4-014, E2E-004 |
| TS-011 | Saved plan survives force-quit | REQ-11 | Add, move, remove, repeat; force-quit; reopen; open the week | State identical to before quit | P0 | ST | TC-S1-022, S1-023, S3-016, S4-006, S4-015, E2E-001 |
| TS-012 | Recipe details from planned meal and from list | REQ-12, INV-1, INV-4 | Open Risotto both ways | Name, category, yield, 13 ingredients, 3 steps, Dutch; read from catalogue, not storage | P1 | F | TC-S2-001, S2-002, S2-003, E2E-002 |
| TS-013 | Recipe cannot be loaded | REQ-12 | Unknown recipeId in storage; fake catalogue | "This recipe could not be loaded." + "Try again"; no chips / "Add to plan"; retry works; no crash | P1 | N, R | TC-S2-004, S2-005 |
| TS-014 | Yield as written, no persons control | REQ-13 | Open "4 personen" and "25 stuks" recipes | Yield verbatim; no control; amounts not scaled | P2 | F | TC-S2-006, S2-007 |
| TS-015 | Source link is inert | INV-5 | Open recipe with `isBasedOn`; tap it; observe network | Plain text; no navigation; no call | P2 | S | TC-S2-008, E2E-007 |
| TS-016 | Add to plan from recipe screen | REQ-04, INV-1 | Open recipe; pick day; "Add to plan" | Day preselected / marked as specified; toast 2 s; stays on screen; record correct | P1 | F | TC-S2-009..013 |
| TS-017 | Repeat on same day asks first | REQ-08 | Risotto already on Tue; add again from list / recipe screen | "Already planned" dialog with exact text, Cancel / Add again; nothing saved while open; no dialog for other recipe or other day | P0 | F, ST | TC-S3-001..004, S3-008, S3-015 |
| TS-018 | Double tap on add | REQ-08, INV-3 | Delayed storage write; tap + / "Add to plan" twice | Duplicate present: one dialog. Not present: one save then dialog | P0 | R, ST | TC-S3-005, S3-006, S3-007 |
| TS-019 | Repeat dialog outcomes | REQ-09 | Dialog open | Add again → extra meal, own id, toast; Cancel / Back / outside tap → unchanged; third add asks again | P1 | F | TC-S3-009..012, S3-014, E2E-003 |
| TS-020 | Meal actions sheet and move | REQ-14 | Two meals on Tue; dots on Risotto | Sheet with 3 rows; 7 chips, Tue disabled; move changes only date; stew untouched; persists | P1 | F | TC-S4-001..006, S4-019 |
| TS-021 | Move onto same recipe | REQ-14, REQ-08 | Thu holds Risotto; move Tue Risotto to Thu | Dialog before move; Cancel keeps Tue; confirm moves | P1 | F, ST | TC-S4-007, S4-008, S4-009 |
| TS-022 | Remove with confirmation | REQ-15 | Dots → "Remove from plan" | Dialog; Remove deletes only that meal (also one of two identical); Cancel unchanged; persists | P1 | F | TC-S4-011..013, S4-015, S4-016 |
| TS-023 | Move and remove in one session | REQ-14, REQ-15 | Move one, remove other; restart | Recipes and other meals unchanged | P1 | I | TC-S4-017 |
| TS-024 | Next week reachable and plannable | REQ-18, REQ-04 | Plan in week of 4 Jan; step to 11 Jan; add | Saved and shown in week of 11 Jan | P2 | F | TC-S4-018 |
| TS-025 | First-use planning (OKR-1) | REQ-16 | First-time tester, no help | 3 meals / 3 days within 3 min (8 of 10) | P2 | U | TC-S1-025, S3-017 |
| TS-026 | Retrieval after reopening (OKR-2) | REQ-17 | After restart, ask what is on Tuesday | Correct answer within 30 s (9 of 10) | P2 | U | TC-S1-026 |
| TS-027 | Catalogue files never modified | INV-1, REQ-15 | Plan, move, remove | Recipe files byte-identical | P3 | S | TC-S2-016 |
| TS-028 | Planner stands alone | Epic Boundaries | Use end to end | No login, shopping list, checkout, images, time of day | P3 | F | TC-E2E-006 |
| TS-029 | **NEW** Accessibility floor | UX-A11Y | VoiceOver on; large text; each screen | Role+state labels ("Next week, button", "Tuesday 5 January, today"); toast and banner announced; targets ≥ 44 px; error not colour-only; focus order top bar → stepper → Mon..Sun; dynamic type does not clip | P2 | A | none (GAP-01) |
| TS-030 | **NEW** Dismiss S4 sheet and dialogs without acting | REQ-14, REQ-15 | Actions sheet, Remove dialog, move-confirm dialog open | Tap outside / Back closes with plan unchanged (Back: Android only) | P2 | ST | none (GAP-02) |
| TS-031 | **NEW** Double tap on "Move here" / "Remove" | REQ-14, REQ-15, INV-3 | Delayed storage write | Meal moved / removed once; no duplicate, no error; ASSUMPTION: same serial-write rule (AD-6) applies | P2 | R | none (GAP-04) |
| TS-032 | **NEW** Stored data unreadable or empty at start | REQ-11 (OQ-06) | Empty, missing, or malformed stored value | Behaviour not specified; designed once OQ-06 is answered. Minimum: no crash | P2 | R | none (GAP-05) |
| TS-033 | **NEW** Planned meal whose recipe is missing from catalogue, on week view | REQ-01, REQ-12 (OQ-07) | Stored meal with unknown recipeId | Week view still renders; other meals shown; no crash | P2 | R, N | partial: TC-S2-004 covers only the recipe screen (GAP-06) |
| TS-034 | **NEW** "Move here" disabled until a day is chosen | REQ-14 | Open day choice, choose none | Nothing moves; button inactive | P3 | ST | none; a unit test exists per S4 result (GAP-07) |
| TS-035 | **NEW** Week-edge rejection for move, and move after week step | REQ-14, REQ-06 | Week of 11 Jan shown | Day choice lists 11–17 Jan only; move stays in shown week | P3 | B | TC-S4-019 covers 4–10 Jan only |
| TS-036 | **NEW** Platform compatibility smoke | All | Android emulator or physical device (only if OQ-08 says in scope) | Core journeys TS-006, TS-011, TS-017 pass | P3 | C | none (GAP-08) |
| TS-037 | **NEW** Date dependency of the suite | REQ-01, REQ-02 | Device date on/after Mon 4 Jan 2027 | Suite runs with pinned device date or parameterised step count | P1 | ST | none (see OQ-11) |

## Summary

- Scenarios: 37. 27 group existing cases (TS-001, 002, 004–028). 10 are NEW with no or only partial case coverage (TS-003, TS-029..TS-037).
- All 85 existing cases map to at least one scenario (checked per ID: S1 26, S2 16, S3 17, S4 19, E2E 7). See `test-coverage-matrix-epic-plan-my-week.md`.
- Existing cases that sit under a different scenario than their ID suggests: TC-S4-002 (View recipe) under TS-020; TC-E2E-003 under TS-019.
