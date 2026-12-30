---
tracker_id: ""
id: 2
type: story
title: "US-14 One-hour vote window on the server clock"
parent: "epic-share-and-vote"
covers: ["REQ-7.3", "REQ-7.4"]
okrs: []
invariants: ["INV-3", "INV-37"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-14 One-hour vote window on the server clock

## Description

As Xtra app user (planner), I get one vote window of one hour to open for the whole plan when I share the link, timed by the server clock, so that everyone knows how long they have to vote and sees the same window. Priority in the workbook: Must have.

## Requirements

- **REQ-7.3 — One-hour window:** WHEN the planner shares the link, the system shall open one vote window of one hour for the whole plan.
- **REQ-7.4 — Server clock:** The system shall time the vote window by the server clock.

## Invariants & Boundaries

- Binding invariants: `INV-3` (Vote window)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-37` (Plan lifecycle): a plan stays shared after the link ends, can be shared again with a new link and window, ties show in proposal order, a link works for under 7 days

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-28 (REQ-7.3) | Vote window | When the link is shared, one vote window of one hour opens for the whole plan, and no separate window opens for a day or a meal. | Automated test at the public interface, or live app check with demo data |
| TC-MP-29 (REQ-7.4) | Vote window | The window opens and closes by the server clock: a voter whose device clock is wrong still sees voting close one hour after the link was shared. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-28: When the link is shared, one vote window of one hour opens for the whole plan, and no separate window opens for a day or a meal. AC-MP-29: The window opens and closes by the server clock: a voter whose device clock is wrong still sees voting close one hour after the link was shared.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-14)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-37. Status and approval unchanged. INV-3 wording now: window opens when the link is created; a vote at exactly the closing time is refused.
