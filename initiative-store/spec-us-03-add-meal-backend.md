---
title: "US-03 Browse recipes and add a meal, backend part (with US-04)"
source: "User stories US-03 and US-04 in the requirements workbook (REQ-2.1, REQ-2.2, REQ-2.3; AC-MP-06 to AC-MP-09)"
status: draft
created: "2026-12-29"
references:
  - spec-us-01-week-view-backend.md
  - spec-us-01-week-view-backend-result.md
  - "initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"
  - solution-design-meal-planner/solution-design-meal-planner.md
  - exercise/04-business-rules.md
  - exercise/05-customer-journey.md
---

# US-03 Browse recipes and add a meal, backend part (with US-04)

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

The user app needs a list of recipes and a call that adds one recipe to one day. The spec includes US-04 (refuse invalid input), because a call that adds a meal without these checks could store wrong data.

- **INV-1:** The system shall save a planned meal only when its recipe is in the catalogue and its date is in the open week (PRD INV-7, INV-8).
- **INV-2:** The system shall report a meal as saved only after the database has stored it (PRD INV-11).
- **INV-3:** IF an attempt to add a meal fails, THEN the system shall leave the saved plan unchanged.
- **INV-4:** The planning service shall store the `@id` of the recipe and no other recipe data (design K6).

**Out of scope**

- The screens (wait for UX).
- The recipe details (US-08), and moving or removing a meal (US-10).
- Proposed and suggested meals (US-11, US-22). Each meal in this spec has the state "chosen".

**Must not change:** the answers of `GET /api/weeks/{week}` and the files in `exercise/`.

## Requirements

**Recipe list (BFF, `GET /api/recipes`)**

- **REQ-01:** WHEN the user app requests the recipes, the BFF shall return the `@id`, the name and the category of each recipe in the catalogue.
- **REQ-02:** IF the recipe catalogue is not available, THEN the BFF shall return status 503 with a clear English message.

**Add a meal (BFF, `PUT /api/weeks/{week}/meals/{mealId}` with a date and a recipe `@id`)**

The user app makes a new meal id (a UUID) each time the user starts to add a meal. If the user presses Save again for the same attempt, the user app sends the same id.

- **REQ-03:** WHEN the user app adds a valid meal, the system shall save it for the planner with the state "chosen" and shall return the saved meal.
- **REQ-04:** WHEN a meal is saved, the week view shall show it on its date.
- **REQ-05:** WHEN the user app sends the same meal id again with the same week, date and recipe, the system shall keep one meal and shall return that meal.
- **REQ-06:** WHEN the user app sends a new meal id for the same recipe and the same date, the system shall save a second meal.
- **REQ-07:** IF a meal id already belongs to a meal with other content, THEN the system shall save nothing and shall return status 409 with a clear message.
- **REQ-08:** The BFF shall take the planner from the identity mock and shall not accept a planner or a state from the client.

**Invalid input and failures**

- **REQ-09:** The planning service shall check the recipe in the recipe catalogue before it saves a meal.

| ID | IF ... | THEN the system saves nothing and returns |
|---|---|---|
| **REQ-10** | the recipe is not in the catalogue | Status 400, and a message that names this reason |
| **REQ-11** | the date is not in the open week | Status 400, and a message that names the date and the week |
| **REQ-12** | the week, the date or the meal id has a wrong form, or a field is missing | Status 400, and a clear message |
| **REQ-13** | the recipe catalogue is not available | Status 503, and a message that the meal is not saved |
| **REQ-14** | the database cannot store the meal | Status 500, and a message that the meal is not saved |

- **REQ-15:** IF the BFF gets no answer from the planning service, THEN the BFF shall return status 503 with a message that the user must try again. The BFF does not know if the meal was saved, and REQ-05 makes a second try safe.

## Verification

| Proves | How |
|---|---|
| REQ-01 | API test: 11 recipes with name and category, and no Christmas buche (PO AC-MP-06) |
| REQ-03, REQ-04 | API test: add Pompoenrisotto met pecorino on 5 January 2027 in `2027-W01`, then read the week (PO AC-MP-07) |
| REQ-05 to REQ-07 | API tests: the same call twice, two calls at the same time, a new id, and the same id with another date |
| REQ-08 | API test: a planner and a state in the request have no effect |
| REQ-09, REQ-10, INV-1 | API test with an unknown recipe and with the pending buche, then read the week (PO AC-MP-08) |
| REQ-11 | API tests with 3 and 11 January 2027 (refused) and with 4 and 10 January 2027 (accepted) (PO AC-MP-09) |
| REQ-12 | API tests with `2027-1-5`, `2027-02-30`, a date with a time, an empty body and a meal id that is not a UUID |
| REQ-02, REQ-13, REQ-15 | API tests in which one program is stopped |
| REQ-14, INV-2, INV-3 | Test in which another connection locks the database file, then read the week |
| INV-4 | The existing test on the stored row |
| All | Live check: `npm start`, list the recipes, add a meal, restart, and read the week again |

## Decisions for the Product Owner

The PRD does not decide these two points (exercise file 04, questions 2 and 3). This spec uses the proposals below. Suresh must confirm them.

1. **The user presses Save twice for the same meal:** the plan gets one meal (REQ-05).
2. **The user deliberately adds the same recipe to the same day again:** the plan gets a second meal (REQ-06).

The meal id tells the two cases apart. If the answer to point 2 is "not allowed", only REQ-06 changes.
