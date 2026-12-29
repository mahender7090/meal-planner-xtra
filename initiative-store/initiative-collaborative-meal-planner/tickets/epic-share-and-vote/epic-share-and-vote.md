---
tracker_id: ""
type: epic
title: "Share and vote"
parent: "initiative-collaborative-meal-planner"
covers: ["CAP-2"]
okrs: ["OKR-1"]
invariants: ["INV-2", "INV-3", "INV-4", "INV-5", "INV-14", "INV-15", "INV-16", "INV-17", "INV-20", "INV-21", "INV-24", "INV-31", "INV-35", "INV-36", "INV-37"]
sources: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
companions: []
after: ["epic-plan-and-propose"]
refined: false
risk: medium
---

# Share and vote

## Description

A user shares a link for one week and household members vote yes or no, once each, and everyone sees the tally. Cut from the PRD epic map (E02, CAP-2) and the requirements workbook (US-13 to US-24). Stories are thin entries in `tickets/tickets.toml` until someone picks one up.

## Outcome

A user shares a link for one week and household members vote yes or no, once each, and everyone sees the tally.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Household input: share of shared plans with votes from at least 2 people | none yet | 40% | 60% | 80% | Weekly: shared plans with 2 or more distinct voters, divided by shared plans | all stories |

## Invariants

- **INV-2 — One vote each:** The system shall count one vote per person per planned meal, and a person may change it until the vote window closes. Without a login, this is enforced loosely (by name or device).
- **INV-3 — Vote window:** The system shall open one vote window of one hour for the whole plan when the link is shared, and shall close it after one hour or when the planner decides, using the server clock.
- **INV-4 — Votes are visible:** The system shall show every vote to everyone who has the plan link.
- **INV-5 — Voters only vote:** IF a person without an Xtra account opens the plan link, THEN the system shall allow voting only, and shall not allow adding, suggesting or productising.
- **INV-14 — Popular:** The system shall rank meals by yes votes minus no votes, and IF two meals tie, THEN the system shall show them as tied and leave the choice to the planner.
- **INV-15 — Suggestions:** IF a logged-in user who is not the planner suggests a meal, THEN the system shall show it in the plan only after the planner approves it.
- **INV-16 — Link:** The system shall make the share link unguessable, shall expire it after 7 days, and shall let the planner turn it off. Votes are shown by voter name.
- **INV-17 — Edits during voting:** IF the planner removes a proposed meal while voting is open, THEN the system shall discard its votes and tell voters why; IF the planner moves it, THEN the system shall keep its votes.
- **INV-20 — A plan is one week:** The system shall hold a plan as exactly one ISO week (Monday to Sunday, so 1 to 3 January 2027 belong to week 2026-W53), and the share link shall share that week only. Days that cross a week boundary belong to two plans, each with its own link.
- **INV-21 — Vote record:** The system shall keep each vote as its own record tied to one planned meal (which holds its plan, day, slot and catalogue recipe `@id`) and one voter name, so the same recipe planned twice on one day, in two slots, has two separate sets of votes.
- **INV-24 — Decision closes voting:** WHEN the planner decides on a proposed meal, the system shall close voting for the whole plan.

## Done when

- Two people vote on a day's meals and all see the tally; late votes are refused; the planner can decide at any time (OKR-1; INV-3, INV-5).

## Boundaries

- Non-goal: real login for voters, checkout or payment, and groups outside a household (PRD Scope).
- Touch point: the Collect and Go basket is a stub in the exercise.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/initiative-collaborative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Epic map (E02)
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories and Test Cases (US-13 to US-24)

## Notes

- Decision: epic and story split taken from the PRD epic map and the requirements workbook, 2026-12-29 (Suresh, PO).
