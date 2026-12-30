---
tracker_id: ""
id: 1
type: story
title: "US-13 Create a share link for one week"
parent: "epic-share-and-vote"
covers: ["REQ-7.1", "REQ-7.2"]
okrs: []
invariants: ["INV-16", "INV-20", "INV-37"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: ["1.11"]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-13 Create a share link for one week

## Description

As Xtra app user (planner), I want to create a share link for my week's plan that shares that one week only, so that my household can see it and vote without an account, and sees only the week I mean. Priority in the workbook: Must have.

## Requirements

- **REQ-7.1 — Create share link:** WHEN the planner shares the week's plan, the system shall create a share link.
- **REQ-7.2 — One week per link:** The share link shall give access to one week only, and a day that crosses a week boundary shall belong to two plans, each with its own link.

## Invariants & Boundaries

- Binding invariants: `INV-16` (Link)
- `INV-20` (A plan is one week)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-37` (Plan lifecycle): a plan stays shared after the link ends, can be shared again with a new link and window, ties show in proposal order, a link works for under 7 days

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-26 (REQ-7.1) | Share link | The planner can create a share link for the open week's plan. | Automated test at the public interface, or live app check with demo data |
| TC-MP-27 (REQ-7.2) | Share link | The share link opens only that one ISO week's plan; the next week's plan is reached only through its own link. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-26: The planner can create a share link for the open week's plan. AC-MP-27: The share link opens only that one ISO week's plan; the next week's plan is reached only through its own link.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-13)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-37. Status and approval unchanged.
