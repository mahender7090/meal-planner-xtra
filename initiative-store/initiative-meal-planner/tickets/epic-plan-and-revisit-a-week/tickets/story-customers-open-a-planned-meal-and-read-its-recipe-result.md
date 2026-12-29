---
title: "Customers open a planned meal and read its recipe"
ticket: 2
status: done
interactive: true
review: "medium (shared with story 1)"
baseline_revision: "f82bf25a2942e507be2f670024a04282f25b22c6"
---

# Result: story 2, open a planned meal and read its recipe

The screen and catalogue reader were written with story 1 because both use the same week and sheet code ([story 1 result](story-customers-plan-meals-in-a-week-and-see-them-after-a-restart-result.md)). This pass added the proof for story 2 and one test seam: `serve.py` accepts `MEALPLANNER_CATALOGUE` to read recipes from another folder, so a test can edit a recipe without touching the real catalogue.

## Verification & AC Proof

Commands (Node needs `export ASDF_NODEJS_VERSION=24.18.0` on this machine), all run fresh after the last edit:
- `cd mobile-app && node --test "tests/unit/*.test.js"` → 56 pass, 0 fail ([results](../../../../../mobile-app/tests/results/unit-test-results.md))
- `node tests/e2e/story2.mjs` → 11 pass, 0 fail ([output](../../../../../mobile-app/tests/results/e2e-story2-output.txt))
- `node tests/e2e/run.mjs` (story 1 regression) → 28 pass, 0 fail

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| E01-REQ-11 Open a planned meal | `src/view.js:85` (detailView), `src/catalogue.js:4`, `src/main.js` (lookup by recipe id at open) | unit `recipe-details.test.js`: all 11 recipes show name, category, yield, every ingredient and step, ingredients before steps; e2e `story2.mjs`: all 11 planned meals open and their ingredient and step lists equal their files exactly | Pass. Risotto shows "Hoofdgerecht", "4 personen", 13 ingredients, 3 steps, "Planned for Tuesday 5 Jan" |
| E01-REQ-11 read at display time | `src/main.js` (recipes loaded from the catalogue on each page load, never from the plan) | e2e: edit the risotto file (first ingredient, yield 6 personen), reload, reopen | Edited ingredient and "6 personen" shown; old text gone |
| E01-REQ-11 failure path | `src/view.js:85` (recipe null branch) | unit; e2e: delete a recipe file, reload, open its meal | "We couldn't load this recipe." and a Back button; the meal stays in the week (11 meals) |
| E01-REQ-12 Source as text | `src/view.js:85` | unit: all 11 sources are plain text, no `<a>`, `href` or `src`; e2e: no `a` or `href` in the sheet, no network request to `libelle-lekker` | Pass |
| E01-REQ-13 Nothing copied | `src/planner.js:48`, `src/store.js` | unit: plan all 11 recipes, storage holds only `id`, `date`, `recipeId`, and no name, ingredient, step or source text; e2e: same on the real browser storage, and the stored plan is byte-for-byte unchanged by the recipe edit | Pass |
| INV-7 Reference, not copy | as E01-REQ-13 | as above | Pass |
| INV-8 No outbound fetch | as E01-REQ-12 | as above | Pass |
| OKR-2 | not instrumented (measured by observing people, per the epic) | — | NOT VERIFIED (out of scope here) |

Test sanity: three deliberate breaks (steps not shown, source rendered as a link, recipe name copied into the plan) each made 2 or 3 tests fail; code restored, all pass. The first run of `story2.mjs` had two wrong checks of mine (a count of 20 where the risotto shows 19 Dutch fragments, and a pattern that matched the recipe id itself); I corrected the checks, not the app.

## Rulings

- Ruling: the "edit a recipe, reopen" check runs against a temporary copy of the catalogue, not the real files. Why: the real catalogue is read-only fixtures. Cost if wrong: none for the product.

## Review

Level: medium. The production code for story 2 is the same code the independent reviewer read for story 1 (it judged it against the EXPERIENCE.md rows for Recipe details and found no defect there; its focus, scroll, storage, two-tab and inert findings were fixed in story 1). The only new non-test change here is the `MEALPLANNER_CATALOGUE` line in `serve.py`, which I read myself; I did not launch a second reviewer for it. Coverage gap: none beyond story 1's (no screen-reader run, no phone-size run).
