---
tracker_id: ""
type: epic
title: "List to basket stub and end-to-end tests"
parent: "initiative-collaborative-meal-planner"
covers: ["CAP-4"]
okrs: ["OKR-3"]
invariants: ["INV-27", "INV-30", "INV-29"]
sources: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
companions: []
after: ["epic-productise", "epic-share-and-vote"]
refined: false
risk: medium
---

# List to basket stub and end-to-end tests

## Description

The list goes to a basket stub or stays a list for a physical store, and the whole flow passes end to end. Cut from the PRD epic map (E04, CAP-4) and the requirements workbook (US-31 to US-33). Stories are thin entries in `tickets/tickets.toml` until someone picks one up.

## Outcome

The list goes to a basket stub or stays a list for a physical store, and the whole flow passes end to end.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | List to basket: share of productised lists sent to the basket (a stub in the exercise) | none yet | 20% | 35% | 50% | Weekly: lists handed to the basket divided by productised lists | all stories |

## Invariants

- **INV-27 — Pack size:** The system shall give each mock product a pack size and unit, and shall express basket quantities as packs rounded up.
- **INV-30 — Basket coverage:** The system shall keep a list line that cannot go to the basket (no matching product, or a unit that does not match the pack unit) on the list, marked "no product found" or "unit does not match". About half of the recipe lines (56 of 120 with an amount, against the draft catalogue) stay on the list this way, and the PM accepts this for the exercise. OKR-3 is measured on the lines that can go.
- **INV-29 — List contents:** The system shall put only chosen meals on the shopping list. Meals in a solo plan are chosen from the start, and proposed meals stay off the list.

## Done when

- One full run from plan to basket stub passes, solo and with a household vote (OKR-3; INV-27).

## Boundaries

- Non-goal: real login for voters, checkout or payment, and groups outside a household (PRD Scope).
- Touch point: the Collect and Go basket is a stub in the exercise.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/initiative-collaborative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Epic map (E04)
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories and Test Cases (US-31 to US-33)

## Notes

- Decision: epic and story split taken from the PRD epic map and the requirements workbook, 2026-12-29 (Suresh, PO).
