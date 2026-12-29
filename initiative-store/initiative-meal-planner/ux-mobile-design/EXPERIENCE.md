---
title: "Meal Planner — Mobile Experience"
template: experience-md
status: draft
created: "2026-12-29"
owner: Rajwinder Singh (UX Designer, team Unkbuut)
epic: E01 Weekly Planner (E02 screens sketched only)
sources: ["../prd-meal-planner/prd-meal-planner.md", "../../exercise/05-customer-journey.md"]
---

# Experience — Plan My Week (mobile)

Serves UJ-1 for the one simulated customer. Covers CAP-1 to CAP-4 (E01). CAP-5 (E02) is shown as a placeholder so the layout does not need rework later.

## Navigation map

```mermaid
flowchart LR
  W[Week] -->|tap empty day or Add meal| R[Recipes]
  R -->|tap recipe| S[Add-to-day sheet]
  S -->|Add| W
  W -->|tap planned meal| D[Recipe detail]
  R -->|tap recipe info| D
  D -->|back| W
```

Two tabs: **Week** (home, opens on the week containing today) and **Recipes**.

## Screens

### 1. Week (R1, journey: See the week)
- Header shows year, ISO week number and date range. Previous/next buttons step one week; the 4 Jan 2027 demo week is reached by stepping, never hard-coded. Turn-of-year: 1–3 Jan 2027 display as "2026 · Week 53".
- Seven day rows Mon–Sun. Each shows the planned meals, or "Nothing planned · tap to add".
- "Add meal" FAB opens Recipes with no day preselected; tapping an empty day opens Recipes with that day preselected.
- Tapping a planned meal opens Recipe detail.

### 2. Recipes (R2, journey: Choose a meal)
- Scrollable list of the 11 catalogue recipes with category chips. No search in the first slice (11 items).
- Tapping a row opens the Add-to-day sheet. A secondary "View recipe" link on the row opens detail first, for customers who want to check before choosing.

### 3. Add-to-day sheet (R2, journey: Save it)
- Shows the chosen recipe, a 7-chip day selector for the open week, and one button "Add to <Day>". Preselected if the customer came from an empty day.
- On success: sheet closes, the Week screen scrolls to that day, the new meal is highlighted for 2 s and a toast says "Added to Tuesday 5 Jan ✓". This answers "was it saved and where does it appear?"
- Button is disabled while saving, so a double tap cannot create a duplicate (covers OQ-3 at the interface level; behaviour decision stays with the Analyst).

### 4. Recipe detail (R5, journey: Check the recipe)
- Name, category, yield ("4 persons"), ingredients list, numbered steps. Read live from the catalogue by `@id`.
- Opened from a planned meal it shows the planned date chip; opened from Recipes it offers "Add to day". (E02 will add Move and Remove in an overflow menu here; not built now.)

### 5. Return later (R3)
No dedicated screen. On reopen, including after a full restart, the app lands on the current week with the saved meals on the same days. A brief skeleton shows while the plan loads.

## States

| Screen | Empty | Loading | Error | Other |
|---|---|---|---|---|
| Week | Every day shows the empty prompt; neutral hint at top "Tap a day to plan a meal". Not an error | Skeleton day rows | "Couldn't load your plan. Try again" with Retry; nothing shown as planned | Past week: meals visible, add still allowed (open question, see below) |
| Recipes | n/a (bundled) | n/a | "Recipes couldn't be loaded" + Retry | |
| Add sheet | Button disabled until a day is chosen (when none preselected) | Button shows spinner, disabled | "Couldn't save. Your plan hasn't changed." Sheet stays open, Try again. The meal is not shown on the Week (INV-5) | Invalid recipe reference: "This recipe isn't available any more." Nothing saved (INV-2) |
| Detail | n/a | Skeleton | "This recipe isn't available" with back button, if the planned meal's recipe id cannot be found | |

Permissions: none needed (no camera, location, notifications, login).

## Rules that shape the UI

- Day chips only offer the 7 days of the open week, so INV-1 cannot be violated from the UI; the engine must still reject it.
- A planned meal is its own entry (INV-4): the same recipe on two days shows as two cards.
- Failed save never leaves a ghost card (INV-5).
- Layout allows more than one meal per day (cards stack inside the day row). **Assumption until OQ-1 is answered by the Analyst.** If the answer is one per day, the day row simply holds one card and the sheet warns before replacing.

## Accessibility baseline (opt-in standard not requested; these are low-cost defaults)

- 48 dp targets, text scales to 200%, screen-reader label per day row ("Monday 4 January, Pompoenrisotto met pecorino, Hoofdgerecht, 4 persons" or "Monday 4 January, nothing planned"), toasts announced to screen readers, nothing conveyed by colour alone.

## Open questions for the team

1. OQ-1/OQ-2/OQ-3 (Analyst): several meals per day, same recipe twice per day, double-save. The design above is built to work for any answer.
2. Past weeks: allow adding meals to dates already gone? Suggested: allow (it is a simulated customer, nothing blocks it), PO to confirm.
3. Framework (Architect): Flutter, React Native or Capacitor. Tokens are neutral. Pure web view needs a check that the locked-down laptop can run the emulator/simulator for the demo.
4. E02 gesture: Move/Remove by overflow menu (proposed) vs swipe actions; decide when E02 is written.
