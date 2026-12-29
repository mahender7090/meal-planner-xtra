---
tracker_id: ""
type: initiative
title: "Households plan meals together and turn the plan into a shopping list"
covers: []
okrs: ["OKR-1", "OKR-2", "OKR-3"]
sources: ["initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md", "initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx", "initiative-store/initiative-collaborative-meal-planner/handoff-to-john-open-questions.md", "initiative-store/solution-design-meal-planner/solution-design-meal-planner.md"]
companions: ["initiative-store/initiative-collaborative-meal-planner/e01-business-rule-examples.md", "initiative-store/initiative-collaborative-meal-planner/mock-product-catalogue.md", "initiative-store/initiative-collaborative-meal-planner/pm-answers-to-architect-questions.md"]
after: []
risk: medium
---

# Collaborative Meal Planner

## Description

An Xtra app user plans meals for one ISO week, alone or with their household. A shared link lets anyone vote yes or no on meals, and the planner decides. The plan then becomes a scaled shopping list that goes to the Collect and Go basket stub, or stays a list for a physical store. Cut from the PRD v1.5.0 and the requirements workbook on 2026-12-29.

## Outcome

Households decide what to eat together and shop for it in one flow, measured by OKR-1 (household input), OKR-2 (plan to list) and OKR-3 (list to basket).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Household input: share of shared plans with votes from at least 2 people | none yet | 40% | 60% | 80% | Weekly: shared plans with 2 or more distinct voters, divided by shared plans | E02 |
| OKR-2 | Plan to list: share of plans with 3 or more meals that are productised | none yet | 30% | 50% | 70% | Weekly: productised plans divided by plans with 3 or more meals | E03 |
| OKR-3 | List to basket: share of productised lists sent to the basket (a stub in the exercise) | none yet | 20% | 35% | 50% | Weekly: lists handed to the basket divided by productised lists | E04 |

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Plan meals by day | E01 | CM-1 |
| CAP-2 | Share a plan and vote | E02 | OKR-1 |
| CAP-3 | Productise a plan into a scaled list | E03 | OKR-2 |
| CAP-4 | Send a list to a basket stub, tested end to end | E04 | OKR-3 |

## Invariants

