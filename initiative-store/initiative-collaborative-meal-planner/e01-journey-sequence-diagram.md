---
title: "E01 customer journey: sequence diagram"
status: draft
created: "2026-12-29"
updated: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "Exercise journey 'Decide what to cook this week' with outcomes of INV-7 to INV-12, INV-23 and INV-28"
sources:
  - ../exercise/05-customer-journey.md
  - ../exercise/04-business-rules.md
  - e01-business-rule-examples.md
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - tickets/epic-plan-and-propose/epic-plan-and-propose.md
---

# E01 customer journey: sequence diagram

**Purpose.** Show, in one picture, what the customer does and what the planner answers, including what happens when a rule says no. The PO can read it before the worked examples in [e01-business-rule-examples.md](e01-business-rule-examples.md).

**Level.** Business level on purpose: three participants, no services. The system design (BFF, plan-service and so on) is the Architect's, in `../solution-design-meal-planner/`.

**Not covered.** Sharing and voting (UJ-2, INV-13 onwards). Basket and shopping list.

**Changes in this version.** The PRD added meal slots (INV-28: breakfast, lunch or dinner, required for every meal) and settled the two open questions about duplicates (INV-23). The diagram now asks for a slot, refuses a meal with no slot or a repeat in the same slot, and no longer shows the old open note on U1 and U2.

Tags: **[PRD]** = stated in the brief or PRD. **[ASSUMPTION]** = my reading, to confirm.

## The journey

```mermaid
sequenceDiagram
  actor C as Customer
  participant P as Planner
  participant R as Recipe catalogue

  Note over C,R: 1. See the week
  C->>P: open a week (or step to another week)
  P-->>C: seven days Mon to Sun, each empty or showing its meals grouped by slot (INV-7, INV-9, INV-28)

  Note over C,R: 2. Choose a meal
  C->>P: browse recipes
  P->>R: read recipes
  R-->>P: recipes
  P-->>C: recipe list
  C->>P: pick a recipe, a day and a slot (breakfast, lunch or dinner)

  Note over C,R: 3. Save it
  C->>P: confirm and add the meal
  alt no recipe or no slot chosen, recipe not in catalogue, or date outside the open week
    P-->>C: not saved, tells the customer why (INV-7, INV-8, INV-28)
    Note over P: last saved plan unchanged
  else same recipe already in that slot of that day
    P-->>C: nothing saved, tells the customer (INV-23)
    Note over P: one entry stays
  else request is valid
    P->>P: store the meal (recipe id, date and slot only)
    alt storing fails
      P-->>C: tells the customer it failed, meal not shown as saved (INV-11)
      Note over P: last saved plan unchanged
    else stored
      P-->>C: saved, meal appears under its slot on that day with its own identity (INV-10, INV-11)
    end
  end
  Note over C,P: Pressing Save twice creates one meal only. The same recipe twice on one day is allowed in different slots (INV-23).

  Note over C,R: 4. Check the recipe
  C->>P: open a planned meal
  P->>R: read that recipe now
  R-->>P: serves, ingredients, steps
  P-->>C: recipe details (nothing was copied into the plan)

  Note over C,R: 5. Return later
  C->>P: reopen the same week (also after a full browser restart)
  P-->>C: the same meals on the same days and slots (INV-11)

  Note over C,R: 6. Change plans
  C->>P: move or remove one planned meal
  alt remove, or move to another day of the same week
    P-->>C: that entry changed, other meals and the recipe untouched (INV-12)
  else move to a date outside the week
    P-->>C: refused, meal stays where it was (INV-7, INV-12)
  end
```

## Reading guide

Stories are from Suresh's ticket tree in `tickets/epic-plan-and-propose/`. The order and slicing of stories is the PO's, so this table no longer guesses which part is the first slice.

| Moment | Journey step in the brief | Rules in play | Story | Worked examples |
|---|---|---|---|---|
| 1. See the week | See the week | INV-7, INV-9, INV-28 | US-01, US-02 | 7.1 to 7.7, 9.1 to 9.3 |
| 2. Choose a meal | Choose a meal | none (reads the catalogue); INV-28 for the slot choice | US-03 | n/a |
| 3. Save it | Save it | INV-7, INV-8, INV-10, INV-11, INV-23, INV-28 | US-03, US-04, US-05, US-07 | 7.3, 7.4, 8.1 to 8.4, 10.1, 11.4. **None yet for INV-23 or INV-28** |
| 4. Check the recipe | Check the recipe | INV-10 | US-08 | 10.3 |
| 5. Return later | Return later | INV-11 | US-06 | 11.1, 11.2, 11.5 |
| 6. Change plans | Change plans | INV-12 | US-10 | 12.1 to 12.5 |

## What the diagram does not show

- **Wording of messages.** The brief only requires that the customer is told what happened. Wording is proposed in the examples (8.2, 11.4).
- **Screens and order of selection.** The brief leaves these to the team.
- **Where the slot is chosen.** US-05 says the add-meal screen offers exactly the three slots; the order of the choices is left open.

## To confirm with the team

- That a missing recipe (8.4), a missing slot, and an out-of-week date (7.3, 7.4) are all handled the same way: refused with a message. Story US-05 says a meal cannot be saved without a slot, but not what the customer sees.
- That a move cannot leave its week. US-10 says "another day of the same week", so the refusal follows from it **[ASSUMPTION: no story says the refusal message]**.
- **New:** when a meal is moved to another day, does it keep its slot, and can a move change the slot? US-10 only talks about days.
- The examples file still lists U1 and U2 as undecided and has no slot in any example. It needs the update described in the "Changes" note above (owner: John-John, with the PM and PO).
