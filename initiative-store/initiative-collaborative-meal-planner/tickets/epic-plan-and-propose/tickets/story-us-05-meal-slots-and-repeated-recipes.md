---
tracker_id: ""
id: 5
type: story
title: "US-05 Meal slots and repeated recipes"
parent: "epic-plan-and-propose"
covers: ["REQ-2.4", "REQ-2.5", "REQ-2.6", "REQ-2.7"]
okrs: []
invariants: ["INV-10", "INV-13", "INV-23", "INV-28"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-05 Meal slots and repeated recipes

## Description

As Xtra app user (planner), I want to plan the same recipe on different days, or on the same day in different meal slots but not twice in the same slot, to put every meal in a slot (breakfast, lunch or dinner), and to put several different recipes in one slot, so that I can repeat a meal I like and plan a starter, a main and a dessert. Priority in the workbook: Must have.

## Requirements

- **REQ-2.4 — Repeat on other days:** The system shall allow the same recipe on different days, each planned meal keeping its own identity.
- **REQ-2.5 — Several meals a day:** The system shall allow several meals on one day.
- **REQ-2.6 — Meal slots:** The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), and shall allow several different recipes in one slot.
- **REQ-2.7 — Same recipe, different slots:** The system shall allow the same recipe twice on one day only in different meal slots.

## Invariants & Boundaries

- Binding invariants: `INV-10` (Repeat recipes)
- `INV-13` (Several meals per day)
- `INV-23` (Same recipe twice)
- `INV-28` (Meal slots)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-10 (REQ-2.4) | Plan several meals | The same recipe can be planned on Tuesday and on Thursday of one week; the week view shows two separate planned meals, each with its own identity, and the recipe record is unchanged. | Automated test at the public interface, or live app check with demo data |
| TC-MP-11 (REQ-2.5) | Plan several meals | One day can hold several meals, for example a starter, a main and a dessert, and the week view lists all of them on that day. | Automated test at the public interface, or live app check with demo data |
| TC-MP-67 (REQ-2.6) | Meal slots | Each planned meal belongs to one of three meal slots of its day (breakfast, lunch or dinner), and the week view shows a day's meals grouped by slot. | Automated test at the public interface, or live app check with demo data |
| TC-MP-68 (REQ-2.7) | Meal slots | The same recipe (for example Pompoenrisotto met pecorino) can be planned on the same day in two different meal slots, for example breakfast and lunch, and the week view shows two separate planned meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-69 (REQ-2.7) | Meal slots | Adding the same recipe twice to the same meal slot of the same day saves nothing, tells the user, and leaves one entry. | Automated test at the public interface, or live app check with demo data |
| TC-MP-70 (REQ-2.7) | Meal slots | Pressing Save twice on the same meal creates no second entry. | Automated test at the public interface, or live app check with demo data |
| TC-MP-74 (REQ-2.6) | Meal slots | A meal cannot be saved without a slot: the user must choose breakfast, lunch or dinner, and the add-meal screen offers exactly these three slots. | Automated test at the public interface, or live app check with demo data |
| TC-MP-75 (REQ-2.6) | Meal slots | One slot can hold several different recipes, for example a dinner with a starter, a main and a dessert, and the week view shows all of them under that slot. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-10: The same recipe can be planned on Tuesday and on Thursday of one week; the week view shows two separate planned meals, each with its own identity, and the recipe record is unchanged. AC-MP-11: One day can hold several meals, for example a starter, a main and a dessert, and the week view lists all of them on that day. AC-MP-67: Each planned meal belongs to one of three meal slots of its day (breakfast, lunch or dinner), and the week view shows a day's meals grouped by slot. AC-MP-68: The same recipe (for example Pompoenrisotto met pecorino) can be planned on the same day in two different meal slots, for example breakfast and lunch, and the week view shows two separate planned meals. AC-MP-69: Adding the same recipe twice to the same meal slot of the same day saves nothing, tells the user, and leaves one entry. AC-MP-70: Pressing Save twice on the same meal creates no second entry. AC-MP-74: A meal cannot be saved without a slot: the user must choose breakfast, lunch or dinner, and the add-meal screen offers exactly these three slots. AC-MP-75: One slot can hold several different recipes, for example a dinner with a starter, a main and a dessert, and the week view shows all of them under that slot.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-10: The same recipe on two days gives two meals

- **Type:** Alternative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts. No test compares the catalogue recipe before and after, but the plan stores only the @id of the recipe (backend/planning/test/planning.test.ts).

