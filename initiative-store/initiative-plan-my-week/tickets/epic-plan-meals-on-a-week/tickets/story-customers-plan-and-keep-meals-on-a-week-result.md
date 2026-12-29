---
title: "Customers plan and keep meals on a week"
ticket: 1
status: in-progress
baseline_revision: "16cc64d934fd52c156082a5b230133018e9e0fed"
---

# Result: story 1, plan and keep meals on a week

Built and checked, **code review not run yet**, so the ticket stays `in-progress`.

## What was built (code is in `backend/`, `bff/`, `mobile-app/`)

| Tier | What | Requirements |
| --- | --- | --- |
| `backend/` .NET 10 minimal API, SQLite | Week, recipe list, recipe by `@id`, plan a meal. One table, migration by `PRAGMA user_version`. Rules INV-1, 2, 3, 4, 5, 8 live here only. Catalogue files are read on every request. | E01-REQ-01 to 12 |
| `bff/` Node, graphql-yoga | Maps the schema in the epic design one to one. A slow or unreachable backend turns a save into `SAVE_FAILED`. No rule. | E01-REQ-05 to 11 |
| `mobile-app/` React Native CLI, React Navigation (native stack), urql | Week screen (day strip, every day with its meals, `+ Add meal`), recipe list, day sheet with the messages. Keeps no copy of the plan. | E01-REQ-01 to 11 |

## Verified (fresh runs after the last edit)

| Check | Result |
| --- | --- |
| `dotnet test` in `backend/` | 27 passed, 0 failed. Includes first and last day of the week, 3 Jan 2027 in 2026-W53, 2027-W53 rejected, double save and 8 simultaneous saves store one meal, simulated storage failure leaves the last plan, restart of the backend keeps the plan, the table holds no recipe fields, an edited or removed catalogue file shows on the next request. One rule was broken on purpose and a test failed, so the tests catch real faults. |
| `npm test` in `bff/` | 14 passed |
| `npm test` in `mobile-app/` | 27 passed (dates and Brussels clock, planning flow, messages, double press sends one save, week stepping) |
| `tsc --noEmit` in `bff/` and `mobile-app/` | no errors |
| `eslint` in `mobile-app/` | 0 errors, 12 warnings (inline styles) |
| Real system: backend, BFF over HTTP | Story verify scenario run through the BFF: Tue risotto and camembert, Thu risotto, second Tue risotto gave `ALREADY_PLANNED`, 3 Jan in W01 gave `DATE_OUTSIDE_WEEK`. After killing and restarting both servers, the three meals were back on the same days. |
| iOS simulator (iPhone 15, iOS 17.5) | App built with Xcode, installed and launched. Screenshot shows the week of today (2026-W53) with real catalogue recipes from the server. Meals were added from the app while it ran (4 rows appear in the database that the scenario did not create), so the app, BFF, backend and SQLite work together. |

## NOT VERIFIED

- Android build and emulator (not built).
- Full quit and reopen of the **app** itself (the servers were restarted; the app was not).
- The three-meals-in-three-minutes task (KR1) and the retrieval task (KR2): they need people.
- VoiceOver, large text, the look on a physical phone.
- Scroll-synced day selection on a real device (logic covered by the UX prototype test only; the React Native version has no test of scrolling).
- Code review.

## Rulings

- Ruling: tapping a meal card does nothing in this story. Reading the recipe is story 2. Cost if wrong: the UX package shows it as tappable, so the card looks inert until story 2.
- Ruling: after a saved meal the app returns to the week with that day selected and a short notice. Cost if wrong: small; this follows the UX proposal.
- Ruling: a save that returns `ALREADY_PLANNED` does not refetch the week; every other non-saved outcome does (AD-15).
- Ruling: the day-first flow ("+ Add meal" on a day, then the recipe) and the wording of all messages come from the UX package. Those are proposals until the Product Owner confirms them (UX-1 to UX-7).
- Ruling: React Navigation native stack with a native header on the recipe screen and a custom header on the week screen, as the user asked.

## Known issues and risks

- `SQLitePCLRaw.lib.e_sqlite3` 2.1.11 (pulled in by `Microsoft.Data.Sqlite`) has a published high-severity advisory (GHSA-2m69-gcr7-jv3q) and no patched version is listed. The backend is local only and runs fixed SQL with parameters, so exposure is low. Revisit when a fix is released.
- `npm audit` in `bff/` reports 18 moderate findings, all in Jest's tooling (`minimatch`), none in the runtime packages (`npm audit --omit=dev`: 0). The `mobile-app/` audit is clean.
- The `bff/` pins TypeScript 5.9.3 because `ts-jest` 29 does not support TypeScript 7.
- `pod install` fails on this machine inside the shell's RVM Ruby; it works with `env -u GEM_PATH -u GEM_HOME -u RUBYOPT -u RUBYLIB` (see `mobile-app/README.md`).
- The spine's AD-5 should say the backend reads the catalogue on each request (flagged by the architect, already reflected in the code).
- Wording of E01-REQ-12 and the story ("at the same address") fits a browser, not an app. The code treats it as "same app, same database file".
