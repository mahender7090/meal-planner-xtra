# Requirements Analysis — Epic "Plan my week"

Author: Sudhakar (Tester) · Date: 2026-12-30 · Status: draft for review (phase 1 of QA test design)
Existing artefacts reused, not replaced: `test-architecture-epic-plan-my-week.md`, `test-cases-epic-plan-my-week.md` (85 cases). IDs `REQ-xx`, `INV-x`, `TC-*` are the epic's and the existing suite's own and are kept as is. New IDs in this phase: `TS-xxx` (scenarios), `OQ-xx` (open questions), `GAP-xx` (coverage gaps).

## Scope

- Project/feature: Epic "Plan my week" (stories S1–S4), on-device React Native / Expo app, no server, no login (AD-1).
- In-scope sources:
  - `epic-plan-my-week.md` (REQ-01..18, INV-1..5, OKR-1..3, "Done when")
  - `tickets/story-*.md` S1–S4 and their `*-result.md` files (built status, executed checks, "Not done")
  - `ux-epic-plan-my-week/EXPERIENCE.md` (state patterns, Accessibility Floor), `DESIGN.md`
  - `arch-epic-plan-my-week/arch-epic-plan-my-week.md` (AD-1..AD-9, open questions)
  - `exercise/04-business-rules.md` (BR1–BR6), `exercise/data/`
  - `mobile-app/e2e/*.yaml` (13 Maestro flows, listed only; not re-read)
- Out of scope (per epic Boundaries): recipe authoring, recommendations, allergy or nutrition advice, login, sharing, shopping list, checkout, live recipe services, persons dropdown and scaling, recipe images, time of day, moving to another week, drag and drop.
- Assumptions:
  - ASSUMPTION: the app is tested on iOS Simulator in Expo Go (per test architecture §5); Android and physical device are not committed targets.
  - ASSUMPTION: "today" for the demo is the device date; demo week is 4–10 Jan 2027; the current-week flows assume 2026-W53.
  - ASSUMPTION: the dev-only failure switch (AD-9) is the only supported way to force a failed save.

## Requirement inventory

Priority P0 release blocker · P1 high · P2 medium · P3 low. Risk refers to the test architecture's R1–R8.

| Requirement ID | Requirement (short) | Source | Priority | Risk | Dependencies | Testability | Notes |
|---|---|---|---|---|---|---|---|
| REQ-01 | Open on the Brussels ISO week containing today, 7 days with meals | Epic; S1 | P1 | R2 | INV-2 | Testable | Time zone change not verified under Hermes (S1 result) |
| REQ-02 | Previous / next week shows adjacent week with its saved meals | Epic; S1 | P1 | R2 | REQ-01 | Testable | Year edge 2026-W53 to 2027-W01 is the key case |
| REQ-03 | List the 11 catalogue recipes by name and category; none from `pending/` | Epic; S1 | P1 | R6 | AD-7 | Testable | Ordering of the list is not specified |
| REQ-04 | Choose recipe + day, confirm: save one meal (id, date, recipeId), show it on that day | Epic; S1, S2 | P0 | R1 | REQ-06, REQ-07, INV-1 | Testable | Two entry points: + on list, "Add to plan" on recipe screen |
| REQ-05 | Zero, one or several meals on any day; empty day is not an error | Epic; S1 | P2 | – | – | Testable | |
| REQ-06 | Date outside shown week: do not save, tell why | Epic; S1, S2 | P1 | R2 | REQ-04 | Partially testable | Not reachable from UI; unit/component or forced-save only. Message wording fixed only in S2 (OQ-05) |
| REQ-07 | Recipe not in catalogue: do not save, tell why | Epic; S1 | P1 | R6 | REQ-04 | Partially testable | Not reachable from UI; message wording not specified (OQ-05) |
| REQ-08 | Same recipe already on date: show "Already planned" dialog before saving; double tap shows it once | Epic; S3 | P0 | R3 | AD-6 (serial writes) | Testable | Needs delayed-write harness for double tap |
| REQ-09 | "Add again" saves an extra meal (own id); "Cancel", Back, tap outside leave plan unchanged | Epic; S3 | P1 | R3 | REQ-08 | Testable | Back button is Android only |
| REQ-10 | Save failure: message, nothing shown as saved, last saved plan intact | Epic; S1–S4 | P0 | R1 | INV-3, AD-9 | Testable | Banner text differs for move/remove ("…the change…") |
| REQ-11 | After force-quit and reopen, saved meals are on their saved dates | Epic; S1 | P0 | R5 | – | Testable | Real force-quit only proven for S1 (S1 result); S4 under fake disk |
| REQ-12 | Open recipe: read from catalogue by id at open time; name, category, yield, ingredients, steps as Dutch text; load failure shows "This recipe could not be loaded." + "Try again", no chips | Epic; S2 | P1 | – | INV-1, INV-4 | Testable | Failure needs a fake catalogue |
| REQ-13 | Yield as written; no persons control | Epic; S2 | P2 | – | – | Testable | Replaces earlier dropdown decision |
| REQ-14 | Move: actions sheet, 7 day chips (current day disabled), change only date, repeat confirmation, Cancel keeps day, failure keeps day | Epic; S4 | P1 | R4 | REQ-08, INV-1 | Testable | Dialog button label "Add again" on a move is an open question (OQ-01) |
| REQ-15 | Remove: confirm dialog, delete only that meal, Cancel unchanged, failure keeps meal | Epic; S4 | P1 | R4 | INV-3 | Testable | |
| REQ-16 | OKR-1: first-time customer schedules 3 meals on 3 days in 3 min unaided | Epic; S1, S3 | P2 | – | REQ-04 | Partially testable | Needs 10 first-time participants; "without help" undefined (OQ-09) |
| REQ-17 | OKR-2: names the meal planned for a day in 30 s unaided after reopening | Epic; S1, S2 | P2 | – | REQ-11 | Partially testable | Same participant constraint |
| REQ-18 | OKR-3: can schedule a meal in the following week | Epic; S4 | P2 | – | REQ-02 | Testable (reachability); OKR-3 itself needs a pilot | |
| INV-1 | Store only id, date, recipe `@id` | Epic | P0 | R4 | – | Testable | Needs stored-data inspection (unit level) |
| INV-2 | Brussels date; stored as calendar date | Epic | P1 | R2 | – | Partially testable | Hermes + changed device zone NOT VERIFIED (S1 result) |
| INV-3 | Show as saved only after save succeeds | Epic | P0 | R1 | – | Testable | |
| INV-4 | English screen text, Dutch recipe content | Epic | P2 | – | – | Testable | |
| INV-5 | No fetch/follow of recipe source link; `isBasedOn` plain text | Epic | P2 | R7 | – | Testable | Network observation is manual |
| UX-A11Y | Accessibility Floor: role+state labels, announcements, 44 px targets, colour not sole signal, focus order, dynamic type | EXPERIENCE.md "Accessibility Floor" | P2 | – | – | Testable | Not an epic REQ; the team has not opted in to a formal standard. Included as a documented floor (see GAP-01) |