```gherkin
Given week 2027-W01 has no planned meals
When I add Pompoenrisotto met pecorino to dinner on Tuesday 5 January 2027
And I add Pompoenrisotto met pecorino to dinner on Thursday 7 January 2027
Then Tuesday 5 January lists Pompoenrisotto met pecorino under dinner
And Thursday 7 January lists Pompoenrisotto met pecorino under dinner
And these are two separate planned meals
And the recipe in the catalogue is unchanged
```

### TC-MP-11: One day holds several meals

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Camembertkroketjes (libelle-lekker-90338); Pompoenrisotto met pecorino (libelle-lekker-1991); Marmercake met chocoladeglazuur (libelle-lekker-14473)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given week 2027-W01 has no planned meals
When I add Camembertkroketjes to dinner on Tuesday 5 January 2027
And I add Pompoenrisotto met pecorino to dinner on Tuesday 5 January 2027
And I add Marmercake met chocoladeglazuur to dinner on Tuesday 5 January 2027
Then Tuesday 5 January lists all three meals
And the other six days are shown as empty days
```

### TC-MP-67: The week view groups the meals of a day by slot

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Camembertkroketjes (libelle-lekker-90338)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/week-view.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for breakfast on Tuesday 5 January 2027
And Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
And Camembertkroketjes is planned for dinner on Tuesday 5 January 2027
When I open week 2027-W01
Then Tuesday 5 January shows the slots breakfast, lunch and dinner, in this order
And breakfast lists Pompoenrisotto met pecorino
And lunch is shown as empty
And dinner lists Pompoenrisotto met pecorino and Camembertkroketjes
```

### TC-MP-68: The same recipe in two slots of one day gives two meals

- **Type:** Alternative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given week 2027-W01 has no planned meals
When I add Pompoenrisotto met pecorino to breakfast on Tuesday 5 January 2027
And I add Pompoenrisotto met pecorino to lunch on Tuesday 5 January 2027
Then Tuesday 5 January lists Pompoenrisotto met pecorino under breakfast
And Tuesday 5 January lists Pompoenrisotto met pecorino under lunch
And these are two separate planned meals
```

### TC-MP-69: The same recipe twice in one slot is refused

- **Type:** Negative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
When I start a new meal
And I add Pompoenrisotto met pecorino to dinner on Tuesday 5 January 2027
Then the new meal is not saved
And I see a message that this recipe is already planned for dinner on this day
And dinner on Tuesday 5 January lists Pompoenrisotto met pecorino only one time
```

### TC-MP-70: Pressing Save twice creates one meal

- **Type:** Edge
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts. The screen must send the same meal id for both presses.

```gherkin
Given week 2027-W01 is open
And I choose Pompoenrisotto met pecorino for dinner on Tuesday 5 January 2027
When I press Save two times, one directly after the other
Then the meal is saved
And dinner on Tuesday 5 January lists Pompoenrisotto met pecorino only one time
And I see no error message
```

### TC-MP-74: A meal without a slot is refused

- **Type:** Negative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts. The three choices on the screen are not tested.

```gherkin
Given week 2027-W01 has no planned meals
And the screen to add a meal is open
Then the screen offers exactly three slots: breakfast, lunch and dinner
When I choose Pompoenrisotto met pecorino for Tuesday 5 January 2027
And I do not choose a slot
And I try to save the meal
Then the meal is not saved
And I see a message that I must choose breakfast, lunch or dinner
And the week still has no planned meals
```

### TC-MP-75: One dinner holds a starter, a main and a dessert

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Empty week 2027-W01; Camembertkroketjes (libelle-lekker-90338); Pompoenrisotto met pecorino (libelle-lekker-1991); Marmercake met chocoladeglazuur (libelle-lekker-14473)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/add-meal.test.ts.

```gherkin
Given week 2027-W01 has no planned meals
When I add Camembertkroketjes to dinner on Tuesday 5 January 2027
And I add Pompoenrisotto met pecorino to dinner on Tuesday 5 January 2027
And I add Marmercake met chocoladeglazuur to dinner on Tuesday 5 January 2027
Then dinner on Tuesday 5 January lists all three recipes
And breakfast and lunch on Tuesday 5 January are shown as empty
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-05)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-05-meal-slots-backend.md
- result — initiative-store/spec-us-05-meal-slots-backend-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answer to the UX team (UX-Q1): meal timings do not change. The slots (breakfast, lunch, dinner, INV-28) are chosen after the user picks a day, and stay separate from the recipe course filter chips on the add-meal screen. A dinner can hold a voorgerecht, hoofdgerecht and dessert. Status and approval unchanged.
