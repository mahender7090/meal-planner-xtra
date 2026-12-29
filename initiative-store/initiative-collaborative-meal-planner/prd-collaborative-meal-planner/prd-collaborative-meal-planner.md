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

## Problem and users
Built on the Xtra exercise brief ([business case](../../exercise/01-lean-business-case.md), [scope](../../exercise/02-scope-and-requirements.md)). Any user of the Xtra app can plan meals for a few days or a week, together with other people.

**Problem.** Deciding what to cook this week is one job, and buying the ingredients is another. People who cook for others often lack input from family members, and have no easy way to turn a plan into a shopping list or basket.

**What this is.** A meal planner that works alone or together. A user plans meals for a few days or a week. They can share a link so others vote on meals. The planner sees which meals are most popular and decides. They then productise the plan: set how many people will eat, and get a scaled shopping list.

**Who it serves.** Two kinds of person, split by what they may do:
- **User** (an Xtra app user). Creates plans, adds meals, suggests meals for a day, and productises. Plans alone, or shares the link to get votes and see what is popular.
- **Voter** (anyone with the link, no account needed). Votes yes or no on meals for a day, and sees everyone's votes. Cannot add or suggest meals, and cannot productise.

**Non-users.** [ASSUMPTION: groups outside a household, such as event or office planning. To confirm.]

## OKRs
<!-- open -->

## Scope and non-goals
<!-- open -->
**Scope deviation (decided by the PM, to flag to PO, architect and facilitator):** the exercise brief lists household sharing, real login, shopping lists and checkout as out of scope, and assumes one simulated customer. This initiative deliberately includes sharing, voting and a shopping list that can become a Collect and Go basket.

## Invariants
<!-- open -->
- Votes are advice only: the planner always keeps the final choice. A vote window lasts one hour. If nobody votes, the planner chooses alone. (Raw input, to be written as EARS rules.)
- Anyone who has the plan link can vote, with no login. Each person votes once per recipe and day. Everyone sees everyone's votes. Meant for household use. Confirmed: "once" means one vote per person per recipe and day, and without a login it is enforced loosely (for example by name or device), which is accepted for a household. (Raw input, to be written as EARS rules.)
- Productise uses a mock product catalogue, not real Xtra products. (Raw input.)

## Shared nouns and seams
<!-- open -->

## Journeys
<!-- open -->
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
<!-- open -->

## Epic map
<!-- open -->

## Deferred decisions and risks
<!-- open -->
| ID | Decision or question | Owner | Needed by |
|---|---|---|---|
| OQ-1 | Can a user suggest a meal into someone else's plan? If yes, the planner must approve or ignore suggestions. | PM (Rik), with the team | Before the epic for sharing and voting is written |
| OQ-2 | Are groups outside a household (events, offices) users? Working assumption: no, household only. | PM (Rik), with the team | Before scope is final |

Both were deferred by the PM until the team is onboarded.
