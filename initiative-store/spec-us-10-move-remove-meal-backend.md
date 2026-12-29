---
title: "US-10 Move or remove a planned meal, backend part"
source: "Ticket story-us-10-move-or-remove-a-planned-meal.md (REQ-5.1 to REQ-5.3; AC-MP-19 to AC-MP-21)"
status: draft
created: "2026-12-29"
references:
  - initiative-collaborative-meal-planner/tickets/epic-plan-and-propose/tickets/story-us-10-move-or-remove-a-planned-meal.md
  - spec-us-05-meal-slots-backend.md
  - solution-design-meal-planner/solution-design-meal-planner.md
  - initiative-collaborative-meal-planner/e01-business-rule-examples.md
---

# US-10 Move or remove a planned meal, backend part

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

The user can change a decision: move a planned meal to another day or slot of the same week, or remove it.

- **INV-1:** Moving or removing a meal shall change only that meal. The other meals and the recipes stay the same (PRD INV-12).
- **INV-2:** A moved meal shall keep its id, its recipe and its state. Later, votes point at this id, so they stay with the meal (PRD INV-17, design D9).
- **INV-3:** A meal shall never leave the week of its plan (PRD INV-7, design C6).
- **INV-4:** IF a change fails, THEN the system shall leave the saved plan unchanged.

**Out of scope**

- The screens (wait for UX).
- What happens to votes when a proposed meal is removed (E02).
- A change of the recipe of a meal. The user removes the meal and adds a new one.

**Must not change:** the other calls, the form of the database, and the files in `exercise/`.

## Requirements

**Move a meal (BFF, `PATCH /api/weeks/{week}/meals/{mealId}` with a date, a slot, or both)**

- **REQ-01:** WHEN the user app sends a new date, a new slot, or both, the system shall move the meal and shall return the moved meal. A part that is not sent stays the same, so a meal that moves to another day keeps its slot.
- **REQ-02:** IF the new date is not in the week, or the date or the slot has a wrong form, or both are missing, THEN the system shall change nothing and shall return status 400 with a clear message.
- **REQ-03:** IF the same recipe is already in the new slot on the new day, THEN the system shall change nothing and shall return status 409 with a clear message (PRD INV-23).
- **REQ-04:** IF the meal is not in this week of this planner, THEN the system shall return status 404 with a clear message.
- **REQ-05:** WHEN the user app sends the same move again, the system shall return the meal and shall change nothing.

**Remove a meal (BFF, `DELETE /api/weeks/{week}/meals/{mealId}`)**

- **REQ-06:** WHEN the user app removes a meal, the system shall delete that planned meal, and the week view shall no longer show it.
- **REQ-07:** WHEN the user app removes a meal that is not in this week of this planner, the system shall change nothing and shall report success. The meal is then already gone, so a second press on Remove gives no error.

**Failures**

- **REQ-08:** IF the database cannot store the change, THEN the system shall return status 500 with a message that the change is not saved.
- **REQ-09:** IF the BFF gets no answer from the planning service, THEN the BFF shall return status 503 with a message that the user must try again.
- **REQ-10:** Moving and removing shall also work when the recipe catalogue is not available, because the recipe does not change.

## Verification

| Proves | How |
|---|---|
| REQ-01, INV-1, INV-2 | API test with analyst example 12.1: move the stoofpot from Wednesday to Friday, between two risotto meals (PO AC-MP-19, AC-MP-21) |
| REQ-01 | API tests: only a new slot, and a new day and slot together |
| REQ-02, INV-3 | API tests with Monday 11 January 2027 (analyst example 12.3), wrong forms, and no content |
| REQ-03 | API test: move a risotto to a slot that already has a risotto. Both meals stay where they were |
| REQ-04, REQ-07 | API tests with an unknown id, another week, and a meal of another planner |
| REQ-05 | API test: the same move twice |
| REQ-06, INV-1 | API test with analyst example 12.2: remove one of two risotto meals (PO AC-MP-20, AC-MP-21) |
| REQ-08, INV-4 | API tests in which another connection locks the database file |
| REQ-09, REQ-10 | API tests in which one program is stopped |
| All | Live check: `npm start`, move and remove a meal, restart, and read the week again (analyst example 12.4) |

## After the build

The test cases AC-MP-19 to AC-MP-21 get a test script, in the workbook and in the ticket.