## Conflicts, ambiguities and open questions

| ID | Question / conflict | Source | Impact | Owner / decision needed |
|---|---|---|---|---|
| OQ-01 | The repeat-dialog button "Add again" is shown when moving a meal; story S4 itself asks whether a move-specific label is wanted. TC-S4-009 currently expects "Add again". | S4 Notes; S4 result "Rulings" | TC-S4-009 and E2E flows would change if relabelled | PO with UX (Sally) |
| OQ-02 | Test architecture §8 says "96 cases"; the test-cases file holds **85** (S1 26, S2 16, S3 17, S4 19, E2E 7). Either 11 cases are missing or the figure is wrong. | test-architecture §8 vs test-cases file | Traceability claim is false as written | Tester to correct once confirmed |
| OQ-03 | `tickets.toml` S1 `verify` still says "fully quits and reopens the **browser**"; the epic decision (AD-2) dropped browser wording. | `tickets/tickets.toml` vs epic Notes | Stale acceptance wording could mislead a verifier | PO |
| OQ-04 | Can a customer plan in past weeks, or step without limit forwards/backwards? Nothing states a limit. | REQ-02 (silent) | Boundary cases cannot be written | PO |
| OQ-05 | Wording of the REQ-06 message on the + path (S1) and the REQ-07 message is not fixed ("a message explains…"). Only S2 gives REQ-06 text. | S1 REQ-06/07; S2 REQ-06 | Expected results are not exact; assertions cannot be strict | PO / UX |
| OQ-06 | Behaviour when stored data is missing, empty or unreadable at app start (distinct from a failed write). | REQ-11, REQ-10 (silent) | Resilience cannot be tested; possible crash path | Architect |
| OQ-07 | A stored meal whose recipe id is no longer in the catalogue: what does the **week view** row show? Only the recipe screen is specified (REQ-12). | REQ-12 | Possible blank row or crash on the main screen | PO / Architect |
| OQ-08 | Target platforms: S1 result verified iOS 17.5 simulator only; architecture notes Android emulator is possible; Back-button cases (TC-S3-011) apply to Android only. Is Android in scope for this exercise? | S1 result "Not done"; arch | Decides whether Android regression is required | PO |
| OQ-09 | REQ-16/17: definition of "without help", "first-time", and how the 10 participants are sourced. | Epic OKRs | OKR cases cannot be run until defined | PO |
| OQ-10 | After a failed save, when does the failure banner clear (next success, dismiss, navigation)? | EXPERIENCE state patterns (not stated in epic) | Cannot assert banner lifetime | UX |
| OQ-11 | Date dependency: flows assume today is in 2026-W53 (28 Dec – 3 Jan). After **3 Jan 2027** the "current week" and "step once" assumptions break (test architecture §5). | test architecture §5 | E2E and TC-S1-001/003 fail from 4 Jan 2027 unless device date is set | Tester: pin device date or parameterise step count |

## Summary

- Requirements identified: 18 REQ + 5 INV + 1 documented UX floor = 24 items.
- High-risk requirements (P0): REQ-04, REQ-08, REQ-10, REQ-11, INV-1, INV-3.
- Partially testable: REQ-06, REQ-07 (UI cannot send bad input), REQ-16, REQ-17 (need participants), INV-2 (Hermes time zone unverified).
- Open questions: 11 (OQ-01..OQ-11). Conflicts in documents: OQ-02, OQ-03.
- Execution status (from result files, not re-run here): S1–S3 unit/component tests reported passing (102 tests total with S4); S4 has **no live app check**; no independent code review ran for any story; no manual `TC-*` execution record exists in the repository.
