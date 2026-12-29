---
title: "State diagrams: Plan, Meal and Share link"
status: draft
created: "2026-12-29"
updated: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "Lifecycles of the three nouns the PRD lists with states: Plan, Meal, Share link"
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - ../solution-design-meal-planner/solution-design-meal-planner.md
  - ../exercise/03-information-model.md
  - e01-journey-sequence-diagram.md
  - e02-voting-rule-examples.md
  - tickets/epic-plan-and-propose/epic-plan-and-propose.md
---

# State diagrams: Plan, Meal and Share link

**Purpose.** Show what state each noun is in and what moves it to the next one, so the PO can see which rule blocks or allows each step before writing stories. The sequence diagram in [e01-journey-sequence-diagram.md](e01-journey-sequence-diagram.md) shows the same behaviour as a conversation; these show it as lifecycles.

**Not covered.** Shopping list and basket states ("list mode", "sent to basket"), and Vote (one record, no lifecycle in the PRD).

Tags on every transition: **[PRD]** = stated in the PRD (rule number given). **[DESIGN]** = stated only in the Architect's solution design, not yet in the PRD. **[ASSUMPTION]** = my reading, to confirm.

## Plan

The PRD table gives three states: draft, shared, productised.

```mermaid
stateDiagram-v2
  [*] --> Draft: user creates a plan for one ISO week (INV-20)
  Draft --> Shared: user shares the plan, link and vote window start (INV-3, INV-16)
  Draft --> Productised: user sets the number of people, solo flow (UJ-1)
  Shared --> Productised: user sets the number of people (UJ-2 step 5)
  note right of Shared
    Voters can only vote.
    They cannot add, suggest or productise (INV-5).
  end note
```

| Transition | Who | Rule | Tag |
|---|---|---|---|
| Start to Draft | User | INV-20: a plan is exactly one ISO week | PRD |
| Draft to Shared | User (the planner) | INV-3, INV-16: sharing creates the link and opens the one-hour vote window | PRD |
| Draft to Productised | User | UJ-1: solo flow goes straight to productising | PRD |
| Shared to Productised | User (the planner) | UJ-2 step 5; INV-5 stops Voters from doing it | PRD |

## Meal

The PRD table gives two states: proposed, chosen. A suggestion from another logged-in user is not a meal until the planner approves it (INV-15), so it is drawn as its own state **[ASSUMPTION]**. In a solo plan a meal starts as chosen (INV-29, PM decision).

```mermaid
stateDiagram-v2
  [*] --> Proposed: planner adds a catalogue recipe to a day and a slot (INV-8, INV-11, INV-28)
  [*] --> Chosen: solo plan, the planner adds a meal and it is chosen from the start (INV-29)
  [*] --> Suggested: another logged-in user suggests a meal (INV-15)
  Suggested --> Proposed: planner approves
  Suggested --> Chosen: planner approves as chosen
  Suggested --> [*]: planner rejects, suggestion deleted
  Proposed --> Proposed: planner moves it, votes are kept (INV-17)
  Proposed --> Chosen: planner decides, voting closes for the whole plan (INV-1, INV-24)
  Proposed --> [*]: planner removes it, votes discarded if voting is open (INV-17)
  Chosen --> Chosen: planner moves it, other meals untouched (INV-12)
  Chosen --> [*]: planner removes it, other meals untouched (INV-12)
```

| Transition | Rule | Tag |
|---|---|---|
| Start to Proposed | INV-8 (catalogue recipe only), INV-11 (saved means saved), INV-28 (a slot is required). Refused instead, with a message, if the same recipe is already in that slot of that day (INV-23). | PRD |
| Start to Chosen | INV-29: in a solo plan nobody votes, so a meal is chosen from the start and goes straight on the shopping list. How the app tells a solo plan from a shared one is open: see S7. | PRD |
| Start to Suggested | INV-15: shown in the plan only after the planner approves. Voters never see suggestions. | PRD for approval, DESIGN for "voters never see" |
| Suggested to Proposed or Chosen | Approved suggestion becomes proposed or chosen. | DESIGN (D8) |
| Suggested to end | Rejected suggestion is deleted. | DESIGN (D8) |
| Proposed to Proposed (move) | INV-17: votes stay with the planned meal (INV-2, INV-21 now count one vote per planned meal). | PRD |
| Proposed to Chosen | INV-1: the planner keeps the final choice. INV-24: deciding closes voting. INV-3a: with no votes the planner still chooses. | PRD |
| Proposed to end (remove) | INV-17: votes discarded and voters told why, if voting is open. | PRD |
| Chosen to Chosen (move) and Chosen to end | INV-12: only that entry changes. Next slice (R4). | PRD |

