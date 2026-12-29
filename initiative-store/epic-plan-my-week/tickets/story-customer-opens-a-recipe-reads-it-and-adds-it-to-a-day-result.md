---
title: "Customer opens a recipe, reads it and adds it to a day (S2)"
ticket: "story-customer-opens-a-recipe-reads-it-and-adds-it-to-a-day"
status: built
interactive: true
review: "none (not executed; see Review)"
baseline_revision: "52e964875c8f8a32cff9bbaa80c94a113c298426"
---

# Result: Customer opens a recipe, reads it and adds it to a day

Built in `mobile-app/` on the S1 code: a recipe screen opened from the recipe list or from a planned meal, with the Add-to-plan bar (day chips and "Add to plan"). Recipe content is read from the bundled catalogue each time the screen opens and is never copied into the plan (AD-8). Screens follow `mockups/plan-my-week-screens.html`, screens 8 and 9.

## Verification & AC Proof

Command for all rows: `cd mobile-app && npx jest` → 5 suites, 102 tests passed. Type check: `npx tsc --noEmit` → exit 0. All checks below ran as component or unit tests against a fake disk. **No live app check was run for this story**, although the story's table asks for one.

| ID | Implementation | Executed Test | Observed Result |
| --- | --- | --- | --- |
| REQ-12 (from list) | `src/ui/RecipeScreen.tsx`, `src/ui/RecipesScreen.tsx` | `PlannerApp.test.tsx` "opens a recipe from the list and shows name, category, yield, ingredients and steps" | Passed: name, "Hoofdgerecht · 4 personen", both headings, first ingredient and first step shown. Counts (13 ingredients, 3 steps) are not asserted; the test reads them from the catalogue |
| REQ-12 (from week) | `src/ui/WeekScreen.tsx`, `src/ui/PlannerApp.tsx` | "opens from a planned meal with that meal's day preselected…" | Passed: screen opens, Tue 5 Jan marked already planned and selected |
| REQ-12 (read fails) | `src/ui/RecipeScreen.tsx` | "shows an error and no add button when the recipe cannot be read, and keeps the plan" (unknown `recipeId` in storage) | Passed: message and Try again shown; no chips, no Add to plan; stored plan unchanged. Uses the real catalogue with an unknown id, not a fake catalogue |
| REQ-13 | `src/strings.ts` (`recipeMeta`) | "has no control to change the number of persons"; yield text in the first row | Passed for "4 personen". "25 stuks" is NOT checked on screen |
| INV-5 | `src/ui/RecipeScreen.tsx` (`recipe-source` is a plain `Text`) | "shows the source as plain text that cannot be pressed" | Passed: no `onPress` on the element. There is no network or link code in the app, but no test spies on fetch or Linking |
| REQ-04 (preselect) | `src/ui/PlannerApp.tsx` routes carry the date | the two opening tests above | Passed |
| REQ-04 (add Thu 7 Jan) | `src/ui/RecipeScreen.tsx`, `src/planner/planner.ts` | "adds the recipe to another day of the week from the recipe screen" | Passed: toast "Added to Thursday 7 Jan"; stored `{id, 2027-01-07, recipeId}`; meal on Thursday after going back |
| REQ-06 | `src/planner/planner.ts` | `planner.test.ts` (S1) | Passed at the save step. The screen only offers days of the shown week, so the message cannot be reached through the UI; not tested there |
| REQ-10 | `src/ui/useAddMeal.ts` | "shows the problem message when the save fails, and leaves the plan unchanged" | Passed |

## Rulings

- Ruling: the recipe image is the mint placeholder tile; the catalogue has no images (story note).
- Ruling: category chips and meta follow the mockup, `"<category> · <yield>"`. The UX spine and the mockup differ on the demo-week label (`4 – 10 Jan 2027` against `4 – 10 Jan`); the build follows the mockup at the user's instruction - cost if wrong: one string in `src/strings.ts`.
- Ruling: the "Ingrediënten" and "Bereiding" headings are Dutch, as in the mockup, although the screen text is otherwise English.

## Review

Executed level: none. No independent review ran. Coverage gap: all code for this story.

## Not done

- Live app check on a simulator or device (all REQ-12, REQ-13, INV-5 and REQ-04 rows).
- The "25 stuks" yield on screen and the 13 / 3 counts for `libelle-lekker-1991`.
- A spy that proves no network or link call is made.
- `tickets.toml` was not changed.
