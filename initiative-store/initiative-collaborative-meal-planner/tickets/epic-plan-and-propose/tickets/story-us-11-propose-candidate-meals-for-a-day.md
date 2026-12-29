---
tracker_id: ""
id: 11
type: story
title: "US-11 Propose candidate meals for a day"
parent: "epic-plan-and-propose"
covers: ["REQ-6.1", "REQ-6.2"]
okrs: []
invariants: ["INV-8", "INV-13"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-11 Propose candidate meals for a day

## Description

As Xtra app user (planner), I want to propose several candidate meals for one day from the catalogue, kept apart from the meal I have chosen, so that my household has real options to vote on and I know what is still open. Priority in the workbook: Must have.

## Requirements

- **REQ-6.1 — Propose candidates:** The system shall let the planner propose several candidate meals for one day from the catalogue.
- **REQ-6.2 — Proposed versus chosen:** The planner view shall show a proposed meal apart from a chosen meal.

## Invariants & Boundaries

- Binding invariants: `INV-8` (Catalogue recipes only)
- `INV-13` (Several meals per day)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-22 (REQ-6.1) | Propose meals | The planner can propose several catalogue recipes for one day as candidates, and cannot propose a recipe that is not in the catalogue. | Automated test at the public interface, or live app check with demo data |
| TC-MP-23 (REQ-6.2) | Propose meals | A proposed meal is shown apart from a chosen meal, and choosing a meal marks it as chosen. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-22: The planner can propose several catalogue recipes for one day as candidates, and cannot propose a recipe that is not in the catalogue. AC-MP-23: A proposed meal is shown apart from a chosen meal, and choosing a meal marks it as chosen.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-22: The planner proposes several catalogue recipes for one day

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605); Marmercake met chocoladeglazuur (libelle-lekker-14473)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/propose-meal.test.ts. These tests also refuse a recipe that is not in the catalogue. A tester cannot do that on the screen.

```gherkin
Given dinner on Tuesday 5 January 2027 has no meals
When I propose Pompoenrisotto met pecorino for dinner on Tuesday 5 January
And I propose Hindestoofpot met vijgen en chocolade for dinner on Tuesday 5 January
And I propose Marmercake met chocoladeglazuur for dinner on Tuesday 5 January
Then dinner on Tuesday 5 January lists the three meals as proposed
And the list of recipes to propose has only the 11 recipes of the catalogue
```

### TC-MP-23: A proposed meal is shown apart from a chosen meal and can be chosen

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605); Marmercake met chocoladeglazuur (libelle-lekker-14473)
- **Notes:** Blocked: the screen does not exist yet (waits for UX). The backend part passes in automated tests: bff/test/propose-meal.test.ts.

```gherkin
Given Marmercake met chocoladeglazuur is chosen for lunch on Tuesday 5 January 2027
And Pompoenrisotto met pecorino is proposed for dinner on Tuesday 5 January 2027
And Hindestoofpot met vijgen en chocolade is proposed for dinner on Tuesday 5 January 2027
When I open week 2027-W01
Then I see that the lunch is chosen and that the two dinner meals are proposed
When I choose Hindestoofpot met vijgen en chocolade
Then Hindestoofpot met vijgen en chocolade is shown as chosen
And Pompoenrisotto met pecorino is still shown as proposed
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-11)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-11-propose-meals-backend.md
- result — initiative-store/spec-us-11-propose-meals-backend-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
