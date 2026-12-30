---
title: "Collaborative Meal Planner"
template: prd
label: "Initiative PRD"
version: 1.5.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../../exercise/01-lean-business-case.md
  - ../../exercise/02-scope-and-requirements.md
  - ../../exercise/03-information-model.md
  - ../../exercise/04-business-rules.md
  - ../../exercise/05-customer-journey.md
  - handoff-to-john-open-questions.md
---

# Collaborative Meal Planner

## Table of Contents

- [Problem and users](#problem-and-users)
- [OKRs](#okrs)
- [Scope and non-goals](#scope-and-non-goals)
- [Invariants](#invariants)
- [Shared nouns and seams](#shared-nouns-and-seams)
- [Journeys](#journeys)
- [Capabilities Matrix](#capabilities-matrix)
- [Epic map](#epic-map)
- [Deferred decisions and risks](#deferred-decisions-and-risks)

## Problem and users

Built on the Xtra exercise brief ([business case](../../exercise/01-lean-business-case.md), [scope](../../exercise/02-scope-and-requirements.md)). Any user of the Xtra app can plan meals for one week (Monday to Sunday), alone or with other people.

**Problem.** Deciding what to cook this week is one job, and buying the ingredients is another. People who cook for others often lack input from family members, and have no easy way to turn a plan into a shopping list or basket.

**What this is.** A meal planner that works alone or together. A user plans meals for one week (Monday to Sunday). They can share a link so others vote on meals. The planner sees which meals are most popular and decides. They then productise the plan: set how many people will eat, and get a scaled shopping list.

**Who it serves.** Two kinds of person, split by what they may do:
- **User** (an Xtra app user). Creates plans, adds meals, and productises. Plans alone, or shares the link to get votes and see what is popular. A user who is not the planner may suggest a meal into someone else's plan; it appears only after the planner approves it.
- **Voter** (anyone with the link, no account needed). Votes yes or no on meals for a day, and sees everyone's votes. Cannot add or suggest meals, and cannot productise.

**Non-users.** Groups outside a household, such as events or offices (decided, closes OQ-2). In the exercise, one real planner is used and voters are simulated named people the demo can switch to.

## OKRs

**Objective:** Households decide what to eat together and shop for it in one flow.

[ASSUMPTION: all numbers below are the PM's proposals and the PM has not reacted to them yet.]

| ID | Key result | Passable | Good | Excellent | Post-launch measure | Epics |
|---|---|---|---|---|---|---|
| OKR-1 | **Household input.** Share of shared plans with votes from at least 2 people. | 40% | 60% | 80% | Weekly: shared plans with 2 or more distinct voters, divided by shared plans. | E02 |
| OKR-2 | **Plan to list.** Share of plans with 3 or more meals that are productised. | 30% | 50% | 70% | Weekly: productised plans divided by plans with 3 or more meals. | E03 |
| OKR-3 | **List to basket.** Share of productised lists sent to the Collect and Go basket (a stub in the exercise). | 20% | 35% | 50% | Weekly: lists handed to the basket divided by productised lists. | E04 |

**How each key result is checked in the exercise** (the exercise has one planner and simulated voters, and no production):

| ID | Exercise check | Post-launch measure |
|---|---|---|
| OKR-1 | Two simulated voters vote on a plan within the vote window, and the planner sees the tally. | The weekly share in the table above. |
| OKR-2 | A tester productises a plan of 3 meals and gets a scaled list without help. | The weekly share in the table above. |
| OKR-3 | A tester sends the list to the basket stub, or keeps it as a list. | The weekly share in the table above. |

[ASSUMPTION: these exercise checks are the PM's proposals.]

**Counter-metric CM-1 — first plan stays fast.** At least 8 of 10 testers schedule three meals on different days within three minutes without help (the brief's KR1). It keeps OKR-1 and OKR-2 honest: new features must not slow the basics. Measured in a first-use task.

**Counter-metric CM-2 — plans are findable.** At least 9 of 10 testers reopen the plan and name what is scheduled on a given day within 30 seconds (the brief's KR2). It keeps OKR-1 honest: sharing must not make a plan harder to find. Measured in a separate retrieval task.

**Counter-metric CM-3 — repeat planning.** At least 4 of 10 pilot users who plan in week one also schedule a meal for the following week (the brief's KR3). An early signal, measured only after launch in a two-week pilot. It keeps OKR-2 honest: a list that is used once is not enough.

## Scope and non-goals

**Scope deviation (confirmed by Rik Behaeghe, PM, 2026-12-29, at the facilitator's request):** the exercise brief lists household sharing, real login, shopping lists and checkout as out of scope, and assumes one simulated customer. This initiative deliberately includes sharing, voting and a shopping list that goes to the existing basket.

**In now**
- Create a plan for one week, and add meals to days.
- Share a link so anyone can vote yes or no, once each, and see all votes.
- Planning basics from the brief (R1 to R5): week view and stepping, saved meals on the right days, recipe details, and move or remove a meal.
- Productise: choose the number of people and get a scaled shopping list, using a mock product catalogue defined by the PM and matched by ingredient name.
- Send the list to a **stub** of the Collect and Go basket, or keep it as a list for a physical store. The real basket is not in the exercise files.
- End-to-end testing of the whole flow, from plan to basket.

**Later**
- The real Collect and Go basket handoff. The exercise uses a stub (E04).

**Never**
- An insights dashboard (dropped by the PM, 2026-12-29).
- Checkout or payment, and a real basket in this exercise.
- Groups outside a household (events, offices).
- Real login for voters.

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

## Shared nouns and seams

| Noun | What it is | States | Record held by |
|---|---|---|---|
| Plan | A user's meals for one ISO week (Monday to Sunday) | draft, shared, productised | This initiative |
| Meal | A catalogue recipe placed on a day | proposed, chosen | This initiative (recipe stays in the catalogue) |
| Vote | One person's yes or no on a meal for a day | cast | This initiative |
| Share link | The URL that lets anyone vote on a plan; it lives 7 days (INV-16), and the vote window of one hour is separate | active, expired, turned off | This initiative |
| Shopping list | Scaled ingredients matched to products | list mode, sent to basket | This initiative |
| Product | A mock catalogue item that matches an ingredient | n/a | Mock catalogue (this initiative) |
| Basket | A stub of the Collect and Go basket | n/a | Stub (this initiative) |

```mermaid
flowchart LR
  Recipes[Recipe catalogue, read-only] --> Plan
  Plan --> Votes[Share link and votes]
  Plan --> List[Shopping list]
  Mock[Mock product catalogue] --> List
  List --> Basket[Basket stub]
```

| Seam | What crosses | Other side owned by |
|---|---|---|
| Recipe catalogue | Recipe by `@id`, read at display time | Exercise data (read-only) |
| Basket (stub) | Product lines and quantities | A stub in this exercise; the real basket is not in the exercise files |

## Journeys

Epics here are provisional (E01 Plan and propose, E02 Share and vote, E03 Productise, E04 List to basket).

**UJ-1 — Solo week.** A user plans alone.
1. Creates a plan for one week. (E01)
2. Adds a meal to each day. (E01)
3. Productises: sets how many people will eat, and ingredient amounts scale. (E03)
4. Gets a shopping list. (E03)
5. Keeps the list for a physical store, or converts it to a Collect and Go basket. (E04)

**UJ-2 — Household vote.** A user wants input from the household.
1. Creates a plan and proposes meals for given days. (E01)
2. Shares a link to the plan. (E02)
3. Anyone with the link votes yes or no on meals per day, once each, and sees everyone's votes. (E02)
4. After the one-hour window, or when the user decides, the user sees what is popular and adds the chosen meal to a day. If nobody voted, the user chooses alone. (E01, E02)
5. Continues as UJ-1 from productising. (E03, E04)

## Capabilities Matrix

| ID | Capability | Owning Epics | OKRs Moved |
|---|---|---|---|
| CAP-1 | Plan meals by day | E01 | CM-1 |
| CAP-2 | Share a plan and vote | E02 | OKR-1 |
| CAP-3 | Productise a plan into a scaled list | E03 | OKR-2 |
| CAP-4 | Send a list to a basket stub, tested end to end | E04 | OKR-3 |

## Epic map

### E01: Plan and propose
CAP-1. A user creates a plan and adds meals to days, alone. It carries the brief's R1 to R5, with the first slice (one recipe on one date, saved across a restart, with recipe details) built first. Check: a user can create a plan, add 3 meals on different days and find it again. Moves CM-1. Needs nothing.

Saved for this epic: none yet.

### E02: Share and vote
CAP-2. A user shares a link and voters vote yes or no. Check: two people vote on a day's meals and all see the tally. Moves OKR-1. Needs E01.

Saved for this epic:
- One-hour vote window; if nobody votes, the planner chooses.
- One vote per person per recipe and day, loosely enforced.

### E03: Productise
CAP-3. A user sets the number of people and gets a scaled list. Check: changing the number changes the amounts. Moves OKR-2. Needs E01.

Saved for this epic:
- Uses a mock product catalogue.

### E04: List to basket stub and end-to-end tests
CAP-4. The list goes to a basket stub, or stays a list. Check: one full run from plan to basket stub passes. Moves OKR-3. Needs E03.

Saved for this epic:
- End-to-end testing of the whole flow.

**Build order: E01, E03, E02, E04.** E01 comes first because every other epic needs a plan. Productise (E03) comes before share and vote (E02), so the solo flow works before anything needs a shared backend.

## Deferred decisions and risks

| ID | Decision or question | Owner | Needed by |
|---|---|---|---|
| OQ-3 | **Settled by the architect (Anand, 2026-12-29).** Sharing is real in logic and local in deployment (one machine, localhost). The vote clock is the server's, so it is the same for everyone. The Voter is shown in a second browser profile or tab on a real link page. The basket is a mock in the exercise. See Decisions D1 and D3 and the basket hand-off proposal in [the solution design](../../solution-design-meal-planner/solution-design-meal-planner.md). | Architect | Done |
| OQ-4 | **Closed.** The scope deviation (sharing, voting, shopping list and basket) is confirmed by Rik Behaeghe (PM) on 2026-12-29, at the facilitator's request. | PM | Done |

OQ-1 (suggestions, planner approves) and OQ-2 (household only) are settled: see INV-15 and Scope.

**Risks**
- The real basket is not in the exercise files. Mitigation: E04 is a stub.
- This initiative goes beyond the exercise brief (sharing, voting, basket). Mitigation: flag it to the PO, architect and facilitator.
- Loose vote enforcement without a login can be gamed. Mitigation: accepted for household use.
