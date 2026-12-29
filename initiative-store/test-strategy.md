# Test Strategy | Meal Planner (Plan my week)

Author: Radha Krishna Maddukuru (Tester, team MK)
Status: Draft v0.1. Stack, UI and storage are not decided yet, so tool choices are left open.
Sources: `initiative-store/exercise/` files 01 to 05 and the recipe catalogue.

## 1. Purpose and scope

Show that the first slice (R1, R2, R3, R5 for one recipe on one date) works, persists, and respects the business rules. Prepare the next slice (R4, move/remove) so tests are ready when it is built.

**In scope:** weekly view, week navigation, recipe browsing, scheduling, persistence across reload and restart, recipe detail display, business rules BR1 to BR6, error messages.
**Out of scope** (as in the brief): recipe authoring, generated plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services, production deployment.
**Not tested here:** KR1 to KR3 as product targets. They need real participants. We test the behaviour that makes them possible (section 8).

## 2. Quality risks (what we test hardest)

| # | Risk | Why it matters | Rule / requirement |
|---|---|---|---|
| 1 | Wrong week around New Year (1 to 3 Jan 2027 belong to 2026-W53) | Meal shows in the wrong week or disappears | BR1, R1 |
| 2 | Plan lost on reload or restart (or kept only in memory) | Breaks R3, KR2 | R3, BR5 |
| 3 | A failed save shown as saved | Customer trusts a plan that does not exist | BR5 |
| 4 | Recipe details copied into the plan instead of read from the catalogue | Stale data, violates the information model | R5 |
| 5 | Invalid date or recipe saved | Corrupt plan | BR1, BR2 |
| 6 | Double save creates duplicates, or blocks a legitimate repeat | Rules still undecided | BR4, analyst Q2/Q3 |
| 7 | "Today" or week hard-coded, or taken from the wrong time zone | Demo week 4 Jan 2027 is not the current week | Working assumptions |
| 8 | Dutch content mangled (accents, encoding) or translated | Content must match the catalogue exactly | Language |
| 9 | Moving or removing one meal affects others or the recipe | Data damage | BR6, R4 |

## 3. Test levels

| Level | What | Notes |
|---|---|---|
| Unit | Week calculation (ISO year-week, Monday to Sunday), date-in-week validation, catalogue loading and lookup by `@id`, plan storage logic | Placed next to the code. Fast and numerous. Time is injectable, never read from the real clock inside the logic. |
| Integration | Plan storage and retrieval against the real storage mechanism, catalogue loader against the real JSON-LD files | Includes simulated storage failure for BR5. |
| End-to-end (black-box) | The customer journey in a real browser or app: open week, choose recipe, choose date, save, reload, restart, open the meal | Few, stable, covers the demo path. Written with Amelia once code exists. |
| Exploratory | Time-boxed sessions with charters (section 7) | Run by the tester after each slice. |
| Static review | Review of stories and acceptance criteria for testability before build | Starts once the PO has shared. |

Pyramid target: many unit tests, a moderate number of integration tests, and roughly 5 to 10 end-to-end tests.

## 4. Test data

- **Catalogue:** only `initiative-store/exercise/data/recipes/*.recipe.jsonld` (11 recipes). Never load `pending/` (the title-only Buche record). A test must confirm it is **not** offered.
- **Reference recipes:**
  - *Pompoenrisotto met pecorino* (`urn:xtra:mealplanner:fixture:libelle-lekker-1991`), the brief's own example.
  - *Rudolfjes* (`...-75380`), yield "25 stuks", which is a non-"personen" yield format.
  - One recipe with the longest ingredient list and one with the most steps, to check long content display.
- **Yield formats** in the catalogue vary ("4 personen", "10 personen", "6 personen", "25 stuks", "6 stuks"). Display must not assume "personen".
- **Fixed dates for the demo week (week 2027-W01, Mon 4 Jan to Sun 10 Jan 2027):**

