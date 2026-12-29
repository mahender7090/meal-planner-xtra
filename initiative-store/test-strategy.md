# Test Strategy | Meal Planner (Plan my week)

Author: Radha Krishna Maddukuru (Tester, team MK)
Status: Draft v0.2 (updated 2026-12-29 after reading the PO's initiative, epics and stories). Stack, UI and storage are not decided yet, so tool choices are left open.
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
| R2-7 | Same recipe and same date, including pressing Save twice: no second entry, "already planned" message shown (INV-8, E01-REQ-08). Test with a rapid double click. | P1 |
| R2-8 | Different recipe on a day that already holds a meal: both shown (E01-REQ-06) | P1 |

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
| R4-3 | Move to any day in the same or another week is allowed (PO decision 2026-12-29): to Mon 11 Jan and to Sun 3 Jan (2026-W53) the meal lands there and the old day is empty | P3 |
| R4-3b | Move onto a day that already holds the same recipe: meal stays on the old date and the "already planned" message shows (E02-REQ-04) | P3 |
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

## 9. Decisions and open questions

**Decided by the PO on 2026-12-29** (see `initiative-plan-my-week/initiative-plan-my-week.md`, Notes):
- A day can hold several planned meals.
- The same recipe cannot be planned twice on the same date (INV-8). Different dates are allowed (INV-4).
- A repeated Save of the same recipe and date adds no entry and shows an "already planned" message.
- A planned meal can move to any day, in the same or another week.

**Still open (these block or shape tests):**
- UX-1: wording and placement of the "already planned", "save failed" and "out of week" messages. Until answered, tests check that the message names the day and the recipe, not exact wording.
- UX-2: does removing a meal ask for confirmation? Until answered, remove is immediate with no undo.
- ARCH-1 and ARCH-2: UI and storage approach, and how identity and duplicate detection work. Tooling, the persistence tests (R3), and the security and performance checks below depend on this.
- **No NFRs are written anywhere** (see section 16). I cannot give pass or fail for performance, availability or security until someone sets targets.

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

## 13. Security checks (developer view)

Scope is a local, single-customer, no-login app, so the attack surface is small. Real threats are injection through data, leaking data out, and weak handling of stored data.

| # | Check | How | Pri |
|---|---|---|---|
| S1 | No outbound network requests during normal use. The `isBasedOn` source is plain text and never fetched (E01-REQ-14, INV-7). | Browser network panel or a test that blocks the network and fails on any request | P1 |
| S2 | Recipe text and stored data are rendered as text, never as HTML or script (no XSS). Use a test catalogue copy with `<script>` and `"><img onerror=...>` in name, ingredient and step fields. | Automated test plus manual check | P1 |
| S3 | Corrupt, hand-edited or oversized stored plan data does not crash the app or run code. Unknown recipe `@id` in storage is handled (E01-REQ-15). | Tamper with the stored data, reload | P1 |
| S4 | Input validation on the save path: date format, date inside week, `@id` in catalogue. Reject anything else without saving (E01-REQ-09, E01-REQ-10). | Negative tests with malformed dates (`2027-02-30`, empty, text) and fake `@id`s | P1 |
| S5 | Stored data holds only the identity, date and recipe `@id`. No personal data, no recipe copy (INV-7). | Inspect storage | P1 |
| S6 | No secrets or tokens in the repo, config or logs. `ARTX_GITHUB_TOKEN` stays outside the repo. | Secret scan before sharing | P1 |
| S7 | Dependencies: keep third-party packages to a minimum. Check each against known vulnerabilities and licences. The locked-down laptop favours few or none. | Dependency audit once a stack is chosen | P2 |
| S8 | Headers and hardening if served over HTTP: Content-Security-Policy that blocks external hosts, no inline script if avoidable, `X-Content-Type-Options`. | Config review | P2 |
| S9 | Run `security-review` on each change set. | Skill | P1 |

A formal penetration test is out of reach in this exercise. If this were going to production, it would be a human or vendor activity, and its sign-off belongs on the readiness checklist.

## 14. Performance checks

No performance targets exist. These are **proposed** targets for the team to confirm or change. They are my suggestions, not requirements.

| # | Measure | Proposed target | How |
|---|---|---|---|
| P-1 | Planner opens and shows the week | under 1 s on the work laptop | Browser performance timings, 5 runs, median |
| P-2 | Browse list of 11 recipes | under 200 ms to display | Same |
| P-3 | Save a meal and see it on its day | under 200 ms | Same |
| P-4 | Step to next or previous week | under 200 ms | Same |
| P-5 | Open a planned meal and show recipe details | under 200 ms | Same |
| P-6 | Plan with many meals (for example 200 meals across 52 weeks), then reopen | open and week switch stay within the targets above, with no growth in load time per week | Seed the storage with generated data |
| P-7 | Catalogue loaded once, not per action | one read per session (or cached) | Check network and file reads |
| P-8 | Memory: no growth over 100 week switches | flat heap | Browser memory profile (optional) |

Performance tests need only simple timing scripts, with no new tools. Results go into a table (date, build, machine, median, worst) so they can be pasted into the readiness checklist.

## 15. Run readiness (developer view)

Checks that someone else can run, support and recover the app. The full production gates (CAB, pen test, go-live dependencies) are covered in the Production Readiness and Service Operating Model draft, not yet written.

| # | Check | Pri |
|---|---|---|
| RR1 | A clean machine can start the app from written steps in under 10 minutes, with nothing installed beyond what the laptop has | P1 |
| RR2 | One documented command to run all tests, and one to start the app. Both go in AGENTS.md "Running and verifying" via the facilitator, since I cannot edit that file. | P1 |
| RR3 | Clear user-visible errors (save failed, recipe not found, storage blocked). None are silent. | P1 |
| RR4 | Diagnostics: errors are logged to the browser console with enough context (action, date, recipe `@id`) and never contain secrets | P2 |
| RR5 | Data lifecycle: what happens when the user clears browser data, or a storage format changes between versions. Document it, and add a version number to the stored format. | P2 |
| RR6 | Rollback: previous version can be restored without losing the stored plan (storage format is backward compatible) | P3 |
| RR7 | Known limitations documented: private windows do not persist, data is per browser and per device, one simulated customer | P1 |
| RR8 | Runbook page: how to start, how to check it works (smoke test = the Verify steps in story 1), and where to look when it fails | P2 |

## 16. Gaps found in the plan (for the PO and architect)

1. **No NFRs.** Not in the brief, the initiative or the stories. Performance (section 14), availability, browser support, accessibility and security (section 13) have no agreed targets. Suggest the PO or architect add an NFR list, or confirm that section 14 targets apply.
2. **Story IDs.** The stories in both epics use `id: 1`, and E01-REQ-01, -05 and -08 are used on two rows each. This is probably intentional grouping, but traceability from a test to a single requirement is weaker. Suggest unique requirement IDs.
3. **Messages and UX undecided** (UX-1 to UX-3). Tests for message content can only check meaning, not wording.
4. **Architecture undecided** (ARCH-1, ARCH-2). The developer cannot start, and my persistence, security and performance tests cannot be made concrete.
5. **Story 1 is large**: 12 requirement groups and medium risk. Consider splitting (see the week, plan a meal, validation and refusal, persistence), so each part can be tested and accepted on its own.
6. **Fault injection** (E01-REQ-11) needs a way to make storage fail on demand. Ask the architect for a test seam (an injectable storage adapter) in the design.
7. **Clock control** needs the same: an injectable "today" so tests can run at fixed dates, including the Brussels time zone.

## 17. Next steps

1. Get the architect's answers to ARCH-1 and ARCH-2, and raise gaps 1, 5, 6 and 7 with the PO and architect.
2. Confirm or change the proposed performance targets and the security checks.
3. Turn P1 conditions into automated tests with Amelia once the stack exists.
4. Run the exploratory charters after the first slice.
5. Draft the Production Readiness and Service Operating Model document.
