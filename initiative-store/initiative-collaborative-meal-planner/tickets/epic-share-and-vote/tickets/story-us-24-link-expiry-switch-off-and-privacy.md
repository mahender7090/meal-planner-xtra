---
tracker_id: ""
id: 12
type: story
title: "US-24 Link expiry, switch-off and privacy"
parent: "epic-share-and-vote"
covers: ["REQ-12.1", "REQ-12.2", "REQ-12.3"]
okrs: []
invariants: ["INV-16", "INV-37"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-24 Link expiry, switch-off and privacy

## Description

As Xtra app user (planner), I get the share link to be impossible to guess, to expire after 7 days and to be turned off by me, so that only the people I share with can see my plan and votes. Priority in the workbook: Should have.

## Requirements

- **REQ-12.1 — Unguessable link:** The system shall create share links that cannot be guessed.
- **REQ-12.2 — Link expires:** The system shall expire a share link after 7 days.
- **REQ-12.3 — Link off:** The system shall let the planner turn a share link off.

## Invariants & Boundaries

- Binding invariants: `INV-16` (Link)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-37` (Plan lifecycle): a plan stays shared after the link ends, can be shared again with a new link and window, ties show in proposal order, a link works for under 7 days

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-48 (REQ-12.1) | Link control | Links created for two plans show no predictable pattern, and a link with one character changed opens nothing. | Automated test at the public interface, or live app check with demo data |
| TC-MP-49 (REQ-12.2) | Link control | A share link opens the plan for 7 days after it is created, and after that it opens nothing. | Automated test at the public interface, or live app check with demo data |
| TC-MP-50 (REQ-12.3) | Link control | After the planner turns the link off, opening it shows no plan and accepts no votes. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-48: Links created for two plans show no predictable pattern, and a link with one character changed opens nothing. AC-MP-49: A share link opens the plan for 7 days after it is created, and after that it opens nothing. AC-MP-50: After the planner turns the link off, opening it shows no plan and accepts no votes.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-24)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-37. Status and approval unchanged.
