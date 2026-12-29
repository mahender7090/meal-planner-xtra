---
tracker_id: ""
id: 12
type: story
title: "US-12 Decide the final meal and add more"
parent: "epic-plan-and-propose"
covers: ["REQ-10.3", "REQ-10.6"]
okrs: []
invariants: ["INV-1", "INV-13"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [11]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-12 Decide the final meal and add more

## Description

As Xtra app user (planner), I want to choose the final meal for a day whatever the votes are, and to add more meals to that day myself, so that I keep the final decision and can fill a day with more than one meal. Priority in the workbook: Must have.

## Requirements

- **REQ-10.3 — Planner decides:** The system shall let the planner choose the final meal for a day whatever the votes are.
- **REQ-10.6 — One winner, more meals:** The system shall let a day's vote pick one winner, and shall let the planner add more meals to that day.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Votes advise)
- `INV-13` (Several meals per day)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-24 (REQ-10.3) | Planner decides | The planner can choose any meal for a day whatever its votes are, including a meal with a lower score than another. | Automated test at the public interface, or live app check with demo data |
| TC-MP-25 (REQ-10.6) | Planner decides | After a day's vote picks one winner, the planner can add more meals to the same day. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-24: The planner can choose any meal for a day whatever its votes are, including a meal with a lower score than another. AC-MP-25: After a day's vote picks one winner, the planner can add more meals to the same day.

## Test scripts

These scripts are the same as in the tab Test Cases of the workbook. If you change one, change both.

### TC-MP-24: The planner chooses a meal with a lower score

- **Type:** Alternative
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605); two voters
- **Notes:** Blocked: the screen does not exist yet (waits for UX), and voting is not built yet (epic E02). The backend part passes in automated tests without votes: bff/test/propose-meal.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is proposed for dinner on Tuesday 5 January 2027 and has 2 yes votes and 0 no votes
And Hindestoofpot met vijgen en chocolade is proposed for dinner on Tuesday 5 January 2027 and has 1 yes vote and 1 no vote
When I choose Hindestoofpot met vijgen en chocolade
Then Hindestoofpot met vijgen en chocolade is shown as chosen
And Pompoenrisotto met pecorino is still shown as proposed
```

### TC-MP-25: The planner adds more meals after the vote has a winner

- **Type:** Happy path
- **Priority:** Must have
- **Status:** Blocked
- **Test data:** Week 2027-W01; Pompoenrisotto met pecorino (libelle-lekker-1991); Hindestoofpot met vijgen en chocolade (libelle-lekker-79605); Marmercake met chocoladeglazuur (libelle-lekker-14473); two voters
- **Notes:** Blocked: the screen does not exist yet (waits for UX), and voting is not built yet (epic E02). The backend part passes in automated tests without votes: bff/test/propose-meal.test.ts.

```gherkin
Given Pompoenrisotto met pecorino is proposed for dinner on Tuesday 5 January 2027 and has 2 yes votes and 0 no votes
And Hindestoofpot met vijgen en chocolade is proposed for dinner on Tuesday 5 January 2027 and has 1 yes vote and 1 no vote
And I chose Pompoenrisotto met pecorino, the winner of the vote
When I add Marmercake met chocoladeglazuur to dinner on Tuesday 5 January
Then dinner on Tuesday 5 January lists Pompoenrisotto met pecorino and Marmercake met chocoladeglazuur as chosen
```

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/epic-plan-and-propose.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-12)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants
- spec — initiative-store/spec-us-12-choose-final-meal-backend.md
- result — initiative-store/spec-us-12-choose-final-meal-backend-result.md

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
