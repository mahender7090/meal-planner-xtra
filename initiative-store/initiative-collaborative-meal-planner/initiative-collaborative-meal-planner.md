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
- **INV-2 — One vote each:** The system shall count one vote per person per planned meal, and a person may change it until the vote window closes. Without a login, this is enforced loosely (by name or device).
- **INV-3 — Vote window:** The system shall open one vote window of one hour for the whole plan when a link is created, and shall close it after one hour or when the planner decides, using the server clock. A vote at exactly the closing time is refused.
- **INV-3a — No votes:** IF nobody votes within the vote window, THEN the system shall let the planner choose without votes.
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
- **INV-19 — Brief working rules:** The system shall read "today" from the device clock in the Europe/Brussels time zone, shall open on the week that contains today, shall let the user step to the previous and next week, shall show screen text in English while recipe content stays as in the Dutch catalogue, and shall keep stored data after the browser or app is fully closed and reopened in a normal window. It shall need no installs beyond what a locked-down work laptop already has.
- **INV-20 — A plan is one week:** The system shall hold a plan as exactly one ISO week (Monday to Sunday, so 1 to 3 January 2027 belong to week 2026-W53), and the share link shall share that week only. Days that cross a week boundary belong to two plans, each with its own link.
- **INV-21 — Vote record:** The system shall keep each vote as its own record tied to one planned meal (which holds its plan, day, slot and catalogue recipe `@id`) and one voter name, so the same recipe planned twice on one day, in two slots, has two separate sets of votes.
- **INV-23 — Same recipe twice:** The system shall allow the same recipe twice on one day as two separate meals only in different meal slots, and IF the user adds the same recipe twice to the same slot of the same day, THEN the system shall save nothing and tell the user. IF the user saves twice, THEN the system shall create one meal only.
- **INV-28 — Meal slots:** The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), shall require a slot for every meal, and shall allow one slot to hold several different recipes (for example a dinner of starter, main and dessert). The week view shall group a day's meals by slot.
- **INV-24 — Decision closes voting:** WHEN the planner decides on a proposed meal, the system shall close voting for the whole plan.
- **INV-25 — Piece yields:** The system shall scale a recipe yielded in persons by the people count. A recipe yielded in pieces without persons (for example "25 stuks") shall not be scaled by the people count; the planner sets the number of batches (default 1). [ASSUMPTION: default chosen to avoid 100 cookies for 4 people (analyst U-P1); the PM to review.]
- **INV-26 — Merge by product:** The system shall merge ingredient lines that match the same mock product, and IF a line matches no product, THEN the system shall keep it as a separate line and mark it "no product found".
- **INV-27 — Pack size:** The system shall give each mock product a pack size and unit, and shall express basket quantities as packs rounded up.
- **INV-29 — List contents:** The system shall put only chosen meals on the shopping list. Meals in a solo plan are chosen from the start, and proposed meals stay off the list.
- **INV-30 — Basket coverage:** The system shall keep a list line that cannot go to the basket (no matching product, or a unit that does not match the pack unit) on the list, marked "no product found" or "unit does not match". About half of the recipe lines (56 of 120 with an amount, against the draft catalogue) stay on the list this way, and the PM accepts this for the exercise. OKR-3 is measured on the lines that can go.
- **INV-31 — Voter identity:** The system shall identify a voter by a device token, and the name a voter enters shall be only a label. (Analyst suggestion, accepted.)
- **INV-32 — Rounding:** The system shall round up countable lines (eggs, shallots, onions, "teentjes", "takjes") to whole units, shall merge lines before rounding, shall round half up to one decimal, and shall count packs from the exact amount. (Analyst suggestion accepted for countable lines; the other rounding rules are defaults, to review.)
- **INV-33 — Matching and units:** The system shall drop a leading unit word before matching a name ("takjes tijm" matches tijm), shall split "X en Y" into two lines, shall ignore spaces around a hyphen and treat "teentje" and "teentjes" as one unit, and shall leave water off the shopping list. It shall convert units only within a family (ml, cl, dl, l; g, kg) and not el or kl. A "to taste" line shall stay on the list without quantity, shall not merge with a quantified line and shall not go to the basket. (Matching rules: analyst suggestion accepted. Unit and "to taste" rules: defaults, to review.)
- **INV-34 — People count:** The system shall default the people count to 4 and accept whole numbers from 1 to 20, and IF the value is invalid, THEN the system shall refuse it and tell the user. (Default, to review.)
- **INV-35 — Votes and edits:** The system shall freeze votes when the window closes, shall discard a meal's votes when the meal is removed, and shall keep them when it is moved. WHEN the planner chooses one meal, the other proposed meals of that day shall stay proposed. (Defaults; the last rule confirmed by the PM.)
- **INV-36 — Suggestions:** WHEN the planner approves a suggestion, the system shall add it as a proposed meal, the planner shall pick its slot, and the planner may approve after the window closed. (Default, to review.)
- **INV-37 — Plan lifecycle:** The system shall keep a plan "shared" after its link ends, shall not turn a chosen meal back into proposed (the planner removes it and adds it again), shall let the planner share the plan again with a new link and a new vote window, shall let a move change the day and the slot (INV-23 still applies), and shall show tied meals in the order they were proposed. A link shall work up to, but not including, 7 days after creation. (Defaults, to review.)
- **INV-22 — List language:** The system shall show shopping list labels in English and ingredient and product names as in the Dutch recipes, and the mock product catalogue shall use the Dutch names so a lookup by name works.
- **INV-18 — Scaling:** The system shall leave an ingredient without a quantity as "to taste" and shall not scale it, shall scale piece-based yields in proportion and round up to whole pieces, shall merge the same units across recipes (g with g, l with l), and shall show amounts rounded to one decimal.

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
