---
title: "US-12 Decide the final meal and add more, backend part"
source: "Ticket story-us-12-decide-the-final-meal-and-add-more.md (REQ-10.3, REQ-10.6; AC-MP-24, AC-MP-25)"
status: draft
created: "2026-12-29"
references:
  - initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/tickets/story-us-12-decide-the-final-meal-and-add-more.md
  - spec-us-03-add-meal-backend.md
  - spec-us-11-propose-meals-backend.md
---

# US-12 Decide the final meal and add more, backend part

The backend of US-03 and US-11 already does what this story needs without votes. This story thus adds a test and no new code.

## Requirements

- **REQ-01:** The planner can choose each proposed meal, with the call of US-11. The planning service does not know votes, so votes cannot block a choice (PRD INV-1).
- **REQ-02:** After a choice, the planner can add more meals to the same day, in the same slot or in another slot (PRD INV-13).
- **REQ-03:** The planner can also choose a second proposal of the same day. This is one way to add a meal to the day.

**Out of scope**

- The screens (wait for UX).
- The votes, the scores and the winner of a vote (E02). The test cases that need votes are only possible after E02.
- The end of the voting when the planner chooses a meal (E02).

## Verification

| Proves | How |
|---|---|
| REQ-01 | API tests of US-11: choose one of three proposals |
| REQ-02, REQ-03 | API test: choose a meal, add a chosen meal to the same slot and one to another slot, and choose a second proposal |
