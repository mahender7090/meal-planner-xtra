---
title: "E01 business rules: worked examples"
status: draft
created: "2026-12-29"
updated: "2026-12-29"
version: 2
author: "John-John Clause (Analyst), with Mary"
covers: INV-7 to INV-12 (exercise rules BR1 to BR6), plus INV-23 and INV-28 (same recipe twice, meal slots)
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - tickets/epic-plan-and-propose/tickets/ (stories US-01 to US-10)
  - ../exercise/02-scope-and-requirements.md
  - ../exercise/03-information-model.md
  - ../exercise/04-business-rules.md
  - ../exercise/data/recipes/
---

# E01 business rules: worked examples

**Purpose.** Turn the planning rules into concrete examples on real catalogue data, so stories and acceptance criteria can be checked against them. **Status: draft, to confirm with the team.**

**What changed in version 2** (after the PO's stories and the PM's answers of 2026-12-29):
- **Meal slots are now part of every example.** Every planned meal sits in breakfast, lunch or dinner, and a meal cannot be saved without a slot (INV-28, US-05).
- **The two rules left open in version 1 are decided** (INV-23, US-05): the same recipe twice on one day, and pressing Save twice. They now have examples (section INV-23).
- Message wording and the out-of-week handling that version 1 marked as assumptions are now backed by US-04 and US-05. What is still an assumption is tagged below.
- A new gap, found while checking the stories against each other, is listed under [Still open](#still-open).

**Not covered.** The voting and sharing rules (see `e02-voting-rule-examples.md`).

Tags: **[PRD]** = stated in the PRD, brief or a story. **[ASSUMPTION]** = my reading, to confirm.

## Data used in every example

**Demo week:** Monday 4 January 2027 to Sunday 10 January 2027 (ISO week 2027-W01).

| Day | Date | Week it belongs to |
|---|---|---|
| Sun | 3 Jan 2027 | 2026-W53 (outside the demo week) |
| **Mon** | **4 Jan 2027** | **2027-W01 (first day)** |
| Tue | 5 Jan 2027 | 2027-W01 |
| Wed | 6 Jan 2027 | 2027-W01 |
| Thu | 7 Jan 2027 | 2027-W01 |
| Fri | 8 Jan 2027 | 2027-W01 |
| Sat | 9 Jan 2027 | 2027-W01 |
| **Sun** | **10 Jan 2027** | **2027-W01 (last day)** |
| Mon | 11 Jan 2027 | 2027-W02 (outside the demo week) |

**Meal slots:** every day has three, shown in this order: breakfast, lunch, dinner.

**Recipes (all from `data/recipes/`, never copied into the plan):**

| Short name | Name (Dutch, as in the catalogue) | `@id` | Category |
|---|---|---|---|
| Risotto | Pompoenrisotto met pecorino | `urn:xtra:mealplanner:fixture:libelle-lekker-1991` | Hoofdgerecht |
| Stoofpot | Hindestoofpot met vijgen en chocolade | `urn:xtra:mealplanner:fixture:libelle-lekker-79605` | Hoofdgerecht |
| Cake | Marmercake met chocoladeglazuur | `urn:xtra:mealplanner:fixture:libelle-lekker-14473` | Dessert |
| Kroketjes | Camembertkroketjes | `urn:xtra:mealplanner:fixture:libelle-lekker-90338` | Hapje |

**Not in the catalogue:** *Buche met kerstboompjes van marsepein* (`…libelle-lekker-buche-met-kerstboompjes-van-marsepein`) sits in `data/pending/`, which the data README says is not part of the exercise catalogue.

**Course versus slot.** A recipe's category (Hapje, Voorgerecht, Hoofdgerecht, Dessert) is only a filter for browsing. The slot says when the meal is eaten. A dinner may hold a starter, a main and a dessert. **[PRD: PM's answer to UX-Q1, 2026-12-29]**

---

## INV-7 · BR1 · A week is Monday to Sunday; a meal's date belongs to its week

> The system shall treat a week as Monday to Sunday, and a meal's date shall belong to the week it is added to.