| Date | Purpose |
|---|---|
| Sun 3 Jan 2027 | Last day of 2026-W53, just outside the demo week (BR1 boundary) |
| Mon 4 Jan 2027 | First day of the week (boundary) |
| Tue 5 Jan 2027 | Brief's example day |
| Thu 7 Jan 2027 | Same recipe on a second day (BR4) |
| Sun 10 Jan 2027 | Last day of the week (boundary) |
| Mon 11 Jan 2027 | Just outside the week (BR1 negative) |
| Thu 31 Dec 2026, Fri 1 Jan to Sun 3 Jan 2027 | Belong to 2026-W53, not 2027-W01 |

- **Simulated customer:** one fixed customer. Tests reset storage before each run so they do not depend on each other.
- **Clock:** tests set the device date (or inject it) to a known day. Include one test at a time just before and after midnight in Europe/Brussels, and one where the machine time zone differs from Brussels.

## 5. Test conditions by requirement

Priority: P1 = must pass for the first-slice demo, P2 = should pass, P3 = next slice or later.

### R1: See the week

| ID | Check | Pri |
|---|---|---|
| R1-1 | Opens on the week containing today (Brussels time), Mon to Sun, 7 days shown | P1 |
| R1-2 | Step next and previous reaches 4 Jan 2027 from any current week; demo week is not hard-coded | P1 |
| R1-3 | Week label is correct around New Year: 3 Jan 2027 sits in 2026-W53; 4 Jan 2027 in 2027-W01 | P1 |
| R1-4 | Empty days are shown clearly as empty (BR3) | P1 |
| R1-5 | Stepping through week boundaries over several years behaves correctly (53-week years) | P2 |

### R2: Browse and schedule

| ID | Check | Pri |
|---|---|---|
| R2-1 | All 11 catalogue recipes are listed, with names exactly as in the files (Dutch, accents intact) | P1 |
| R2-2 | The pending Buche is not listed | P1 |
| R2-3 | Choose a recipe and a day in the open week, save, and it appears on that day | P1 |
| R2-4 | A date outside the open week is rejected with a clear message and nothing is saved (BR1) | P1 |
| R2-5 | An unknown or invalid recipe reference is rejected with a message and nothing is saved (BR2) | P1 |
| R2-6 | Same recipe on two different days gives two separate entries (BR4) | P2 |
| R2-7 | Save twice, and the same recipe twice on one day: behaviour depends on the analyst's decision (section 9), and the test is written once the rule is recorded | P2 |
| R2-8 | More than one meal on one day: depends on the decision, as above | P2 |

### R3: Persistence

| ID | Check | Pri |
|---|---|---|
| R3-1 | Save a meal, reload the page, return to the same week: same meal, same day | P1 |
| R3-2 | Fully quit the browser or app, reopen in a normal window at the same address: meal is still there | P1 |
| R3-3 | A private or incognito window is not used as evidence for persistence (documented limitation) | P1 |
| R3-4 | Simulated storage failure: the meal is not shown as saved, an error message is shown, and the last saved plan stays intact (BR5) | P1 |
| R3-5 | Storage full, blocked, or cleared by the user: the app shows a clear message and does not crash | P2 |
| R3-6 | Meals in other weeks are unaffected, and each week shows only its own meals | P2 |

### R5: Recipe details

| ID | Check | Pri |
|---|---|---|
| R5-1 | Opening a planned meal shows name, category, yield, ingredients, and all preparation steps in order | P1 |
| R5-2 | Details match the catalogue file exactly (Dutch text, quantities, step order) | P1 |
| R5-3 | The stored plan contains only the recipe `@id` and date, not ingredient or step text | P1 |
| R5-4 | Change a catalogue fixture value in a test copy: the details shown change, and the stored plan does not need updating (proves read-at-display) | P1 |
| R5-5 | No image is expected or requested, and no broken-image placeholder shows | P2 |
| R5-6 | `isBasedOn` may be shown as text but is not a clickable link and triggers no network request | P1 |
| R5-7 | The planner works with no network access at all | P1 |

### R4: Move or remove (next slice, written now, run after the slice is built)

| ID | Check | Pri |
|---|---|---|
| R4-1 | Remove one meal: only that entry disappears, other meals and the recipe are unchanged (BR6) | P3 |
| R4-2 | Move a meal to another day in the same week: it shows on the new day only, and persists after reload | P3 |
| R4-3 | Move to a day outside the week: rejected or handled per the story's rule | P3 |
| R4-4 | Remove or move one of two entries with the same recipe: only the chosen one changes (BR4 and BR6) | P3 |
| R4-5 | Failed save during move or remove: the last saved state stays intact | P3 |

