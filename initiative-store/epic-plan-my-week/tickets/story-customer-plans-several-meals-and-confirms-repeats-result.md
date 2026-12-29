---
title: "Customer plans several meals and confirms repeats (S3)"
ticket: "story-customer-plans-several-meals-and-confirms-repeats"
status: built
interactive: true
review: "none (not executed; see Review)"
baseline_revision: "52e964875c8f8a32cff9bbaa80c94a113c298426"
---

# Result: Customer plans several meals and confirms repeats

Built in `mobile-app/`: adding a recipe that is already planned on that day asks first ("Already planned": Cancel / Add again), from both the recipe list and the recipe screen. The check runs inside the single write queue (AD-6), so quick double taps cannot save a repeat unasked. Screen follows mockup screen 7.

## Verification & AC Proof

Command: `cd mobile-app && npx jest` → 5 suites, 102 tests passed; `npx tsc --noEmit` → exit 0. All rows ran as component or unit tests against a fake disk. **No live app check was run for this story.**

| ID | Implementation | Executed Test | Observed Result |
| --- | --- | --- | --- |
| REQ-08 (asks) | `src/store/planStore.ts` (`unlessDuplicate`), `src/planner/planner.ts`, `src/ui/useAddMeal.ts` | `PlannerApp.test.tsx` "asks before adding a recipe that is already planned on that day"; `planner.test.ts` REQ-08 | Passed: dialog text, Cancel and Add again buttons |
| REQ-08 (no question) | same | "does not ask for a different recipe on a day that holds another one"; `planner.test.ts` "…the same recipe on Wed 6 Jan, saves without a question" | Passed. The Wed 6 Jan case is checked in the planner test, not on screen |
| REQ-08 (recipe screen) | `src/ui/RecipeScreen.tsx` | "asks from the recipe screen too" | Passed |
| REQ-08 (double tap, repeat) | `planStore.ts` queue | `planStore.test.ts` and `planner.test.ts` (delayed write) | Passed. Not repeated on screen |
| REQ-08 (double tap, new recipe) | `planStore.ts` queue; `useAddMeal.ts` (`repeatRef`) | "asks once, and saves once, when a new recipe is tapped twice before the first save finishes" (held write) | Passed: one meal saved, one dialog. A deliberate removal of the in-queue check made 25 tests fail across the three suites |
| REQ-09 (Add again) | `useAddMeal.ts` (`confirmRepeat`) | "saves a second meal on Add again" | Passed: toast; two records with the same date and recipe and different ids |
| REQ-09 (Cancel, outside tap) | `src/ui/components.tsx` (`Overlay`) | "leaves the plan unchanged on Cancel"; "…when the customer taps outside the dialog" | Passed. The system Back button is NOT tested |
| REQ-09 (failure) | `useAddMeal.ts` | "shows the problem message and saves nothing when Add again fails" | Passed |
| REQ-16 (OKR-1) | n/a (observed task) | none | NOT VERIFIED: needs first-time testers |

## Rulings

- Ruling: one `Overlay` modal switches between sheet and dialog content, so no modal opens on top of another - cost if wrong: none seen; the closing animation is not smooth between steps.
- Ruling: `onPress` handlers return nothing (`void add.request(...)`), so a held write does not block the tap in tests or in the app.

## Review

Executed level: none. No independent review ran. Coverage gap: all code for this story.

## Not done

- Live app check for every row above, and the Android and device checks.
- The system Back button as an acting Cancel.
- REQ-16.
- `tickets.toml` was not changed.
