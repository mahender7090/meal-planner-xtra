---
title: "E02 household vote (UJ-2): sequence diagram"
status: draft
created: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "User journey UJ-2 'Household vote' with outcomes of INV-1 to INV-5, INV-14 to INV-17, INV-20, INV-21, INV-24"
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - tickets/epic-share-and-vote/epic-share-and-vote.md
  - ../solution-design-meal-planner/solution-design-meal-planner.md
  - e02-voting-rule-examples.md
  - e01-journey-sequence-diagram.md
---

# E02 household vote (UJ-2): sequence diagram

**Purpose.** Show what the planner, a voter and another user do when a plan is shared for a vote, and what the app answers, including every case where a rule says no. Read it before the worked examples in [e02-voting-rule-examples.md](e02-voting-rule-examples.md).

**Level.** Business level, same as [the solo journey](e01-journey-sequence-diagram.md): the actors and one participant, the app. No services. The system view (BFF, vote-service and so on) is the Architect's, in `../solution-design-meal-planner/`.

**Not covered.** Productising and the basket. UJ-2 step 5 continues as UJ-1 from productising (E03, E04).

**Names.** *Meal planner* is the app. *Planner* is the person who owns the plan.

Tags: **[PRD]** = stated in the PRD. **[DESIGN]** = stated only in the Architect's solution design. **[ASSUMPTION]** = my reading, to confirm.

## The household vote

```mermaid
sequenceDiagram
  actor P as Planner
  actor O as Other user (logged in)
  actor V as Voter (link, no account)
  participant M as Meal planner

  Note over P,M: 1. Propose meals for a day
  P->>M: propose catalogue meals for a day and a slot
  M-->>P: saved as proposed (INV-8, INV-11, INV-28)
  Note over M: In a solo plan the planner never shares, the meal is chosen from the start instead (INV-29). How the app tells which applies is open (U-V9).

  Note over P,M: 2. Share the plan
  P->>M: share the plan
  M-->>P: one link for that one week, one vote window of one hour starts (INV-3, INV-16, INV-20)
  P-->>V: sends the link (outside the app)

  Note over P,M: 3. A suggestion (optional)
  O->>M: suggest a meal into the planner's plan
  M-->>O: waiting for the planner, not shown to voters (INV-15)
  alt planner approves
    P->>M: approve the suggestion
    M-->>P: the meal is in the plan (INV-15)
  else planner leaves it
    Note over M: it never appears in the plan
  end

  Note over P,M: 4. Vote
  V->>M: open the link, give a name
  M-->>V: proposed meals, every vote so far by name, and the tally (INV-4)
  alt link expired or turned off
    M-->>V: no longer active, no plan data shown (INV-16)
  else window open
    V->>M: vote yes or no on a meal
    M-->>V: counted, one vote per voter and meal, changeable until the window closes (INV-2, INV-21)
    V->>M: try to add, suggest or productise
    M-->>V: refused, a voter can only vote (INV-5)
  else window closed
    V->>M: vote
    M-->>V: refused, tells the voter that voting has closed (INV-3)
  end

  Note over P,M: 5. The planner edits while voting is open
  alt planner removes a proposed meal
    P->>M: remove the meal
    M-->>V: its votes are discarded, voters are told why (INV-17)
  else planner moves it to another day
    P->>M: move the meal
    M-->>V: its votes are kept (INV-17)
  end

  Note over P,M: 6. Decide
  P->>M: look at the popularity
  M-->>P: meals ranked by yes minus no, equal scores shown as tied (INV-14)
  alt nobody voted in the window
    P->>M: choose a meal alone
    M-->>P: meal chosen, the plan is not blocked (INV-3a)
  else the planner decides
    P->>M: decide on a proposed meal, whatever the votes say
    M-->>P: meal chosen, voting closes for the whole plan at once (INV-1, INV-24)
  end

  Note over P,M: 7. The link ends
  Note over M: after 7 days, or when the planner turns it off, the link opens nothing (INV-16)
```

## Reading guide

| Step | UJ-2 step in the PRD | Rules in play | Stories | Worked examples (e02-voting-rule-examples.md) |
|---|---|---|---|---|
| 1. Propose | 1. Creates a plan and proposes meals | INV-8, INV-11, INV-28 | US-11 | see e01 examples |
| 2. Share | 2. Shares a link | INV-3, INV-16, INV-20 | US-13, US-14 | 20.1 to 20.4, 3.1 to 3.5 |
| 3. Suggestion | (not in the PRD journey, in INV-15) | INV-15 | US-22, US-23 | 15.1 to 15.5 |
| 4. Vote | 3. Anyone with the link votes | INV-2, INV-3, INV-4, INV-5, INV-16, INV-21 | US-15, US-16, US-17, US-18 | 2.1 to 2.7, 5.1 to 5.3, 3.6, 3.7, 4.1 to 4.4, 16.1 to 16.6 |
| 5. Edit while voting | (not in the PRD journey, in INV-17) | INV-17 | US-21 | 17.1 to 17.4 |
| 6. Decide | 4. After the window, or when the user decides, sees what is popular and chooses | INV-1, INV-3a, INV-14, INV-24 | US-19, US-20 | 14.1 to 14.4, 24.1 to 24.5 |
| 7. Link ends | (not in the PRD journey, in INV-16) | INV-16 | US-24 | 16.1 to 16.6 |

## What the diagram does not show

- **Time.** The window is one hour from the share, by the server clock. Sequence diagrams do not show elapsed time well. Examples 3.1 to 3.7 carry the clock.
- **The "window open or closed" check on every vote.** It is drawn once, in step 4, for all voting. Step 6 also closes the window early, by the planner's decision.
- **Who can see the suggestion.** Only the planner sees it until approval **[DESIGN]**.

## To confirm with the team

The questions U-V1 to U-V9 in [the examples](e02-voting-rule-examples.md#still-undecided) change this diagram if answered the other way. The ones that matter most here (U-V2, a vote per planned meal, and U-V4 have since been answered):

- **U-V9 (new):** meals in a solo plan are chosen from the start (INV-29). A meal in a plan that will be shared must be proposed, so voters can vote on it. How the app tells which applies in step 1 is open.
- **U-V4 (answered, PM to confirm):** story US-12, test case TC-MP-24, says the other proposed meals of the day stay proposed when the planner decides one (step 6).
- **U-V3:** whether step 5 also applies after voting closed, or to a chosen meal.
- **U-V5:** whether an approved suggestion in step 3 becomes proposed or chosen, and who picks its slot.
