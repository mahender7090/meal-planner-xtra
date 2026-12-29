---
tracker_id: ""
id: 2
type: story
title: "US-32 Solo journey end to end"
parent: "epic-list-to-basket"
covers: ["REQ-17.1"]
okrs: []
invariants: ["INV-29"]
context: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# US-32 Solo journey end to end

## Description

As Product Owner, I get one full solo run to pass: plan, productise, list, keep or send to the basket stub, so that I know the solo journey works as a whole. Priority in the workbook: Should have.

## Requirements

- **REQ-17.1 — Solo run passes:** One full solo run shall pass: plan, productise, list, keep or send to the basket stub.

## Invariants & Boundaries

- Binding invariants: `INV-29` (List contents)
- Must not change: the catalogue recipes, and any behaviour owned by another story in this epic.

## Verification

| Case / ID | Condition | Expected observable output | Check method |
| --- | --- | --- | --- |
| TC-MP-65 (REQ-17.1) | End-to-end | One full solo run passes: create a plan, add 3 meals on different days, set the number of people, get the scaled list, then keep it or send it to the basket stub. | Automated test at the public interface, or live app check with demo data |

Verify: AC-MP-65: One full solo run passes: create a plan, add 3 meals on different days, set the number of people, get the scaled list, then keep it or send it to the basket stub.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/tickets/epic-list-to-basket/epic-list-to-basket.md
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories, Business requirement and Test Cases (US-32)
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Invariants

## Notes

- Decision: approved by the PO (Suresh), 2026-12-29. The requirement IDs are the workbook's REQ numbers, because the epic has no requirement IDs of its own yet.
- Decision: updated by the PO (Suresh), 2026-12-29, after the PM's answers to the Analyst (U-P9 and S3): a solo plan needs no extra 'choose' step before productising, because solo meals are chosen from the start (INV-29). Status and approval unchanged. The verification table still uses the earlier wording and needs the QA owner to review.
