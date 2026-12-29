---
title: "Return to the plan and inspect it"
ticket: 2
status: built
interactive: true
review: "medium"
baseline_revision: "dd901469187ba623f26c22320ff46a00d961db89"
---

# Result: Return to the plan and inspect it (story 1.2)

Builds on story 1.1 (see `story-build-the-week-and-schedule-a-meal-1-result.md` for the rulings on GraphQL, bare React Native CLI and Node 24). No new backend or BFF contract was needed: story 1 already delivered `GET /v1/weeks/:week`, `GET /v1/recipes/:id` and the GraphQL `week` and `recipe(id)` queries.

## Changes

- `mobile-app/src/AppRoot.tsx`: tapping a planned meal opens recipe detail for its `recipeId` with the meal's date.
- `mobile-app/src/screens/RecipeDetailScreen.tsx`: shows a "Planned for <day>" chip when opened from a planned meal; "Add to day" is hidden there.
- `mobile-app/src/screens/WeekScreen.tsx`: `onOpenMeal` is now passed in (it was optional in story 1).
- Tests: 3 mobile, 2 backend.

## Verification & AC Proof

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E01-REQ-12 persisted plan after full restart | `backend/src/storage/storage.ts` (SQLite file); `mobile-app/src/usePlanner.ts` (lands on the week containing today) | backend `routes.test.ts` "a saved meal survives reopening the database file"; jest "REQ-12: after a full restart the meal is on the same day"; live check: saved a meal through the BFF, stopped and restarted the backend, queried the week through the BFF | Meal on the same date after restart in all three; 2026 · Week 53 shown, six other days empty |
| E01-REQ-13 live recipe detail by @id | `backend/src/catalogue/catalogue.ts`, `routes.ts` GET `/v1/recipes/:id`; `RecipeDetailScreen.tsx` | backend `routes.test.ts` "stores the recipe @id only; recipe detail is read from the catalogue"; jest "REQ-13: opening a planned meal shows live recipe detail"; live GraphQL `recipe(id)` | Name, category, yield, ingredients, steps shown; planned meal carries only `id`, `date`, `recipeId` |
| E01-REQ-13 unavailable recipe | `RecipeDetailScreen.tsx`, `backend-client.ts` (404 -> null) | jest "a planned meal whose recipe left the catalogue ... isn't available"; backend 404 envelope test; live `recipe(id:"urn:gone")` | "This recipe isn't available" with Back; `null` from the BFF |
| INV-5 no false saves (story binding) | unchanged from story 1 | story 1 jest "a failed save ..." still green | Pass |
| OKR-2 (find a day's meal within 30 s) | n/a | NOT VERIFIED | Needs a moderated retrieval task |
| OKR-3 baseline | n/a | NOT VERIFIED | Needs the two-week pilot |
| Story verify line (quit, relaunch, same day, live detail) | all | Jest remount + live backend restart cover the data path | NOT VERIFIED as a physical quit and relaunch of the app on the simulator (could not drive taps) |

## Checks run (fresh, after the last edit)

- `backend`: `npm test` 23 pass / 0 fail; `npm run typecheck` ok.
- `bff`: `npm test` 8 pass / 0 fail; `npm run typecheck` ok.
- `mobile-app`: `npx jest` 21 pass / 0 fail; `npx tsc --noEmit` ok; eslint 0 errors.
- NOT VERIFIED: simulator tap-through, Android, physical device, date chip styling against `EXPERIENCE.md`.

## Review

Level `medium`, one fresh reviewer on the default session model (focused diff). Verdict: no defects. Coverage gap: the reviewer judged the requirements from the brief and tests and did not open the epic spec or `EXPERIENCE.md` itself.
