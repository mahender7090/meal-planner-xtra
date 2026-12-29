---
title: "E01 customer journey: sequence diagram"
status: draft
created: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "Exercise journey 'Decide what to cook this week' with outcomes of INV-7 to INV-12 (BR1 to BR6)"
sources:
  - ../exercise/05-customer-journey.md
  - ../exercise/04-business-rules.md
  - e01-business-rule-examples.md
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
---

# E01 customer journey: sequence diagram

**Purpose.** Show, in one picture, what the customer does and what the planner answers, including what happens when a rule says no. The PO can read it before the worked examples in [e01-business-rule-examples.md](e01-business-rule-examples.md).

**Level.** Business level on purpose: three participants, no services. The system design (BFF, plan-service and so on) is the Architect's, in `../solution-design-meal-planner/`.

**Not covered.** Sharing and voting (UJ-2, INV-13 onwards). Basket and shopping list.

Tags: **[PRD]** = stated in the brief or PRD. **[ASSUMPTION]** = my reading, to confirm.

## The journey

```mermaid
sequenceDiagram
  actor C as Customer
  participant P as Planner
  participant R as Recipe catalogue

  Note over C,R: 1. See the week
  C->>P: open a week (or step to another week)
  P-->>C: seven days Mon to Sun, each empty or showing its meals (INV-7, INV-9)

  Note over C,R: 2. Choose a meal
  C->>P: browse recipes
  P->>R: read recipes
  R-->>P: recipes
  P-->>C: recipe list
  C->>P: pick a recipe and a day

  Note over C,R: 3. Save it
  C->>P: confirm the date and add the meal
  alt no recipe chosen, recipe not in catalogue, or date outside the open week
    P-->>C: not saved, tells the customer why (INV-7, INV-8)
    Note over P: last saved plan unchanged
  else request is valid
    P->>P: store the meal (recipe id and date only)
    alt storing fails
      P-->>C: tells the customer it failed, meal not shown as saved (INV-11)
      Note over P: last saved plan unchanged
    else stored
      P-->>C: saved, meal appears on that day with its own identity (INV-10, INV-11)
    end
  end
  Note over C,P: OPEN: same recipe twice on one day, and Save pressed twice (U1, U2). The team decides.

  Note over C,R: 4. Check the recipe
  C->>P: open a planned meal
  P->>R: read that recipe now
  R-->>P: serves, ingredients, steps
  P-->>C: recipe details (nothing was copied into the plan)

  Note over C,R: 5. Return later
  C->>P: reopen the same week (also after a full browser restart)
  P-->>C: the same meals on the same days (INV-11)

  Note over C,R: 6. Change plans (next slice)
  C->>P: move or remove one planned meal
  alt remove, or move to another day of the same week
    P-->>C: that entry changed, other meals and the recipe untouched (INV-12)
  else move to a date outside the week
    P-->>C: refused, meal stays where it was (INV-7, INV-12)
  end
```

## Reading guide

| Moment | Journey step in the brief | Rules in play | Worked examples | First slice? |
|---|---|---|---|---|
| 1. See the week | See the week | INV-7, INV-9 | 7.1 to 7.7, 9.1 to 9.3 | Yes **[ASSUMPTION: from the analyst note in the examples]** |
| 2. Choose a meal | Choose a meal | none (reads the catalogue) | n/a | Yes **[ASSUMPTION]** |
| 3. Save it | Save it | INV-7, INV-8, INV-10, INV-11 | 7.3, 7.4, 8.1 to 8.4, 10.1, 11.4 | INV-7, INV-8, INV-11 yes. INV-10 later ("if time permits" in the brief) |
| 4. Check the recipe | Check the recipe | INV-10 | 10.3 | Later **[ASSUMPTION]** |
| 5. Return later | Return later | INV-11 | 11.1, 11.2, 11.5 | Yes |
| 6. Change plans | Change plans | INV-12 | 12.1 to 12.5 | No: next slice (R4) |

## What the diagram does not show

- **Wording of messages.** The brief only requires that the customer is told what happened. Wording is proposed in the examples (8.2, 11.4).
- **Screens and order of selection.** The brief leaves these to the team.
- **Why a move cannot leave its week.** That is an assumption in example 12.3, taken from the architect's design.

## To confirm with the team

- That a missing recipe (8.4) and an out-of-week date (7.3, 7.4) are handled the same way: refused with a message.
- That a move cannot leave its week (12.3).
- U1 and U2 (see the examples file) before the first story is accepted, at least U2.
- That moment 4 is in the first slice or a later one.
