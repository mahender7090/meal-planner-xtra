# Test Architecture — Epic "Plan my week"

Author: Sudhakar (Tester) · Date: 2026-12-29 · Status: draft for team review
Inputs (read-only): `epic-plan-my-week.md`, stories S1–S4 in `tickets/`, `arch-epic-plan-my-week/arch-epic-plan-my-week.md` (AD-1 to AD-9), `test-cases-epic-plan-my-week.md`.

## 1. Scope and system under test

- An on-device React Native (Expo) app, no server, no login (AD-1). Customer plans catalogue recipes on days of a Monday–Sunday ISO week, and finds them after a force-quit (AD-2).
- Stored record is exactly `{ id, date, recipeId }` (AD-3). Recipes are a read-only bundled catalogue of 11 recipes; `pending/` is excluded (AD-7).
- Out of scope: recipe authoring, recommendations, shopping list, checkout, login, images, time of day.

## 2. Test strategy: layers

| Layer | Tool | Where | What it proves | Share of effort |
| --- | --- | --- | --- | --- |
| Unit | Jest (`jest-expo`) | `mobile-app/src/domain`, `planner`, `store`, `catalogue` (`*.test.ts`) | Calendar (ISO weeks, Brussels date, week edges), planner rules (BR1–BR6), duplicate detection, plan store, catalogue read | ~50% |
| Component / integration | Jest + React Native Testing Library, fake storage | `mobile-app/src/ui/PlannerApp.test.tsx`, `src/testing/fakeStorage.ts` | Screens and dialogs, failure switch, delayed writes (double tap), no network (INV-5) | ~30% |
| End-to-end | Maestro in Expo Go on iOS Simulator | `mobile-app/e2e/*.yaml`, `e2e/subflows/` | Real app: restart persistence, week navigation, full journeys | ~20% |
| Observed usability | Moderated sessions | manual | OKR-1 (3 meals in 3 min), OKR-2 (30 s retrieval), OKR-3 (pilot) | on release |

Principle: test each rule at the lowest layer that can show it. E2E covers journeys and restart, not every rule.

## 3. Requirement to layer map

| Area | Requirements / invariants | Unit | Component | E2E | Manual |
| --- | --- | --- | --- | --- | --- |
| Week view and stepping | REQ-01, 02, INV-2 | calendar tests | week screen | s1-week-and-recipes | time zone (TC-S1-002) |
| Browse recipes | REQ-03, INV-4 | catalogue count, pending excluded | list render | s1-week-and-recipes | |
| Schedule, several meals | REQ-04, 05 | planner add | add flow | s1-edge-days-and-several-meals | |
| Date and recipe validation | REQ-06, 07 | planner negative tests | n/a (UI cannot send bad input) | edge dates accepted only | |
| Duplicate confirmation | REQ-08, 09 | planner duplicate | dialog, double tap | s3-* | |
| Save failure | REQ-10, INV-3 | store write failure | failure switch | s1-failure-and-retry, s2-add-to-plan-failure, s4-failures | |
| Persistence | REQ-11 | store reload | n/a | restart steps in s1, s3, s4 flows | |
| Recipe details | REQ-12, 13, INV-5 | catalogue read | recipe screen, no fetch | s2-recipe-details, s2-yield-in-pieces | network monitor (TC-E2E-007) |
| Move and remove | REQ-14, 15, 18 | planner move/remove | actions sheet | s4-* | |
| Usability OKRs | REQ-16, 17, OKR-1..3 | | | | observed tasks |

## 4. Risk assessment

| ID | Risk | Likelihood | Impact | Score | Mitigation / tests |
| --- | --- | --- | --- | --- | --- |
| R1 | Meal shown as saved when the write failed (INV-3) | Medium | High | High | Failure switch at component and E2E level; assert nothing persists after restart (TC-S1-019, 024, S4-010, 014) |
| R2 | Wrong week or date from device time zone or year edge (INV-2, 2026-W53) | Medium | High | High | Unit tests on Sun 3 Jan / Mon 4 Jan / Sun 10 Jan / Mon 11 Jan; manual time zone check |
| R3 | Duplicate saved without confirmation, including double tap (REQ-08) | Medium | Medium | Medium | Delayed-write component tests (TC-S3-005..007) |
| R4 | Move or remove changes more than one meal or the recipe | Low | High | Medium | Unit tests on record equality; E2E move/remove with two meals on one day |
| R5 | Plan lost on force-quit (REQ-11) | Low | High | Medium | Restart steps in every persisting E2E flow |
| R6 | Pending recipe leaks into the list (AD-7) | Low | Medium | Low | Catalogue count test and E2E negative |
| R7 | Source link fetched or tappable (INV-5) | Low | Medium | Low | Component test with fetch spy; E2E tap does nothing |
| R8 | E2E flakiness from Expo Go prompts and slow starts | High | Low | Medium | Dismiss the dev-menu sheet in `fresh-start`; use waits; stable accessibility labels and testIDs |

## 5. Test environment and data

- **Simulator:** iOS Simulator, iPhone 17 Pro. Expo Go (`host.exp.Exponent`). Metro on `exp://<host>:8081`.
- **Device date:** flows assume 2026-W53 (28 Dec 2026 – 3 Jan 2027) and step once to the demo week 4–10 Jan 2027. After 3 Jan 2027 the date assumption breaks; set the device clock back or change the week step count.
- **Test data:** the 11 bundled recipes. Core fixtures: Risotto `libelle-lekker-1991` (Hoofdgerecht, "4 personen"), Stew `libelle-lekker-79605`, Rudolfjes (Dessert, "25 stuks"), Camembertkroketjes. Absent: Buche (pending).
- **Isolation:** each E2E flow starts with `clearState`, so flows can run in any order and in parallel on separate simulators.
- **Failure injection:** the dev-only switch `dev-fail-switch` (AD-9). It resets on app restart.
- **Observability:** accessibility labels and testIDs listed in the source (`day-chip-<date>`, `add-to-plan`, `dialog-confirm`, `dialog-cancel`, `move-here`, `action-*`).

## 6. Entry and exit criteria

Entry: story built, unit and component tests green, `npm run typecheck` clean, simulator and Metro up.
Exit for release of S1–S3: all P1 cases pass; no open defect above medium; the epic's "Done when" list holds (TC-E2E-001..005); OKR-1 and OKR-2 sessions run with the targets (8 of 10, 9 of 10).
Exit for S4: as above for S4 P1 cases; OKR-3 is an early signal only (target 4 of 10, two-week pilot).

## 7. Known gaps and constraints

- Stored-data inspection and forced bad saves (date outside week, unknown recipe) are not reachable from the UI; cover them in unit and component tests.
- Back-button dismissal is Android only; E2E uses tap-outside.
- Timed OKR tasks, time zone change and network monitoring are manual.
- Maestro flows need Expo Go; a corporate TLS proxy blocked the Expo Go download in this environment, so it was installed with certificate checking disabled once.
- Flows using `below:`/`above:` to confirm a day carry some selector risk until verified on a full run.

## 8. Traceability

Detailed cases: `test-cases-epic-plan-my-week.md` (96 cases, IDs TC-S1-xxx to TC-E2E-xxx). Maestro flows list the case IDs they cover in their header comments.
