---
title: "US-11 Propose candidate meals for a day, backend part"
source: "Ticket story-us-11-propose-candidate-meals-for-a-day.md (REQ-6.1, REQ-6.2; AC-MP-22, AC-MP-23)"
status: draft
created: "2026-12-29"
references:
  - initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/tickets/story-us-11-propose-candidate-meals-for-a-day.md
  - spec-us-03-add-meal-backend.md
  - spec-us-10-move-remove-meal-backend.md
  - solution-design-meal-planner/solution-design-meal-planner.md
---

# US-11 Propose candidate meals for a day, backend part

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

The planner can propose several meals for one day, and can later choose one of them. Until then, the plan shows that these meals are still open.

- **INV-1:** Each planned meal of the planner shall be proposed or chosen, and the week view shall show which one (PO REQ-6.2).
- **INV-2:** Only a recipe from the catalogue can be proposed (PRD INV-8).
- **INV-3:** Choosing a meal shall change only the state of that meal. The other proposals stay proposed (design D10).
- **INV-4:** IF a change fails, THEN the system shall leave the saved plan unchanged.

**Out of scope**

- The screens (wait for UX).
- Votes, and the end of the voting when the planner chooses a meal (E02).
- Suggestions of another user (US-22 and US-23).
- Changing a chosen meal back to proposed. The team did not decide this yet (question S2 in the state diagrams).

**Must not change:** the form of the database, the calls to move and remove a meal, and the files in `exercise/`.

## Requirements

**Propose a meal (BFF, the existing `PUT /api/weeks/{week}/meals/{mealId}`, with an extra field `state`)**

- **REQ-01:** WHEN the user app sends the state `proposed`, the system shall save the meal as proposed.
- **REQ-02:** WHEN the user app sends the state `chosen` or no state, the system shall save the meal as chosen, as it does now.
- **REQ-03:** IF the state has another value, also `suggested`, THEN the system shall save nothing and shall return status 400 with a clear message (design D8).
- **REQ-04:** The rules for a new meal shall also apply to a proposed meal: a date in the week, a slot, a catalogue recipe, and not the same recipe twice in one slot. This is also true when one of the two meals is proposed and the other is chosen.
- **REQ-05:** The system shall accept several proposed meals for one day, in the same slot or in different slots.
- **REQ-06:** WHEN the user app sends the same meal again, the system shall return the saved meal and shall not change its state. A late repeat of a proposal thus cannot undo a choice. This is also true when the user app sends another state with the same id. The user app must show the state that is in the answer.

**Choose a proposed meal (BFF, new call `POST /api/weeks/{week}/meals/{mealId}/choose`, without content)**

- **REQ-07:** WHEN the user app chooses a proposed meal, the system shall change its state to chosen and shall return the meal.
- **REQ-08:** WHEN the meal is already chosen, the system shall return the meal and shall change nothing.
- **REQ-09:** IF the meal is not in this week of this planner, THEN the system shall return status 404 with a clear message.
- **REQ-10:** Choosing shall also work when the recipe catalogue is not available.
- **REQ-11:** IF the database cannot store the choice, THEN the system shall return status 500. IF the planning service does not answer, THEN the BFF shall return status 503. Both have a clear message.

**Why choosing is a separate call:** later, a choice also closes the voting for the whole plan (PRD INV-24). A move must never do that.

## Verification

| Proves | How |
|---|---|
| REQ-01, REQ-05, INV-1 | API test: propose three recipes for one dinner next to a chosen lunch, and read the week view (PO AC-MP-22, AC-MP-23) |
| REQ-02 | The existing tests, and an API test with the state `chosen` |
| REQ-03 | API tests with `suggested`, an unknown word and an empty value |
| REQ-04, INV-2 | API tests with an unknown recipe, and with the same recipe as proposed and as chosen in one slot |
| REQ-06 | API test: propose, choose, and send the proposal again |
| REQ-07, INV-3 | API test: choose one of three proposals and compare the full plan (PO AC-MP-23) |
| REQ-08, REQ-09 | API tests: choose twice, an unknown id, another week and another planner |
| REQ-10, REQ-11, INV-4 | API tests with a program that is stopped, and with a locked database file |
| All | Live check: `npm start`, propose, choose, restart, and read the week again |

One existing test changes. It says that the client cannot set the state. After this story, the client can set the state `proposed`, but still cannot set the planner.

## After the build

The test cases TC-MP-22 and TC-MP-23 get a test script, in the workbook and in the ticket.