| # | Given | When | Then |
|---|---|---|---|
| 7.1 | The week of 4 Jan 2027 is open | Risotto is planned for dinner on **Mon 4 Jan** (first day) | Saved in week 2027-W01. |
| 7.2 | The week of 4 Jan 2027 is open | Cake is planned for lunch on **Sun 10 Jan** (last day) | Saved in week 2027-W01. **[PRD: US-01 uses exactly this case]** |
| 7.3 | The week of 4 Jan 2027 is open | A meal is submitted for dinner on **Sun 3 Jan** (day before the week) | **Not saved.** The planner sees a message that the date is not in this week. The week shows the same meals as before. **[PRD: US-04, TC-MP-09]** |
| 7.4 | The week of 4 Jan 2027 is open | A meal is submitted for dinner on **Mon 11 Jan** (day after the week) | Not saved, same message as 7.3. **[PRD: US-04]** |
| 7.5 | The planner steps back one week from 4 Jan | The week view opens | It shows **2026-W53, Mon 28 Dec 2026 to Sun 3 Jan 2027**. **[PRD: 1 to 3 Jan 2027 belong to 2026-W53, not 2027-W01]** |
| 7.6 | Week 2026-W53 is open | Risotto is planned for dinner on **Fri 1 Jan 2027** | Saved in 2026-W53. It does **not** appear in week 2027-W01. |
| 7.7 | Cake is planned for lunch on Sun 3 Jan and Stoofpot for dinner on Mon 4 Jan | Both weeks are opened in turn | Two weeks, two plans. Sun 3 Jan shows only in 2026-W53, Mon 4 Jan only in 2027-W01. **[PRD INV-20: days across a week boundary belong to two plans]** |
| 7.8 | The device clock shows Thu 7 Jan 2027, 12:00 Brussels time, and the planner opens the app for the first time | The planner opens | The week view opens on **2027-W01**, the week containing today. **[PRD: US-01, INV-19]** |

**What this means for the story:** the week view offers only the seven days of the open week, so 7.3 and 7.4 are the safety net behind the screen.

## INV-8 · BR2 · A planned meal must refer to a catalogue recipe

> If a meal does not refer to a catalogue recipe, the system shall not save it and shall tell the user.

| # | Given | When | Then |
|---|---|---|---|
| 8.1 | Week of 4 Jan open | Risotto (`…1991`) is planned for dinner on Tue 5 Jan | Saved. The entry stores only the recipe `@id`, the date and the slot. |
| 8.2 | Risotto is planned for dinner on Tue 5 Jan | A meal for dinner on Wed 6 Jan refers to `urn:xtra:mealplanner:fixture:libelle-lekker-99999` (no such record) | **Not saved.** The planner sees a message that the recipe is not in the catalogue. The week shows the same meals as before. **[PRD: US-04, TC-MP-08]** |
| 8.3 | Week of 4 Jan open | The *Buche met kerstboompjes van marsepein* (in `pending/`, not in the catalogue) is selected | **Not saved**, same message as 8.2. |
| 8.4 | Week of 4 Jan open | A day and slot are chosen but no recipe is selected | **Not saved.** The planner is told a recipe is needed. **[ASSUMPTION: "no recipe" counts as an invalid selection; no story covers it yet]** |

Screen text is English; recipe names stay Dutch.

## INV-28 · Meal slots (new in version 2)

> The system shall place every planned meal in one of three meal slots of its day (breakfast, lunch or dinner), shall require a slot for every meal, and shall allow one slot to hold several different recipes.

| # | Given | When | Then |
|---|---|---|---|
| 28.1 | The add-meal screen is open | The planner looks at the slot choices | Exactly three are offered: breakfast, lunch and dinner. **[PRD: US-05, TC-MP-74]** |
| 28.2 | Week 2027-W01 has no planned meals | The planner chooses Risotto for Tue 5 Jan, chooses no slot, and tries to save | **Not saved.** The planner sees a message to choose breakfast, lunch or dinner. The week still has no planned meals. **[PRD: US-05, TC-MP-74]** |
| 28.3 | Week 2027-W01 has no planned meals | The planner adds Kroketjes, then Risotto, then Cake, all to **dinner** on Tue 5 Jan | Dinner on Tue 5 Jan lists all three. Breakfast and lunch on Tue 5 Jan show as empty. **[PRD: US-05, TC-MP-75]** |
| 28.4 | Risotto is in breakfast and dinner on Tue 5 Jan, and Kroketjes is in dinner on Tue 5 Jan | The planner opens week 2027-W01 | Tue 5 Jan shows breakfast, lunch, dinner in that order. Breakfast: Risotto. Lunch: empty. Dinner: Risotto and Kroketjes. **[PRD: US-05, TC-MP-67]** |

## INV-9 · BR3 · Empty days are valid

> The system shall allow days with no meals.

