---
title: "E01 business rules: worked examples"
status: draft
created: "2026-12-29"
author: "John-John Clause (Analyst), with Mary"
covers: INV-7 to INV-12 (exercise rules BR1 to BR6)
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - ../exercise/02-scope-and-requirements.md
  - ../exercise/03-information-model.md
  - ../exercise/04-business-rules.md
  - ../exercise/data/recipes/
---

# E01 business rules: worked examples

**Purpose.** Turn the six planning rules into concrete examples on real catalogue data, so the Product Owner can write stories and acceptance criteria without guessing. **Status: draft, to confirm with the team.**

**Not covered.** The voting and sharing rules (INV-13 onwards). Two rules the exercise brief left open are listed under [Still undecided](#still-undecided) and have **no examples on purpose**.

Tags used below: **[PRD]** = stated in the PRD or the brief. **[ASSUMPTION]** = my reading, to confirm.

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

**Recipes (all from `data/recipes/`, never copied into the plan):**

| Short name | Name (Dutch, as in the catalogue) | `@id` | Category |
|---|---|---|---|
| Risotto | Pompoenrisotto met pecorino | `urn:xtra:mealplanner:fixture:libelle-lekker-1991` | Hoofdgerecht |
| Stoofpot | Hindestoofpot met vijgen en chocolade | `urn:xtra:mealplanner:fixture:libelle-lekker-79605` | Hoofdgerecht |
| Cake | Marmercake met chocoladeglazuur | `urn:xtra:mealplanner:fixture:libelle-lekker-14473` | Dessert |

**Not in the catalogue:** *Buche met kerstboompjes van marsepein* (`…libelle-lekker-buche-met-kerstboompjes-van-marsepein`) sits in `data/pending/`, which the data README says is not part of the exercise catalogue.

---

## INV-7 · BR1 · A week is Monday to Sunday; a meal's date belongs to its week

> The system shall treat a week as Monday to Sunday, and a meal's date shall belong to the week it is added to.

| # | Given | When | Then |
|---|---|---|---|
| 7.1 | The week of 4 Jan 2027 is open | The customer plans Risotto on **Mon 4 Jan** (first day) | Saved in week 2027-W01. |
| 7.2 | The week of 4 Jan 2027 is open | The customer plans Cake on **Sun 10 Jan** (last day) | Saved in week 2027-W01. |
| 7.3 | The week of 4 Jan 2027 is open | A meal is submitted for **Sun 3 Jan** (day before the week) | Not saved: 3 Jan belongs to 2026-W53. The customer is told why. The week still shows what it showed before. **[ASSUMPTION: same handling as BR2, because BR1 only says the date "must belong"]** |
| 7.4 | The week of 4 Jan 2027 is open | A meal is submitted for **Mon 11 Jan** (day after the week) | Not saved: 11 Jan belongs to 2027-W02. Same handling as 7.3. |
| 7.5 | The customer steps back one week from 4 Jan | The week view opens | It shows **2026-W53, Mon 28 Dec 2026 to Sun 3 Jan 2027**. **[PRD: 1 to 3 Jan 2027 belong to 2026-W53, not 2027-W01]** |
| 7.6 | Week 2026-W53 is open | Risotto is planned on **Fri 1 Jan 2027** | Saved in 2026-W53. It does **not** appear in week 2027-W01. |
| 7.7 | Cake is planned on Sun 3 Jan and Stoofpot on Mon 4 Jan | Both weeks are opened in turn | Two weeks, two plans. Sun 3 Jan shows only in 2026-W53, Mon 4 Jan only in 2027-W01. **[PRD INV-20: days across a week boundary belong to two plans]** |

**What this means for the story:** the week view must offer only the seven days of the open week. A date outside it can never be chosen from the screen, so 7.3 and 7.4 are the safety net.

## INV-8 · BR2 · A planned meal must refer to a catalogue recipe

> If a meal does not refer to a catalogue recipe, the system shall not save it and shall tell the user.

| # | Given | When | Then |
|---|---|---|---|
| 8.1 | Week of 4 Jan open | Risotto (`…1991`) is planned on Tue 5 Jan | Saved. The entry stores only the `@id` and the date. |
| 8.2 | Week of 4 Jan open | A meal refers to `urn:xtra:mealplanner:fixture:libelle-lekker-99999` (no such record) | **Not saved.** The customer sees a message such as "That recipe is not in the catalogue, so it was not added." The week is unchanged. |
| 8.3 | Week of 4 Jan open | The *Buche met kerstboompjes van marsepein* is selected (it is in `pending/`, not in the catalogue) | **Not saved**, same message as 8.2. |
| 8.4 | Week of 4 Jan open | A date is chosen but no recipe is selected | **Not saved.** The customer is told a recipe is needed. **[ASSUMPTION: "no recipe" counts as an invalid selection]** |

The message wording is a proposal. The rule only requires that the customer is told what happened. Screen text is English; recipe names stay Dutch.

## INV-9 · BR3 · Empty days are valid

> The system shall allow days with no meals.

| # | Given | When | Then |
|---|---|---|---|
| 9.1 | A brand-new, empty week 2027-W01 | The customer opens it | All seven days show, each empty, and nothing is treated as an error. |
| 9.2 | The same empty week | The customer plans only Risotto on Wed 6 Jan and leaves | Saved. Mon, Tue, Thu, Fri, Sat and Sun stay empty. Nothing forces the rest to be filled. |
| 9.3 | Wed 6 Jan holds Risotto | The customer returns later and adds Cake on Sat 9 Jan | Saved. The week now has two meals and five empty days. |

## INV-10 · BR4 · The same recipe on different dates, each meal its own identity

> The system shall allow the same recipe on different dates, each planned meal having its own identity.

| # | Given | When | Then |
|---|---|---|---|
| 10.1 | Week of 4 Jan open | Risotto is planned on **Tue 5 Jan** and again on **Thu 7 Jan** | Two planned meals. Each has its own identity. Both refer to `…libelle-lekker-1991`. The recipe remains one record. **[from the information model's own example]** |
| 10.2 | The two entries from 10.1 exist | The customer removes the Thursday entry | Tuesday is untouched. The recipe record is untouched. The customer did not "remove the recipe"; they removed one planned meal. |
| 10.3 | Risotto on Tue 5 Jan | The customer opens the planned meal | The recipe details come from the catalogue entry for `…1991`, read at that moment. Nothing was copied into the plan. |

The same recipe **twice on the same day** is not covered here: see [Still undecided](#still-undecided).

## INV-11 · BR5 · Saved means saved

> The system shall show a saved meal on its saved date when the week is reopened, and if saving fails, shall not show the meal as saved.

| # | Given | When | Then |
|---|---|---|---|
| 11.1 | Risotto saved on Tue 5 Jan | The customer leaves the planner and returns to week 2027-W01 | Risotto shows on **Tue 5 Jan**, not on any other day. |
| 11.2 | Risotto saved on Tue 5 Jan | The browser is **fully quit and reopened in a normal window** at the same address, and the customer steps to the week of 4 Jan | Risotto still shows on Tue 5 Jan. **[PRD INV-19: a restart is a full quit and reopen]** |
| 11.3 | Risotto saved on Tue 5 Jan | The same steps are done in a **private or incognito window** | This is **not** a valid restart test: stored data is discarded when such a window closes. |
| 11.4 | Week of 4 Jan open | The customer plans Stoofpot on Wed 6 Jan, but storing fails | The meal is **not shown as saved**, and the customer is told it failed. The week looks as it did before. |
| 11.5 | Risotto saved in week 2027-W01 | The customer opens week 2027-W02 | Risotto is not there. A saved meal appears only in its own week. |

## INV-12 · BR6 · Editing a meal affects only that entry

> The system shall apply moving or removing a planned meal to that entry only.

This belongs to the **next slice (R4)**, which the brief says to refine after the first slice is verified. The examples are ready for when it is picked up.

| # | Given | When | Then |
|---|---|---|---|
| 12.1 | Tue 5 Jan: Risotto. Wed 6 Jan: Stoofpot. Thu 7 Jan: Risotto | The customer moves **Stoofpot** from Wed 6 Jan to Fri 8 Jan | Stoofpot shows on Fri 8 Jan only. Both Risotto entries are unchanged. The Stoofpot recipe record is unchanged. |
| 12.2 | The week from 12.1 | The customer removes **Risotto on Thu 7 Jan** | Risotto on Tue 5 Jan stays. Stoofpot stays. The Risotto recipe still exists in the catalogue and can be planned again. |
| 12.3 | Stoofpot on Wed 6 Jan | The customer moves it to **Mon 11 Jan** (outside the week) | Not moved: that date belongs to 2027-W02 (rule 7.4). The meal stays on Wed 6 Jan. **[ASSUMPTION: a move cannot leave the week, as in the architect's design]** |
| 12.4 | Stoofpot on Wed 6 Jan, moved to Fri 8 Jan | The week is reopened after a restart | Stoofpot shows on Fri 8 Jan (rule 11.2 applies to a move too). |
| 12.5 | Stoofpot moved from Wed to Fri | Compared with its state before the move | It is still the same planned meal. **[ASSUMPTION: a move keeps the meal's identity; only its date changes]** |

---

## Still undecided

The exercise brief (file `04`, questions 2 to 5) says these must be decided by the team and **not chosen silently by an agent**. They have no examples above on purpose. The PRD, the handoff note and the architect's solution design (Q4, T11) all list them as open.

| # | Question | Why it matters | Who decides |
|---|---|---|---|
| U1 | Is the **same recipe twice on the same day** allowed? (INV-10 covers different dates only. INV-13 allows several meals on one day, but not whether two can be the same recipe.) | Changes what "add" does when the recipe is already on that day, and what BR4's "each meal its own identity" means for it. | PM (Rik, John) with the PO (Suresh) |
| U2 | What happens when the customer presses **Save twice**? | Must be checked against U1. If the same input could mean "two identical meals" or "one meal saved twice", the product has to say how it tells them apart. | PM with the PO |

**Analyst note on timing (my reading, to confirm).** The first slice is one recipe on one date (R1 to R3 and R5). U1 does not arise there, but U2 can arise as soon as a customer presses Save. The team should decide U2 before the first story is accepted, and can leave U1 until a story allows two meals on one day.

## Which rules the first story needs (my suggestion)

| Needed for the first slice | Can wait until the next slice or later |
|---|---|
| INV-7 (week and date), INV-8 (catalogue only), INV-11 (saved means saved across a restart), INV-9 (an empty week must display) | INV-10 (a second meal, "if time permits" in the brief), INV-12 (move or remove, which is R4) |

## To confirm with the team

- The handling of out-of-week dates (7.3, 7.4) and a missing recipe (8.4).
- The wording of the messages in 8.2 and 11.4.
- That a move cannot leave its week and keeps its identity (12.3, 12.5).
- U1 and U2 above.
