---
tracker_id: ""
id: 9
type: story
title: "US-21 Votes follow removed and moved meals"
parent: "epic-share-and-vote"
covers: ["REQ-6.3", "REQ-6.4"]
okrs: []
invariants: ["INV-17", "INV-35"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [3]
assignee: ""
refined: true
hitl: false
risk: medium
---

# US-21 Votes follow removed and moved meals

## Description

As Xtra app user (planner), I get votes to be discarded, with voters told why, when I remove a proposed meal while voting is open, and kept when I move it to another day, so that voters never see votes for a meal that is gone, and a change of day keeps their input. Priority in the workbook: Should have.

## Requirements

- **REQ-6.3 — Removal discards votes:** WHEN the planner removes a proposed meal while voting is open, the system shall discard its votes and tell the voters why.
- **REQ-6.4 — Move keeps votes:** WHEN the planner moves a proposed meal to another day while voting is open, the system shall keep its votes.

## Invariants & Boundaries

- Binding invariants: `INV-17` (Edits during voting)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.
- `INV-35` (Votes and edits): votes freeze at close, are discarded on removal and kept on a move; other proposed meals of the day stay proposed

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-43 (REQ-6.3) | Edits during voting | If the planner removes a proposed meal while voting is open, its votes are discarded and the voters are told why. | Automated test at the public interface, or live app check with demo data |
| TC-MP-44 (REQ-6.4) | Edits during voting | If the planner moves a proposed meal to another day while voting is open, its votes are kept. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-43: If the planner removes a proposed meal while voting is open, its votes are discarded and the voters are told why. AC-MP-44: If the planner moves a proposed meal to another day while voting is open, its votes are kept.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-share-and-vote/epic-share-and-vote.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-21)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers to the Analyst (U-V2): votes belong to one planned meal, so they follow that meal when it is moved, and are discarded with it when it is removed (INV-21). Status and approval unchanged. The verification table still uses the earlier wording and needs the QA owner to review.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PRD gained INV-35. Status and approval unchanged.
