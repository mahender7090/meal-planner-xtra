---
tracker_id: ""
id: 9
type: story
title: "US-09 English screens, Dutch recipes"
parent: "epic-plan-and-propose"
covers: ["REQ-4.4"]
okrs: []
invariants: ["INV-19"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-09 English screens, Dutch recipes

## Description

As Xtra app user (planner), I get screen text in English while recipe names and content stay as in the Dutch catalogue, so that the app is consistent and the recipes are not altered. Priority in the workbook: Should have.

## Requirements

- **REQ-4.4 — Language:** The system shall show screen text in English and recipe names and content as in the Dutch catalogue.

## Invariants & Boundaries

- Binding invariants: `INV-19` (Brief working rules)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-18 (REQ-4.4) | Language | Screen labels are in English, and recipe names, ingredients and steps are shown unchanged in Dutch. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-18: Screen labels are in English, and recipe names, ingredients and steps are shown unchanged in Dutch.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-18: The screen is in English and the recipe stays in Dutch

- **Type:** Happy path
- **Priority:** Should have
- **Status:** Ready
- **Test data:** Pompoenrisotto met pecorino (libelle-lekker-1991); its file in initiative-store/exercise/data/recipes
- **Notes:** Ready for a tester. The developer did these steps on the screens on 2026-12-29 with success. The name, the ingredients and the steps on the screen were the same as in the recipe file.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Tuesday 5 January 2027
When I open this planned meal
Then the labels are in English, for example Meal time, Portions, Ingredients and Preparation
And the name, the ingredients and the preparation steps are in Dutch, exactly as in the recipe file
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-09)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-first-screens.md
- result — initiative-store/spec-first-screens-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