**Meal slots add no state.** Breakfast, lunch or dinner is a property of a meal, not a stage in its life (INV-28). What slots change is which adds are refused (INV-23, INV-28). Whether a move keeps the slot is open: see S6.

## Share link

The PRD table says the link is "active, closed after the vote window". INV-16 adds a 7-day expiry and an off switch. These are two different things: the **vote window** (one hour, or until the planner decides) and the **link** (7 days, or until turned off). The diagram keeps them apart. A closed window does not turn the link off: the Voter sees a read-only view **[DESIGN]**.

```mermaid
stateDiagram-v2
  [*] --> LinkActive: planner shares the plan
  state "Link active" as LinkActive {
    [*] --> VotingOpen
    VotingOpen --> VotingClosed: one hour passes, planner closes voting, or planner decides (INV-3, INV-24)
  }
  LinkActive --> Expired: 7 days pass (INV-16)
  LinkActive --> TurnedOff: planner turns the link off (INV-16)
  Expired --> [*]
  TurnedOff --> [*]
```

| State | What a Voter who opens the link sees | Tag |
|---|---|---|
| Link active, voting open | The proposed meals and all votes so far; can vote once per meal and change it until the window closes (INV-2, INV-4) | PRD |
| Link active, voting closed | A read-only view with all votes by name and a "voting has closed" message; a late vote is refused | DESIGN (D10) |
| Expired or turned off | "The link is no longer active", no plan data | DESIGN (D10) |

The window uses the server clock and its start and end times are stored, so a restart does not reset it **[DESIGN (D12), PM decision]**.

## What the PRD does not say yet

These came out of drawing the states. Each is a transition or state that no rule covers. None is decided here. Checked against Suresh's ticket tree by keyword search: no story answers S1, S2, S4 or S6 (only US-24 covers link expiry and switch-off). **Update after the PM's decisions (INV-29, INV-30): S3 is partly answered and S7 is new.**

| # | Question | Why it matters | Who decides |
|---|---|---|---|
| S1 | When the link expires or is turned off, does the Plan stay "shared"? | The Plan has no way back from Shared in the PRD table. | PM with PO |
| S2 | Can a chosen meal go back to proposed (undo a decision)? | INV-24 closes voting on a decision, so an undo would need the window to reopen or stay closed. | PM with PO |
| S3 | **Partly answered (INV-29).** Only chosen meals go on the list, and solo meals are chosen from the start, so a solo plan never needs a choose step. **Still open:** a shared plan with no chosen meal yet (all proposed, or a vote not decided). Is the list empty, or is productising refused with a message? | INV-29 says which meals are listed. It does not say what happens with zero. | PM with PO |
| S4 | After a link expires or is turned off, can the planner share the same plan again with a new link and a new window? | INV-3 says "one vote window for the whole plan". It does not say if a second one may ever open. | PM with PO |
| S5 | The PRD table says the link is "closed after the vote window". Should it say what INV-16 and the design say (window and link are separate)? | The table and the invariants read differently today. | PM (Rik) |
| S6 | When a meal is moved to another day (US-10), does it keep its slot, and can a move change the slot? | US-10 only talks about days. INV-28 requires a slot for every meal. | PM with PO |
| S7 | **New.** What makes a plan "solo" (INV-29)? Is it a flag set when the plan is created, or is it "never shared"? When a solo plan is shared later, do its chosen meals go back to proposed so the household can vote? | The Meal diagram needs a rule for which start state applies. Same question as U-V9 in [e02-voting-rule-examples.md](e02-voting-rule-examples.md). | PM (Rik) with PO |
