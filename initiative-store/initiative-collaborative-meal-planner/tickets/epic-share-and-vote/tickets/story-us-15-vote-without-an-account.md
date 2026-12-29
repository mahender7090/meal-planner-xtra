---
tracker_id: ""
id: 3
type: story
title: "US-15 Vote without an account"
parent: "epic-share-and-vote"
covers: ["REQ-8.1", "REQ-8.2", "REQ-8.3", "REQ-8.7"]
okrs: []
invariants: ["INV-2", "INV-5", "INV-16", "INV-21"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [2]
assignee: ""
refined: false
hitl: false
risk: medium
---

# US-15 Vote without an account

## Description

As Voter (household member with the link), I want to open the link without logging in, give my name and vote yes or no once per recipe and day, so that my preference counts without an account. Priority in the workbook: Must have.

## Requirements

- **REQ-8.1 — Vote without login:** WHEN a voter opens the link, the system shall let the voter vote yes or no on a proposed meal for a day without logging in.
- **REQ-8.2 — Voter name:** WHEN a voter votes, the system shall ask for the voter's name.
- **REQ-8.3 — One vote per recipe and day:** The system shall keep one vote per voter per recipe and day.
- **REQ-8.7 — Vote record:** The system shall keep each vote as its own record tied to one plan, one day, one catalogue recipe by @id and one voter name.

## Invariants & Boundaries

- Binding invariants: `INV-2` (One vote each)
- `INV-5` (Voters only vote)
- `INV-16` (Link)
- `INV-21` (Vote record)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-30 (REQ-8.1) | Voting | A person with the link and no Xtra account can open it and vote yes or no on a proposed meal without logging in. | Automated test at the public interface, or live app check with demo data |
| TC-MP-31 (REQ-8.2) | Voting | A voter gives a name before voting, and the vote is shown with that name. | Automated test at the public interface, or live app check with demo data |
| TC-MP-32 (REQ-8.3) | Voting | A second vote by the same voter on the same recipe and day does not add a vote: that voter has one vote for that recipe and day. | Automated test at the public interface, or live app check with demo data |
| TC-MP-33 (REQ-8.7) | Voting | Each vote is kept as its own record tied to one plan, one day, one recipe @id and one voter name, so the same recipe proposed on two days has two separate sets of votes. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-30: A person with the link and no Xtra account can open it and vote yes or no on a proposed meal without logging in. AC-MP-31: A voter gives a name before voting, and the vote is shown with that name. AC-MP-32: A second vote by the same voter on the same recipe and day does not add a vote: that voter has one vote for that recipe and day. AC-MP-33: Each vote is kept as its own record tied to one plan, one day, one recipe @id and one voter name, so the same recipe proposed on two days has two separate sets of votes.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-15)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Assumption: the requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet (the epic is unrefined). To be confirmed by the PO at approval.