- **INV-1 — Votes advise:** The planner shall keep the final choice for every meal, whatever the votes are.
- **INV-2 — One vote each:** The system shall count one vote per person per recipe and day, and a person may change it until the vote window closes. Without a login, this is enforced loosely (by name or device).
- **INV-3 — Vote window:** The system shall open one vote window of one hour for the whole plan when the link is shared, and shall close it after one hour or when the planner decides, using the server clock.
- **INV-4 — Votes are visible:** The system shall show every vote to everyone who has the plan link.
- **INV-5 — Voters only vote:** IF a person without an Xtra account opens the plan link, THEN the system shall allow voting only, and shall not allow adding, suggesting or productising.
- **INV-6 — Recipes stay unchanged:** The system shall not change a catalogue recipe when it scales ingredient amounts for a number of people.
- **INV-7 — Week:** The system shall treat a week as Monday to Sunday, and a meal's date shall belong to the week it is added to (BR1).
- **INV-8 — Catalogue recipes only:** IF a meal does not refer to a catalogue recipe, THEN the system shall not save, propose or accept votes on it, and shall tell the user (BR2).
- **INV-9 — Empty days:** The system shall allow days with no meals (BR3).
- **INV-10 — Repeat recipes:** The system shall allow the same recipe on different dates, each planned meal having its own identity (BR4).
- **INV-11 — Saved means saved:** The system shall show a saved meal on its saved date when the week is reopened, and IF saving fails, THEN the system shall not show the meal as saved (BR5).
- **INV-12 — Edits stay local:** The system shall apply moving or removing a planned meal to that entry only (BR6).
- **INV-13 — Several meals per day:** The system shall allow several meals on one day, and a day's vote shall pick one winner while the planner may add more.
- **INV-14 — Popular:** The system shall rank meals by yes votes minus no votes, and IF two meals tie, THEN the system shall show them as tied and leave the choice to the planner.
- **INV-15 — Suggestions:** IF a logged-in user who is not the planner suggests a meal, THEN the system shall show it in the plan only after the planner approves it.
- **INV-16 — Link:** The system shall make the share link unguessable, shall expire it after 7 days, and shall let the planner turn it off. Votes are shown by voter name.
- **INV-17 — Edits during voting:** IF the planner removes a proposed meal while voting is open, THEN the system shall discard its votes and tell voters why; IF the planner moves it, THEN the system shall keep its votes.
- **INV-18 — Scaling:** The system shall leave an ingredient without a quantity as "to taste" and shall not scale it, shall scale piece-based yields in proportion and round up to whole pieces, shall merge the same units across recipes (g with g, l with l), and shall show amounts rounded to one decimal.
- **INV-19 — Brief working rules:** The system shall read "today" from the device clock in the Europe/Brussels time zone, shall open on the week that contains today, shall let the user step to the previous and next week, shall show screen text in English while recipe content stays as in the Dutch catalogue, and shall keep stored data after the browser or app is fully closed and reopened in a normal window. It shall need no installs beyond what a locked-down work laptop already has.
- **INV-20 — A plan is one week:** The system shall hold a plan as exactly one ISO week (Monday to Sunday, so 1 to 3 January 2027 belong to week 2026-W53), and the share link shall share that week only. Days that cross a week boundary belong to two plans, each with its own link.
- **INV-21 — Vote record:** The system shall keep each vote as its own record tied to one plan, one day, one catalogue recipe by `@id`, and one voter name, so the same recipe proposed on two days has two separate sets of votes.
- **INV-22 — List language:** The system shall show shopping list labels in English and ingredient and product names as in the Dutch recipes, and the mock product catalogue shall use the Dutch names so a lookup by name works.
- **INV-23 — Same recipe twice:** The system shall allow the same recipe twice on one day as two separate meals only in different meal slots, and IF the user adds the same recipe twice to the same slot of the same day, THEN the system shall save nothing and tell the user. IF the user saves twice, THEN the system shall create one meal only.
- **INV-24 — Decision closes voting:** WHEN the planner decides on a proposed meal, the system shall close voting for the whole plan.
- **INV-25 — Piece yields:** The system shall scale a recipe yielded in pieces by pieces per person (the yield divided by the recipe's persons), and where the recipe states no persons, shall use the people count as a multiplier of the recipe, rounded up to whole pieces.
- **INV-26 — Merge by product:** The system shall merge ingredient lines that match the same mock product, and IF a line matches no product, THEN the system shall keep it as a separate line and mark it "no product found".
- **INV-27 — Pack size:** The system shall give each mock product a pack size and unit, and shall express basket quantities as packs rounded up.
- **INV-28 — Meal slots:** The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), shall require a slot for every meal, and shall allow one slot to hold several different recipes (for example a dinner of starter, main and dessert). The week view shall group a day's meals by slot.

## Done when

- A user plans 3 meals on different days, each in a slot, and finds them again after a restart (CM-1, CM-2).
- Two simulated voters vote within the vote window and the planner sees the tally (OKR-1).
- A tester productises a plan of 3 meals and gets a scaled list without help (OKR-2).
- A tester sends the list to the basket stub, or keeps it as a list (OKR-3).
- One full run from plan to basket stub passes, solo and with a household vote.

## Boundaries

- Non-goal: checkout or payment, a real basket in this exercise, groups outside a household, real login for voters.
- Touch point: Collect and Go basket (stub only); owner: epic-list-to-basket.

## References

- prd — initiative-store/initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md, sections Capabilities Matrix and Epic map
- workbook — initiative-store/initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx
- architecture — initiative-store/solution-design-meal-planner/solution-design-meal-planner.md

## Notes

- Decision: tree created from the PRD and the requirements workbook, 2026-12-29 (Suresh, PO). Epic order is the PRD build order: E01, E03, E02, E04. Stories keep the workbook's US numbers in their titles.
- Decision: US-33 (household journey end to end) also waits on epic-share-and-vote, because the shared journey needs sharing and voting (added by the PO; the workbook lists only US-32).
- Decision: the insights dashboard is dropped for this exercise (Rik, PM, 2026-12-29; SD-Q13, PRD "Never" list). No epic.
