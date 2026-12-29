---
title: "Collaborative Meal Planner"
template: prd
label: "Initiative PRD"
version: 1.5.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../../exercise/01-lean-business-case.md
  - ../../exercise/02-scope-and-requirements.md
---

# Collaborative Meal Planner

## Table of Contents

- [Problem and users](#problem-and-users)
- [OKRs](#okrs)
- [Scope and non-goals](#scope-and-non-goals)
- [Invariants](#invariants)
- [Shared nouns and seams](#shared-nouns-and-seams)
- [Journeys](#journeys)
- [Capabilities Matrix](#capabilities-matrix)
- [Epic map](#epic-map)
- [Deferred decisions and risks](#deferred-decisions-and-risks)

## Problem and users

Built on the Xtra exercise brief ([business case](../../exercise/01-lean-business-case.md), [scope](../../exercise/02-scope-and-requirements.md)). Any user of the Xtra app can plan meals for a few days or a week, alone or with other people.

**Problem.** Deciding what to cook this week is one job, and buying the ingredients is another. People who cook for others often lack input from family members, and have no easy way to turn a plan into a shopping list or basket.

**What this is.** A meal planner that works alone or together. A user plans meals for a few days or a week. They can share a link so others vote on meals. The planner sees which meals are most popular and decides. They then productise the plan: set how many people will eat, and get a scaled shopping list.

**Who it serves.** Two kinds of person, split by what they may do:
- **User** (an Xtra app user). Creates plans, adds meals, suggests meals for a day, and productises. Plans alone, or shares the link to get votes and see what is popular.
- **Voter** (anyone with the link, no account needed). Votes yes or no on meals for a day, and sees everyone's votes. Cannot add or suggest meals, and cannot productise.

**Non-users.** [ASSUMPTION: groups outside a household, such as event or office planning. See OQ-2.]

## OKRs

**Objective:** Households decide what to eat together and shop for it in one flow.

[ASSUMPTION: all numbers below are the PM's proposals and the PM has not reacted to them yet.]

| ID | Key result | Passable | Good | Excellent | Measured in production | Epics |
|---|---|---|---|---|---|---|
| OKR-1 | **Household input.** Share of shared plans with votes from at least 2 people. | 40% | 60% | 80% | Weekly: shared plans with 2 or more distinct voters, divided by shared plans. | E02 |
| OKR-2 | **Plan to list.** Share of plans with 3 or more meals that are productised. | 30% | 50% | 70% | Weekly: productised plans divided by plans with 3 or more meals. | E03 |
| OKR-3 | **List to basket.** Share of productised lists sent to the Collect and Go basket. | 20% | 35% | 50% | Weekly: lists handed to the basket divided by productised lists. | E04 |

**Counter-metric CM-1 — first plan stays fast.** At least 8 of 10 testers schedule three meals on different days within three minutes without help (the brief's KR1). It keeps OKR-1 and OKR-2 honest: new features must not slow the basics. Measured in a first-use task.

## Scope and non-goals

**Scope deviation (decided by the PM, to flag to PO, architect and facilitator):** the exercise brief lists household sharing, real login, shopping lists and checkout as out of scope, and assumes one simulated customer. This initiative deliberately includes sharing, voting and a shopping list that goes to the existing basket.

**In now**
- Create a plan for a few days or a week, and add meals to days.
- Share a link so anyone can vote yes or no, once each, and see all votes.
- Productise: choose the number of people and get a scaled shopping list, using a mock product catalogue.
- Hand the list to Xtra's **existing** Collect and Go basket, or keep it as a list for a physical store.
- End-to-end testing of the whole flow, from plan to basket.

**Later**
- Users suggesting meals into someone else's plan (OQ-1). [ASSUMPTION: later, not in the first release.]

**Never** [ASSUMPTION: the PM has not yet confirmed these]
- Building a new basket, checkout or payment. The existing basket is reused.
- Groups outside a household (see OQ-2).
- Real login for voters.

## Invariants

- **INV-1 — Votes advise:** The planner shall keep the final choice for every meal, whatever the votes are.
- **INV-2 — One vote each:** The system shall accept one vote per person per recipe and day. Without a login, this is enforced loosely (by name or device).
- **INV-3 — No votes:** IF nobody votes within the one-hour vote window, THEN the system shall let the planner choose without votes.
- **INV-4 — Votes are visible:** The system shall show every vote to everyone who has the plan link.
- **INV-5 — Voters only vote:** IF a person without an Xtra account opens the plan link, THEN the system shall allow voting only, and shall not allow adding, suggesting or productising.
- **INV-6 — Recipes stay unchanged:** The system shall not change a catalogue recipe when it scales ingredient amounts for a number of people.

## Shared nouns and seams

| Noun | What it is | States | Record held by |
|---|---|---|---|
| Plan | A user's meals for a few days or a week | draft, shared, productised | This initiative |
| Meal | A catalogue recipe placed on a day | proposed, chosen | This initiative (recipe stays in the catalogue) |
| Vote | One person's yes or no on a meal for a day | cast | This initiative |
| Share link | The URL that lets anyone vote on a plan | active, closed after the vote window | This initiative |
| Shopping list | Scaled ingredients matched to products | list mode, sent to basket | This initiative |
| Product | A mock catalogue item that matches an ingredient | n/a | Mock catalogue (this initiative) |
| Basket | The existing Collect and Go basket | n/a | Xtra's existing basket |

```mermaid
flowchart LR
  Recipes[Recipe catalogue, read-only] --> Plan
  Plan --> Votes[Share link and votes]
  Plan --> List[Shopping list]
  Mock[Mock product catalogue] --> List
  List --> Basket[Existing Collect and Go basket]
```

| Seam | What crosses | Other side owned by |
|---|---|---|
| Recipe catalogue | Recipe by `@id`, read at display time | Exercise data (read-only) |
| Existing basket | Product lines and quantities | Xtra's existing basket (owner to confirm, see OQ-3) |

## Journeys

Epics here are provisional (E01 Plan and propose, E02 Share and vote, E03 Productise, E04 List to basket).

**UJ-1 — Solo week.** A user plans alone.
1. Creates a plan for a few days or a week. (E01)
2. Adds a meal to each day. (E01)
3. Productises: sets how many people will eat, and ingredient amounts scale. (E03)
4. Gets a shopping list. (E03)
5. Keeps the list for a physical store, or converts it to a Collect and Go basket. (E04)

**UJ-2 — Household vote.** A user wants input from the household.
1. Creates a plan and proposes meals for given days. (E01)
2. Shares a link to the plan. (E02)
3. Anyone with the link votes yes or no on meals per day, once each, and sees everyone's votes. (E02)
4. After the one-hour window, or when the user decides, the user sees what is popular and adds the chosen meal to a day. If nobody voted, the user chooses alone. (E01, E02)
5. Continues as UJ-1 from productising. (E03, E04)

## Capabilities Matrix

| ID | Capability | Owning Epics | OKRs Moved |
|---|---|---|---|
| CAP-1 | Plan meals by day | E01 | CM-1 |
| CAP-2 | Share a plan and vote | E02 | OKR-1 |
| CAP-3 | Productise a plan into a scaled list | E03 | OKR-2 |
| CAP-4 | Hand a list to the existing basket, tested end to end | E04 | OKR-3 |

## Epic map

### E01: Plan and propose
CAP-1. A user creates a plan and adds meals to days, alone. Check: a user can create a plan, add 3 meals on different days and find it again. Moves CM-1. Needs nothing.

Saved for this epic: none yet.

### E02: Share and vote
CAP-2. A user shares a link and voters vote yes or no. Check: two people vote on a day's meals and all see the tally. Moves OKR-1. Needs E01.

Saved for this epic:
- One-hour vote window; if nobody votes, the planner chooses.
- One vote per person per recipe and day, loosely enforced.

### E03: Productise
CAP-3. A user sets the number of people and gets a scaled list. Check: changing the number changes the amounts. Moves OKR-2. Needs E01.

Saved for this epic:
- Uses a mock product catalogue.

### E04: List to basket and end-to-end tests
CAP-4. The list goes to the existing basket, or stays a list. Check: one full run from plan to basket passes. Moves OKR-3. Needs E03.

Saved for this epic:
- End-to-end testing of the whole flow.

**First epic: E01**, because every other epic needs a plan. The PM is least sure of E02 and E04, which depend on open questions and on the existing basket.

## Deferred decisions and risks

| ID | Decision or question | Owner | Needed by |
|---|---|---|---|
| OQ-1 | Can a user suggest a meal into someone else's plan? If yes, the planner must approve or ignore suggestions. | PM (Rik), with the team | Before E02 is written |
| OQ-2 | Are groups outside a household (events, offices) users? Working assumption: no, household only. | PM (Rik), with the team | Before scope is final |
| OQ-3 | How does the list reach the existing basket, and who owns it? | Architect | Before E04 |

OQ-1 and OQ-2 were deferred by the PM until the team is onboarded.

**Risks**
- This initiative goes beyond the exercise brief (sharing, voting, basket). Mitigation: flag it to the PO, architect and facilitator.
- Loose vote enforcement without a login can be gamed. Mitigation: accepted for household use.