| # | Given | When | Then |
|---|---|---|---|
| 9.1 | A brand-new, empty week 2027-W01 | The planner opens it | All seven days show, each empty, and nothing is treated as an error. |
| 9.2 | The same empty week | The planner plans only Risotto for dinner on Wed 6 Jan and leaves | Saved. The other six days are shown as empty days, with no error message. **[PRD: US-01]** |
| 9.3 | Wed 6 Jan holds Risotto | The planner returns later and adds Cake for lunch on Sat 9 Jan | Saved. The week now has two meals and five empty days. |

## INV-10 · BR4 · The same recipe on different dates, each meal its own identity

> The system shall allow the same recipe on different dates, each planned meal having its own identity.

| # | Given | When | Then |
|---|---|---|---|
| 10.1 | Week of 4 Jan open | Risotto is planned for dinner on **Tue 5 Jan** and again for dinner on **Thu 7 Jan** | Two planned meals, each with its own identity, both referring to `…1991`. The recipe remains one record. **[PRD: US-05, TC-MP-10; also the information model's own example]** |
| 10.2 | The two entries from 10.1 exist | The planner removes the Thursday entry | Tuesday is untouched. The recipe record is untouched. The planner removed one planned meal, not the recipe. |
| 10.3 | Risotto is planned for dinner on Tue 5 Jan | The planner opens the planned meal | The recipe details come from the catalogue entry for `…1991`, read at that moment. Nothing was copied into the plan. |

## INV-23 · Same recipe twice, and saving twice (new in version 2)

> The system shall allow the same recipe twice on one day as two separate meals only in different meal slots. If the user adds the same recipe twice to the same slot of the same day, the system shall save nothing and tell the user. If the user saves twice, the system shall create one meal only.

This settles both questions the exercise brief left to the team. **[PRD: INV-23; US-05 approved by the PO, 2026-12-29]**

| # | Given | When | Then |
|---|---|---|---|
| 23.1 | Week 2027-W01 has no planned meals | The planner adds Risotto to **breakfast** and then to **lunch** on Tue 5 Jan | Two separate planned meals on Tue 5 Jan, one under breakfast and one under lunch. **[PRD: US-05, TC-MP-68]** |
| 23.2 | Risotto is planned for dinner on Tue 5 Jan | The planner starts a new meal and adds Risotto to **dinner on Tue 5 Jan** again | **Not saved.** The planner sees a message that this recipe is already planned for dinner on this day. Dinner on Tue 5 Jan lists Risotto only once. **[PRD: US-05, TC-MP-69]** |
| 23.3 | Week 2027-W01 is open, and the planner has chosen Risotto for dinner on Tue 5 Jan | The planner presses Save **twice**, one directly after the other | The meal is saved **once**. Dinner on Tue 5 Jan lists Risotto only once. **No error message.** **[PRD: US-05, TC-MP-70]** |
| 23.4 | Risotto is planned for dinner on Tue 5 Jan | The planner adds Risotto to dinner on **Thu 7 Jan** | Saved as a second planned meal (rule 10.1). Only the *same day and same slot* is refused. |

**How the product tells 23.2 from 23.3** (the brief's question 4). Both look like "the same recipe, day and slot arriving twice". They differ in the **meal's own identity**: in 23.3 both presses carry the same meal id, so the second is a repeat of the first. In 23.2 the planner starts a **new** meal, so the id is new and the duplicate is refused. The story notes say: "The screen must send the same meal id for both presses." **[PRD: US-05 notes]**

## INV-11 · BR5 · Saved means saved

> The system shall show a saved meal on its saved date when the week is reopened, and if saving fails, shall not show the meal as saved.

| # | Given | When | Then |
|---|---|---|---|
| 11.1 | Risotto is saved for dinner on Tue 5 Jan | The planner opens week 2027-W02 and goes back to 2027-W01 | Dinner on Tue 5 Jan lists Risotto, and no other day lists it. **[PRD: US-06]** |
| 11.2 | Risotto is saved for dinner on Tue 5 Jan and Cake for lunch on Sun 10 Jan | The planner **closes all windows of the browser**, opens it again in a **normal window** at the same address, and opens week 2027-W01 | Dinner on Tue 5 Jan lists Risotto and lunch on Sun 10 Jan lists Cake. **[PRD: US-06, INV-19]** |
| 11.3 | Risotto is saved for dinner on Tue 5 Jan | The same steps are done in a **private or incognito window** | **Not a valid restart test:** stored data is discarded when such a window closes. |
| 11.4 | Risotto is planned for dinner on Tue 5 Jan, and the system cannot store new meals | The planner adds Stoofpot to dinner on Wed 6 Jan | The planner sees a message that the meal is not saved. Wed 6 Jan does not list Stoofpot. Dinner on Tue 5 Jan still lists Risotto. **[PRD: US-07]** |
| 11.5 | Risotto is saved in week 2027-W01 | The planner opens week 2027-W02 | Risotto is not there. A saved meal appears only in its own week. |

## INV-12 · BR6 · Editing a meal affects only that entry

> The system shall apply moving or removing a planned meal to that entry only.

Moving and removing (US-10, R4) are the next slice, to build after the first slice is verified.

| # | Given | When | Then |
|---|---|---|---|
| 12.1 | Dinner Tue 5 Jan: Risotto. Dinner Wed 6 Jan: Stoofpot. Dinner Thu 7 Jan: Risotto | The planner moves **Stoofpot** to **Fri 8 Jan** | Dinner on Fri 8 Jan lists Stoofpot, and Wed 6 Jan no longer does. Both Risotto entries are unchanged. **[PRD: US-10, TC-MP-19]** |
| 12.2 | The week from 12.1 | The planner removes **Risotto from dinner on Thu 7 Jan** | Thu 7 Jan lists no meals, also after the week is opened again. **[PRD: US-10, TC-MP-20]** |
| 12.3 | The week from 12.1, after the move in 12.1 and the removal in 12.2 | The planner looks at the rest of the week | Dinner on Tue 5 Jan still lists Risotto. Dinner on Fri 8 Jan lists Stoofpot. Risotto is still in the recipe list, and its details still show 4 personen, 13 ingredients and 3 preparation steps. **[PRD: US-10, TC-MP-21]** |
| 12.4 | Stoofpot is planned for dinner on Wed 6 Jan | The planner tries to move it to **Mon 11 Jan** (outside the week) | Not moved. The move is **within the same week only**, and 11 Jan belongs to 2027-W02 (rule 7.4). Stoofpot stays on Wed 6 Jan. **[PRD: US-10 says "another day of the same week"; the refusal message is not written down: ASSUMPTION it matches 7.3]** |
| 12.5 | Stoofpot is moved from Wed 6 Jan to Fri 8 Jan | The planner restarts the browser and opens the week | Stoofpot shows on Fri 8 Jan (rule 11.2 applies to a move too). |
| 12.6 | Stoofpot is moved from Wed to Fri | Compared with its state before the move | It is still the same planned meal. **[ASSUMPTION: a move keeps the meal's identity; only its date changes. The stories do not say.]** |

---

## Still open

No story or PRD line settles these. They are small, but each changes what a developer builds, so they should be decided and not left to an agent.

| # | Question | Why it matters | Who decides |
|---|---|---|---|
| O1 | **Moving a meal onto a day where the same recipe is already in the same slot.** Example: Risotto is in dinner on Tue 5 Jan and on Thu 7 Jan. The planner moves the Thursday meal to Tue 5 Jan. | INV-23 refuses the same recipe twice in one slot, but US-10 only says a move goes to "another day of the same week". The two rules give different answers unless one is chosen: refuse the move and tell the planner (my suggestion, consistent with 23.2), or allow it. | PM (Rik, John) with the PO (Suresh) |
| O2 | **Does a move keep the slot?** US-10 only shows dinners moving to another day. Can the planner also change the slot (dinner to lunch), and does moving to another day keep the slot? | The meal's identity and the INV-23 check in O1 both depend on the slot. | PM with the PO |
| O3 | **No recipe selected** (rule 8.4) and the **message wording** for 8.2 to 8.4 and 11.4. | The stories give the meaning of each message but not the exact English text. | PM with UX |
| O4 | **A move keeps its identity** (rule 12.6). | Matters for the votes of a proposed meal (INV-17 says a moved meal keeps its votes). | PM with the PO |

## Which rules the first story needs (my suggestion)

| Needed for the first slice | Can wait until the next slice or later |
|---|---|
| INV-7 (week and date), INV-8 (catalogue only), INV-11 (saved means saved across a restart), INV-9 (an empty week must display), INV-28 (the slot, since every meal needs one now) | INV-10 and INV-23 (a second meal, "if time permits" in the brief; but pressing Save twice, rule 23.3, can happen at once), INV-12 (move or remove, which is R4) |

## To confirm with the team

- The four open questions O1 to O4 above.
- That the examples match the stories' test scripts: US-01, 04, 05, 06, 07 and 10 were checked line by line. US-02 (stepping between weeks), US-03 and US-08 (recipe browsing and details) have no example here beyond rules 7.5 and 10.3.
