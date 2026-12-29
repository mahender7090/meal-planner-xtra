---
tracker_id: ""
id: 2
type: story
title: "US-02 Step between weeks"
parent: "epic-plan-and-propose"
covers: ["REQ-1.3", "REQ-1.4"]
okrs: []
invariants: ["INV-7", "INV-19", "INV-20"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-02 Step between weeks

## Description

As Xtra app user (planner), I want to step to the previous and the next week, each week identified by its ISO year-week, so that I can reach any week, including the demo week of 4 January 2027, and New Year weeks land correctly. Priority in the workbook: Must have.

## Requirements

- **REQ-1.3 — Step between weeks:** WHEN the planner chooses previous or next week, the system shall show that week.
- **REQ-1.4 — ISO week identity:** The system shall identify each week by its ISO year-week, so that 1 to 3 January 2027 belong to week 2026-W53.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Week)
- `INV-19` (Brief working rules)
- `INV-20` (A plan is one week)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-04 (REQ-1.3) | Week stepping | The user can step to the previous week and to the next week, and each step shows that week's days and meals. | Automated test at the public interface, or live app check with demo data |
| TC-MP-05 (REQ-1.4) | Week stepping | Weeks are identified by ISO year-week: 1, 2 and 3 January 2027 are shown in week 2026-W53, and 4 January 2027 opens week 2027-W01. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-04: The user can step to the previous week and to the next week, and each step shows that week's days and meals. AC-MP-05: Weeks are identified by ISO year-week: 1, 2 and 3 January 2027 are shown in week 2026-W53, and 4 January 2027 opens week 2027-W01.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-04: The arrows open the previous and the next week

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Ready
- **Test data:** Weeks 2026-W53, 2027-W01 and 2027-W02; Pompoenrisotto met pecorino (libelle-lekker-1991); Marmercake met chocoladeglazuur (libelle-lekker-14473); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605)
- **Notes:** Ready for a tester. The developer did these steps on the screens on 2026-12-29 with success. Automated tests: mobile-app/test/app.test.tsx.

```gherkin
Given Pompoenrisotto met pecorino is planned for dinner on Friday 1 January 2027
And Marmercake met chocoladeglazuur is planned for lunch on Tuesday 5 January 2027
And Hindestoofpot met vijgen en chocolade is planned for dinner on Wednesday 13 January 2027
And the week of 4 to 10 January 2027 is open
When I go to the next week
Then I see the days from Monday 11 January to Sunday 17 January 2027
And Wednesday 13 January lists Hindestoofpot met vijgen en chocolade under dinner
When I go to the previous week two times
Then I see the days from Monday 28 December 2026 to Sunday 3 January 2027
And Friday 1 January lists Pompoenrisotto met pecorino under dinner
```

### TC-MP-05: The first days of January 2027 are in week 53 of 2026

- **Type:** Edge
- **Priority:** Must have
- **Status:** Ready
- **Test data:** Weeks 2026-W53 and 2027-W01
- **Notes:** Ready for a tester. The developer did these steps on the screens on 2026-12-29 with success. The screen shows Week 53 and the dates, and not the code 2026-W53, as in the UX design. Automated tests: mobile-app/test/app.test.tsx and backend/shared/test/week.test.ts.

```gherkin
Given the week of 4 to 10 January 2027 is open
Then the screen shows Week 1, and its first day is Monday 4 January
When I go to the previous week
Then the screen shows Week 53, from 28 December 2026 to 3 January 2027
And its last three days are Friday 1 January, Saturday 2 January and Sunday 3 January
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-02)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-first-screens.md
- result — initiative-store/spec-first-screens-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
