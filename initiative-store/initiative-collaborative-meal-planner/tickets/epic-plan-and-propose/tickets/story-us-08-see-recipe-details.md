---
tracker_id: ""
id: 8
type: story
title: "US-08 See recipe details"
parent: "epic-plan-and-propose"
covers: ["REQ-4.1", "REQ-4.2", "REQ-4.3"]
okrs: []
invariants: []
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: false
hitl: false
risk: low
---

# US-08 See recipe details

## Description

As Xtra app user (planner), I want to open a planned meal and see the recipe name, category, yield, ingredients and preparation steps, read from the catalogue when shown, so that I know what it takes to cook it. Priority in the workbook: Must have.

## Requirements

- **REQ-4.1 — Recipe summary:** WHEN the planner opens a planned meal, the system shall show the recipe name, category and yield.
- **REQ-4.2 — Ingredients and steps:** WHEN the planner opens a planned meal, the system shall show the ingredients and the preparation steps of the recipe.
- **REQ-4.3 — Read from catalogue:** The system shall read recipe details from the catalogue when they are shown and shall not copy them into the plan.

## Invariants & Boundaries

- Binding invariants: none beyond the epic.
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-15 (REQ-4.1) | Recipe details | Opening a planned meal shows the recipe's name, category and yield exactly as in the catalogue (for Pompoenrisotto met pecorino: Hoofdgerecht, 4 personen). | Automated test at the public interface, or live app check with demo data |
| TC-MP-16 (REQ-4.2) | Recipe details | Opening a planned meal shows all ingredients and all preparation steps of the recipe in order (for Pompoenrisotto met pecorino: 13 ingredients and 3 steps). | Automated test at the public interface, or live app check with demo data |
| TC-MP-17 (REQ-4.3) | Recipe details | The details are read from the catalogue when shown, and the saved plan holds only the recipe @id, with no ingredient list or steps. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-15: Opening a planned meal shows the recipe's name, category and yield exactly as in the catalogue (for Pompoenrisotto met pecorino: Hoofdgerecht, 4 personen). AC-MP-16: Opening a planned meal shows all ingredients and all preparation steps of the recipe in order (for Pompoenrisotto met pecorino: 13 ingredients and 3 steps). AC-MP-17: The details are read from the catalogue when shown, and the saved plan holds only the recipe @id, with no ingredient list or steps.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-15: A planned meal shows the name, category and yield of its recipe

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/recipe-details.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
When I open this planned meal
Then I see the name Pompoenrisotto met pecorino
And I see the category Hoofdgerecht
And I see the yield 4 personen
```

### TC-MP-16: A planned meal shows all ingredients and steps of its recipe

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Pompoenrisotto met pecorino (libelle-lekker-1991)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/recipe-details.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
When I open this planned meal
Then I see 13 ingredients, in the order of the catalogue
And I see 3 preparation steps, in the order of the catalogue
```

### TC-MP-17: Recipe details come from the catalogue and are not saved in the plan

- **Type:** Edge
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Pompoenrisotto met pecorino (libelle-lekker-1991); a test copy of the catalogue, because the exercise files must not change
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/recipe-details.test.ts and backend/planning/test/planning.test.ts. A tester needs a developer to change the test copy and to read the saved plan.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
And the yield of this recipe changes to 6 personen in a test copy of the catalogue
When I open this planned meal
Then I see the yield 6 personen
And the saved plan holds only the @id of the recipe
And the saved plan holds no ingredients and no preparation steps
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-08)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-08-recipe-details-backend.md
- result — initiative-store/spec-us-08-recipe-details-backend-result.md

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
