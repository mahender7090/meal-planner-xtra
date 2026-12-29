---
title: "US-08 Recipe details of a planned meal, backend part"
source: "User story US-08 in the requirements workbook (REQ-4.1 to REQ-4.3; AC-MP-15 to AC-MP-17)"
status: draft
created: "2026-12-29"
references:
  - spec-us-03-add-meal-backend.md
  - spec-us-05-meal-slots-backend.md
  - "initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"
  - solution-design-meal-planner/solution-design-meal-planner.md
  - initiative-collaborative-meal-planner/e01-business-rule-examples.md
  - exercise/02-scope-and-requirements.md
  - exercise/03-information-model.md
---

# US-08 Recipe details of a planned meal, backend part

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

When the user opens a planned meal, the user app needs the details of its recipe. The week view already gives the `@id` of the recipe for each meal. This spec adds one call that gives the details for that `@id`.

- **INV-1:** The system shall read the details from the recipe catalogue at the moment of the request, and shall never store them in the plan (PO REQ-4.3).
- **INV-2:** The system shall return the text of the recipe exactly as it is in the Dutch catalogue (PO REQ-4.4).
- **INV-3:** The system shall never open or follow the link to the source of the recipe.

**Out of scope**

- The screens (wait for UX).
- Amounts for another number of people (E03), and images, because the catalogue has none.
- The recipe names in the week view and the recipe check in the planning service still read the complete list. The architect confirmed this for the exercise (D16).

**Must not change:** the other calls, the database, and the files in `exercise/`.

## Requirements

**Recipe details (BFF, `GET /api/recipes/{recipeId}`)**

- **REQ-01:** WHEN the user app requests a recipe by its `@id`, the BFF shall return the `@id`, the name, the category, the yield, all ingredients and all preparation steps. The yield is text, for example "4 personen" or "25 stuks".
- **REQ-02:** The ingredients shall be in the order of the catalogue. The preparation steps shall be in the order of their `position`.
- **REQ-03:** The BFF shall also return the source of the recipe as text, so that the screen can show it.
- **REQ-04:** IF the recipe is not in the catalogue, THEN the BFF shall return status 404 with a clear English message.
- **REQ-05:** IF the recipe catalogue is not available, THEN the BFF shall return status 503 with a clear English message. The week view stays available, as in US-01.

**Recipe catalogue mock (`GET /recipes/{recipeId}`)**

- **REQ-06:** The mock catalogue shall return one complete recipe by its `@id`, or status 404 when it does not have the recipe. The BFF shall use this call for the details, because the design wants recipes to be read by `@id` (D16).

**README**

- **REQ-07:** `backend/README.md` shall state the lowest Node version on which the tests ran, because the architect asked for this (D16). This is Node 26.5.0 now.

The form of the answer of the BFF:

```json
{
  "id": "urn:xtra:mealplanner:fixture:libelle-lekker-1991",
  "name": "Pompoenrisotto met pecorino",
  "category": "Hoofdgerecht",
  "yield": "4 personen",
  "ingredients": ["300 g arborio- of carnarolirijst", "…"],
  "steps": ["Fruit sjalot en rijst, …", "…"],
  "source": "https://www.libelle-lekker.be/…"
}
```

## Verification

| Proves | How |
|---|---|
| REQ-01, REQ-02 | API test: the risotto has "Hoofdgerecht", "4 personen", 13 ingredients and 3 steps (PO AC-MP-15, AC-MP-16) |
| REQ-01, REQ-02, REQ-03, INV-2 | API test: for all 11 recipes, each text is the same as in the catalogue file |
| REQ-02 | Test with a recipe whose steps are not in order in the file |
| REQ-04 | API tests with an unknown recipe and with the pending buche |
| REQ-05 | API test in which the catalogue is stopped |
| REQ-06 | Tests of the mock: a known recipe and an unknown recipe |
| REQ-07 | Read the README |
| INV-1 | API test: the catalogue changes a recipe after the meal is planned, and the next request shows the new text. The existing test on the stored row (PO AC-MP-17) |
| INV-3 | Code review: no code uses the source as an address |
| All | Live check: `npm start`, add a meal, read the week, and open the recipe of that meal |

## After the build

The test cases AC-MP-15 to AC-MP-17 in the workbook get a test script.
