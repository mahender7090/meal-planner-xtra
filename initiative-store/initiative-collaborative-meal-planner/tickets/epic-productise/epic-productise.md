---
tracker_id: ""
type: epic
title: "Productise"
parent: "initiative-collaborative-meal-planner"
covers: ["CAP-3"]
okrs: ["OKR-2"]
invariants: ["INV-6", "INV-18", "INV-22", "INV-26", "INV-25", "INV-29", "INV-32", "INV-33", "INV-34"]
sources: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"]
companions: []
after: ["epic-plan-and-propose"]
refined: false
risk: medium
---

# Productise

## Description

A user sets the number of people and gets a scaled shopping list matched to mock products. Cut from the PRD epic map (E03, CAP-3) and the requirements workbook (US-25 to US-30). Stories are thin entries in `tickets/tickets.toml` until someone picks one up.

## Outcome

A user sets the number of people and gets a scaled shopping list matched to mock products.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-2 | Plan to list: share of plans with 3 or more meals that are productised | none yet | 30% | 50% | 70% | Weekly: productised plans divided by plans with 3 or more meals | all stories |

## Invariants

- **INV-6 — Recipes stay unchanged:** The system shall not change a catalogue recipe when it scales ingredient amounts for a number of people.
- **INV-18 — Scaling:** The system shall leave an ingredient without a quantity as "to taste" and shall not scale it, shall scale piece-based yields in proportion and round up to whole pieces, shall merge the same units across recipes (g with g, l with l), and shall show amounts rounded to one decimal.
- **INV-22 — List language:** The system shall show shopping list labels in English and ingredient and product names as in the Dutch recipes, and the mock product catalogue shall use the Dutch names so a lookup by name works.
- **INV-26 — Merge by product:** The system shall merge ingredient lines that match the same mock product, and IF a line matches no product, THEN the system shall keep it as a separate line and mark it "no product found".
- **INV-25 — Piece yields:** The system shall scale a recipe yielded in pieces by pieces per person (the yield divided by the recipe's persons), and where the recipe states no persons, shall use the people count as a multiplier of the recipe, rounded up to whole pieces.
- **INV-29 — List contents:** The system shall put only chosen meals on the shopping list. Meals in a solo plan are chosen from the start, and proposed meals stay off the list.

## Done when

- Changing the number of people changes the amounts; every list item is matched to a product or marked 'no product found' (OKR-2; INV-18, INV-26).

## Boundaries

- Non-goal: real login for voters, checkout or payment, and groups outside a household (PRD Scope).
- Touch point: the Collect and Go basket is a stub in the exercise.

## References

- parent — initiative-store/initiative-collaborative-meal-planner/initiative-collaborative-meal-planner.md, section Capabilities
- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, section Epic map (E03)
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx, tabs User stories and Test Cases (US-25 to US-30)

## Notes

- Decision: epic and story split taken from the PRD epic map and the requirements workbook, 2026-12-29 (Suresh, PO).
