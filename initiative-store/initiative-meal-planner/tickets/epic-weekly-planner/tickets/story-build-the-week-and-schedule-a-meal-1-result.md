---
title: "Build the week and schedule a meal"
ticket: 1
status: built
interactive: true
review: "medium"
baseline_revision: "dd901469187ba623f26c22320ff46a00d961db89"
---

# Result: Build the week and schedule a meal (story 1.1)

Components: `backend/` (REST `/v1`, SQLite), `bff/` (GraphQL `/api/graphql`), `mobile-app/` (React Native CLI 0.89, iOS built and launched).
Run on Node 24.22.0 (`.node-version` in `backend/` and `bff/`).

## Rulings

- Ruling: BFF exposes GraphQL (`bff/src/schema.graphql`), not REST `/api` - the user asked for it, and no schema existed - the Architect must record it, because the arch spine (AD-3, AD-9, "API style") still says REST.
- Ruling: `mobile-app/` uses React Native CLI (bare), not Expo - the user asked for it - AD-1 is contradicted. Local iOS and Android builds need Xcode or Android Studio.
- Ruling: Node 24.22.0 for backend and BFF - `better-sqlite3` 13.2.0 segfaults on Node 22.12.0, also when built from source - the spine pins 22.23.4, which was not tested here.
- Ruling: no navigation library; two tabs, detail and sheet use plain React state and a `Modal` - avoids native linking - revisit if E02 needs deeper navigation.
- Ruling: idempotency (E01-REQ-07) is a client key per Add action, unique in SQLite; the same key with different content returns `IDEMPOTENCY_KEY_REUSED` (409) - cost if wrong: a client that reuses a key for a different meal gets an error.
- Ruling: `GET /v1/weeks?date=` added so the screen asks for "the week containing today" without computing weeks (AD-6).
- Ruling: while a week step loads, the old week is cleared (skeleton). After a failed step, Retry reloads the week stepped to.

## Verification & AC Proof

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E01-REQ-01 weekly view | `backend/src/domain/plan.ts` getWeek, `mobile-app/src/screens/WeekScreen.tsx` | jest "opens on the week containing today with seven days"; simulator screenshot | Seven days, Mon-Sun, 2026 · Week 53, 28 Dec - 3 Jan |
| E01-REQ-02 week navigation | `backend/src/domain/week.ts`, `mobile-app/src/usePlanner.ts` | backend `week.test.ts` (W53, W01, 2025-12-29); jest "stepping to the next week" | 2026-W53 -> 2027-W01 (4 Jan - 10 Jan) and back; pass |
| E01-REQ-03 browse catalogue | `backend/src/catalogue/catalogue.ts`, `RecipesScreen.tsx` | `routes.test.ts` "catalogue lists exactly the 11 recipes"; jest chip filter | 11 recipes, `pending/` excluded; pass |
| E01-REQ-04 schedule a recipe | `plan.ts` schedule, `AddToDaySheet.tsx` | jest "schedules a recipe on Monday"; curl BFF mutation on real chain | Meal saved, shown on Monday, toast "Added to Monday 28 Dec ✓" |
| E01-REQ-05 multiple meals per day | `storage.ts` (no uniqueness on date) | `plan.test.ts` "first and last day"; jest "separate Add action" | Pass |
| E01-REQ-06 same recipe twice same day | same | `plan.test.ts` "same recipe twice on the same day" | Two ids, pass |
| E01-REQ-07 idempotent save | `plan.ts` findByKey, `storage.ts` insertTx | `plan.test.ts` retry; `routes.test.ts` 201 then 200 same id; curl retry on real chain | One meal, same id; pass |
| E01-REQ-08 new action = new meal | `AddToDaySheet.tsx` key per action | jest "separate Add action ... second independent meal" | Two distinct keys, two cards |
| E01-REQ-09 / INV-1 out-of-week date | `plan.ts` DATE_OUTSIDE_WEEK | `plan.test.ts` 4 Jan 2027 and 27 Dec; curl on real chain | 422 `DATE_OUTSIDE_WEEK`, nothing stored |
| E01-REQ-10 / INV-2 unknown recipe | `plan.ts` RECIPE_NOT_FOUND | `plan.test.ts`, `routes.test.ts`, jest "unknown-recipe rejection" | 422, message shown, nothing stored |
| E01-REQ-11 / INV-5 no false saves | `AddToDaySheet.tsx` (no optimistic update), `AppRoot.tsx` onAdded | jest "failed save shows the message ... never shows the meal" | Error shown, sheet open, no card, backend has 0 meals |
| INV-3 empty days | `WeekScreen.tsx` | `plan.test.ts` empty week; screenshot | Seven "Nothing planned" rows |
| INV-4 independent identity | `plan.ts` newId, `storage.ts` | `plan.test.ts`, `routes.test.ts` | Distinct UUIDs |
| OKR-1 (3 meals in 3 min, unaided) | n/a | NOT VERIFIED | Needs a moderated task with participants |
| Story verify line (Monday + repeat + rejects + retry) | all | Backend, BFF, jest and curl runs above | Covered in parts. NOT VERIFIED as one tapped-through flow on the simulator |
| Restart persistence (REQ-12, story 2) | `storage.ts` | `routes.test.ts` "survives reopening the database file" | Pass. Counts for story 2 |

## Checks run (fresh, after the last edit)

- `backend`: `npm test` 21 pass / 0 fail; `npm run typecheck` clean.
- `bff`: `npm test` 8 pass / 0 fail; `npm run typecheck` clean.
- `mobile-app`: `npx jest` 18 pass / 0 fail; `npx tsc --noEmit` clean; eslint 0 errors, 2 warnings (inline styles).
- Live: backend (:3001) and BFF (:3000) started with a temp DB, GraphQL requests succeeded. iOS build succeeded (`react-native run-ios`, iPhone 16 simulator) and the app rendered the live week from the BFF. Servers and Metro were stopped afterwards.
- NOT VERIFIED: tapping through the add flow on the simulator (no UI-driving tool available); Android build and run; a physical device; screen-reader behaviour; the Android emulator address `10.0.2.2`.

## Review

Level `medium`; two fresh reviewers on the default session model (no reviewer target; default host subagents). Group A: backend, bff and the schema-to-query contracts. Group B: mobile-app.
Verdict: three confirmed defects, all fixed with tests:
1. BFF `backend-client.ts`: body read outside the error mapping, and a non-JSON 200 body leaked raw errors. Now `BACKEND_UNAVAILABLE` (2 new BFF tests).
2. Mobile: a recipe tap with no week loaded did nothing and later popped up a sheet. Now shows "Couldn't load your plan" and queues nothing (1 new test).
3. Mobile: stale week header while stepping and after a failed step. Now clears to a skeleton; Retry reloads the target week (1 new test).
Rejected or not reported by the reviewers: hard-coded category chips, "today" outline not refreshing after midnight, category filter reset on tab change (cosmetic).
Coverage gap: reviewer A did not read the test files in depth; reviewer B did not read `DESIGN.md` or the `dates` and `api` tests.

## Open items for others

- Architect: record the GraphQL and bare-RN decisions in the arch spine, and the Node version for `better-sqlite3`; the Contract index still says "Not written".
- Story 2: open a planned meal for live detail (the `recipe(id)` query and detail screen exist; `onOpenMeal` is not wired).