## 6. Non-functional checks

| Area | Check | Pri |
|---|---|---|
| Offline and no installs | Runs with no network and no installs beyond what the locked-down laptop has | P1 |
| Time to complete | A first-time tester schedules 3 meals on different days in under 3 minutes (behaviour behind KR1) | P2 |
| Retrieval | After closing, find what is planned on a named day in under 30 seconds (behaviour behind KR2) | P2 |
| Language | All screen text is English, and recipe content stays Dutch | P1 |
| Accessibility (basic) | Keyboard-only use, visible focus, labels on date and recipe controls, sufficient contrast | P2 |
| Browsers | Latest Chrome and Edge at minimum. Add others when the stack is chosen | P2 |
| Layout | Usable at laptop width and at a narrow (mobile) width if `mobile-app/` is built | P3 |
| Robustness | Corrupt or unexpected stored data does not crash the app | P3 |

## 7. Exploratory charters (time-boxed, 30 to 45 minutes each)

1. Explore week navigation around year ends (2026-W53, 2027-W01, 2024-12-30, 2025-12-29), and device clock changes, to find wrong-week bugs.
2. Explore saving under odd conditions (rapid double click, offline, storage blocked, two tabs open at once) to find duplicates or silent loss.
3. Explore the recipe detail view with every catalogue recipe to find display problems (long lists, special characters, yield formats).
4. Explore interrupted flows (close tab mid-save, restart during selection) to find half-saved states.
5. Explore as a first-time user without instructions to find confusing wording or unclear save feedback.

## 8. Linking tests to product results

| Key result | How we support it |
|---|---|
| KR1 (schedule 3 meals in 3 min, unaided) | Timed usability run with 3 to 5 people from the team, using R2 tests as the baseline |
| KR2 (reopen and identify a day's meal in 30 s) | Timed retrieval task after a restart, built from R3-2 and R1-1 |
| KR3 (repeat use in a second week) | Not testable in the workshop. We only check that scheduling in a following week works (R1-2, R3-6) |

The brief says the exercise does not validate these targets. We report observations, not pass or fail against them.

## 9. Open decisions that block tests

These come from `04-business-rules.md`. The analyst or team must decide, and the tester must not guess:

1. Can a day hold more than one planned meal?
2. Is the same recipe twice on the same day allowed?
3. What happens when Save is pressed twice?
4. How does the product tell a duplicate submission from an intentional repeat (questions 2 and 3 can conflict)?
5. Which of these does the first story need, and which can wait?

Until they are decided, tests R2-7 and R2-8 are written as pending. Each decision is recorded with a worked example on catalogue data, including first and last day of the week and the days just outside it.

## 10. Entry and exit criteria

**Entry (start testing a story):** the story has acceptance criteria that map to the rules above, the dependent business-rule decisions are recorded, and the code is on the team branch.
**Exit (first slice accepted):** all P1 checks pass; no open defect that loses data, shows a wrong week, or shows an unsaved meal as saved; P2 failures are logged and accepted by the PO; exploratory charters 1 to 4 are done.

## 11. Defects

Each defect records: title, steps, expected and actual result, the data and date used, the related requirement or rule (for example BR5), and severity.
- **Critical:** data loss, wrong week, a failed save shown as saved.
- **Major:** a rule violated with a workaround available; recipe detail wrong.
- **Minor:** wording or layout problems.

## 12. Tooling (to be chosen after architecture)

- Unit and integration tests live next to the code in `bff/`, `backend/`, or `mobile-app/`.
- For end-to-end tests, pick a browser automation tool that already works on the locked-down laptop. If none can be installed, fall back to a written manual script with the same steps and expected results.
- TEA (BMad Test Architect) is not installed. If the facilitator adds it, revisit this document with it.

## 13. Next steps

1. Review the PO's epics and stories for testability once shared.
2. Agree the open decisions in section 9 with the analyst.
3. Turn P1 conditions into automated tests with Amelia once the stack exists.
4. Run the exploratory charters after the first slice.
