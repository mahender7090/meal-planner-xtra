---
title: "US-08 Recipe details of a planned meal, backend part: result"
ticket: ""
source: "spec-us-08-recipe-details-backend.md"
status: built
interactive: true
review: "medium"
baseline_revision: "ca66ea6f39d1837e1782ddeae3a956150a4aee29"
---

# US-08 Recipe details of a planned meal, backend part: result

The user app can get the details of the recipe of a planned meal: name, category, yield, ingredients, preparation steps and source. The details come from the catalogue at each request. The screens are not built, because they wait for the UX design. How to run the backend and the calls: [backend/README.md](../backend/README.md).

**For the screens:** the week view gives a `recipeId` for each meal. Use it in `GET /api/recipes/{recipeId}`, and encode it with `encodeURIComponent`.

## Verification & AC Proof

All tests ran with `npm test` (97 passed) and `npm run typecheck` (no errors) on Node 26.5.0, after the last change of the code. "Live" means that the three programs ran with `npm start`. The tests are in `bff/test/recipe-details.test.ts`, unless the table names another file.

| ID | Implementation | Test or command | Result |
|---|---|---|---|
| REQ-01 | `bff/src/app.ts`, `bff/src/recipe-details.ts` | The risotto, and all 11 recipes compared with their files. Live | Pass |
| REQ-02 | `bff/src/recipe-details.ts` | All 11 recipes, and a recipe with its steps in the wrong order | Pass |
| REQ-03 | `bff/src/recipe-details.ts` | All 11 recipes. Live | Pass |
| REQ-04 | `bff/src/app.ts` | An unknown recipe, the pending buche and an id that looks like a path: status 404. Live for an unknown recipe | Pass |
| REQ-05 | `bff/src/app.ts` | Catalogue stopped: status 503. `week-view.test.ts`: the week stays visible | Pass |
| REQ-06 | `backend/mocks/src/app.ts` | `mocks.test.ts`: a known and an unknown recipe | Pass |
| REQ-07 | `backend/README.md` | Read the file | Pass |
| INV-1 | `bff/src/app.ts` | The catalogue changes between two requests. `planning.test.ts`: the stored row has only the recipe `@id` | Pass |
| INV-2 | `bff/src/recipe-details.ts` | All 11 recipes compared with their files | Pass |
| INV-3 | `bff/src/recipe-details.ts` | Code review: the source is only text | Pass |
| AC-MP-15 | See REQ-01 | API only | Screen: NOT VERIFIED |
| AC-MP-16 | See REQ-01 and REQ-02 | API only | Screen: NOT VERIFIED |
| AC-MP-17 | See INV-1 | API and database | Pass |

**NOT VERIFIED:** the tests did not run on Node 22.13, the oldest version that design D15 permits.

## Review

- **Level:** medium, with one independent reviewer. No coverage gaps.
- **Finding, fixed (with a test that failed before the fix):** when only the catalogue was down, the message said that the whole meal planner was not available. The two recipe calls now say "The recipes are not available now."
- **Rejected findings:** none.
- **Not done:** the extra Copilot review. The monthly quota was used up earlier on 2026-12-29.
- **For later, with a real catalogue:** an answer without JSON counts as "not available". If the real service gives status 404 without content, the BFF must be adapted.
