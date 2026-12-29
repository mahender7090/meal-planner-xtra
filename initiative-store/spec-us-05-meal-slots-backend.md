---
title: "US-05 Meal slots and several meals on one day, backend part"
source: "User story US-05 in the requirements workbook (REQ-2.4 to REQ-2.7; AC-MP-10, AC-MP-11, AC-MP-67 to AC-MP-70)"
status: draft
created: "2026-12-29"
references:
  - spec-us-03-add-meal-backend.md
  - spec-us-03-add-meal-backend-result.md
  - "initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"
  - initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - initiative-collaborative-meal-planner/handoff-to-john-open-questions.md
---

# US-05 Meal slots and several meals on one day, backend part

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

The PM decided on 2026-12-29 that every planned meal has a meal slot: breakfast, lunch or dinner (PRD INV-28, and the new text of PRD INV-23). The backend of US-01 and US-03 has no slots. This spec adds them.

- **INV-1:** Every planned meal shall have exactly one slot: `breakfast`, `lunch` or `dinner`.
- **INV-2:** A plan shall never hold the same recipe twice in the same slot of the same day. The database itself shall refuse this, so that two requests at the same time cannot break the rule.
- **INV-3:** IF an attempt to add a meal fails, THEN the system shall leave the saved plan unchanged.

**Out of scope**

- The screens (wait for UX).
- Moving a meal to another slot or day, and removing a meal (US-10).

**Must not change:** the recipe list, the other checks of US-03 and US-04, and the files in `exercise/`.

## Requirements

**Add a meal (`PUT /api/weeks/{week}/meals/{mealId}`)**

The content of the request gets one more field: `slot`.

- **REQ-01:** WHEN the user app adds a valid meal with a slot, the system shall save the meal in that slot and shall return the slot with the saved meal.
- **REQ-02:** IF the slot is missing or is not one of the three slots, THEN the system shall save nothing and shall return status 400 with a message that names the three slots.
- **REQ-03:** IF the same recipe is already in the same slot of the same day, under another meal id, THEN the system shall save nothing and shall return status 409 with a message that names this reason.
- **REQ-04:** WHEN the user adds the same recipe to another slot of the same day, or to another day, the system shall save a separate meal with its own id.
- **REQ-05:** The system shall accept several different recipes in one slot.
- **REQ-06:** WHEN the user app sends the same meal id again with the same content, the system shall keep one meal and shall return that meal. The slot is now part of this content: the same id with another slot gives status 409.

REQ-03 and REQ-04 replace REQ-06 and the second product decision in [spec-us-03-add-meal-backend.md](spec-us-03-add-meal-backend.md).

**Week view (`GET /api/weeks/{week}`)**

- **REQ-07:** The week view shall group the meals of each day by slot. Each day shall always have the three slots, in the order breakfast, lunch, dinner. A slot without meals has an empty list. The meals in a slot are in the order in which they were added.

The new form of one day, in which `slots` replaces the list `meals`:

```json
{
  "date": "2027-01-05",
  "slots": [
    { "slot": "breakfast", "meals": [] },
    { "slot": "lunch", "meals": [] },
    { "slot": "dinner", "meals": [{ "id": "…", "recipeId": "…", "recipeName": "Pompoenrisotto met pecorino", "state": "chosen" }] }
  ]
}
```

No screen uses the old form yet, so this change breaks nothing.

**Database files from before this change**

- **REQ-08:** IF the database file was made before the slots existed, THEN the planning service shall not start, and shall show a message that tells the developer which file to delete. The service shall not delete the file itself and shall not guess a slot for the old meals.

## Verification

| Proves | How |
|---|---|
| REQ-01, REQ-07 | API test: add a meal to dinner, then read the week. Each day has the three slots in the correct order (PO AC-MP-67) |
| REQ-02, INV-1 | API tests with no slot, `brunch`, `Dinner` and a list. The plan stays the same |
| REQ-03, INV-2 | API tests: the same recipe in the same slot with a new id, one after the other and at the same time. One meal stays (PO AC-MP-69) |
| REQ-04 | API tests: the same recipe at breakfast and lunch of one day, and on Tuesday and Thursday (PO AC-MP-10, AC-MP-68) |
| REQ-05 | API test: a starter, a main and a dessert at one dinner (PO AC-MP-11) |
| REQ-06 | API tests: the same call twice, and the same id with another slot (PO AC-MP-70) |
| REQ-08 | Test with a database file that has the old form |
| INV-3, US-01 to US-04 | The existing tests, with a slot added |
| All | Live check: `npm start`, add meals, restart, and read the week again |

## After the build

The seven shared test scripts in the workbook get a slot where they add a meal, and the test cases of US-05 get a script. This happens after the PO has shared the update of the workbook for PRD INV-28, because two people cannot change the workbook at the same time.
