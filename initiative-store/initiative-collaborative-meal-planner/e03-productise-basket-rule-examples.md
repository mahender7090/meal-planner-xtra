---
title: "E03 and E04 productise and basket rules: worked examples"
status: draft
created: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "INV-6, INV-18, INV-22, INV-25, INV-26, INV-27 (stories US-25 to US-31)"
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - tickets/epic-productise/epic-productise.md
  - tickets/epic-productise/tickets/
  - tickets/epic-list-to-basket/tickets/
  - mock-product-catalogue.md
  - pm-answers-to-architect-questions.md
  - ../solution-design-meal-planner/solution-design-meal-planner.md
  - ../exercise/data/recipes/
---

# E03 and E04 productise and basket rules: worked examples

**Purpose.** Turn the scaling, merging, product-matching and pack rules into numbered examples on the real recipes and the mock product catalogue, so the Product Owner can write acceptance criteria for US-25 to US-31 and the Developer can test them. Same style as [e01](e01-business-rule-examples.md) and [e02](e02-voting-rule-examples.md). **Status: draft, to confirm with the team.**

**How I made the numbers.** Every amount below was calculated by a script from the recipe files and the catalogue draft, not by hand. The rules decide most of them. Where a rule does not, the example is marked and the question is in [Still undecided](#still-undecided).

**Examples are numbered by story** (25.1, 26.1 and so on), not by rule, because INV-18 spans four stories.

## What I found while writing them

1. **About half of the recipe lines cannot reach the basket. The PM has accepted this (INV-30).** Of the 139 ingredient lines in the 11 recipes, 19 have no amount. Of the 120 with an amount, **I count 64 whose unit fits the product's pack unit**. Another 54 would stay "unmatched" under REQ-15.5 and TC-MP-73: spoon and centilitre measures (29 lines: *el*, *kl*, *cl*) against packs in grams or millilitres, and 25 counts or weights (*4 wortelen*, *5 tomaten*, *400 g hokkaidopompoen*) against a pack of the other kind. Two more find no product at all. So 56 of the 120 stay on the list. In the household demo plan below, **19 of 43 list lines do not reach the basket**. A few of the 54 depend on how strictly "unit matches" is read. **Decided by the PM (INV-30):** these lines stay on the list marked "no product found" or "unit does not match", and OKR-3 is measured on the lines that can go.
2. **The mock catalogue has a defect.** The recipe line "6 sint-jakobsvruchten" finds no product, because the catalogue's wording for P077 is "sint -jakobsvruchten" (with a space). Eight more lines only match if a leading unit word ("takjes", "plakken", "bol", "teentje") is dropped, and no rule says to do that. See U-P5.
3. **Both piece-yield recipes state no persons** (Rudolfjes "25 stuks", Sneeuwmuffins "6 stuks"). So the "pieces per person" branch of INV-25 has no real recipe to test on. The fallback ("the people count multiplies the recipe") makes Rudolfjes for 4 people **100 cookies and 900 g of butter**. See U-P1.
4. **The story and the design disagree on which meals go on the list.** US-26 says "all meals planned in the week". The design says "the plan's chosen meals only". **Decided by the PM (INV-29):** only chosen meals go on the list, solo meals are chosen from the start, and proposed meals stay off. The story US-26 (REQ-14.1) still says "all meals planned in the week" and should be reworded.

Tags used below: **[PRD]** = stated in the PRD. **[STORY TC-MP-nn]** = stated in that test case. **[DESIGN]** = stated only in the Architect's solution design. **[ASSUMPTION]** = my reading, to confirm.

## Data used in every example

**Recipes** (all from `data/recipes/`, never copied or changed):

| Short name | Name (Dutch, as in the catalogue) | Yield | `@id` ends in |
|---|---|---|---|
| Risotto | Pompoenrisotto met pecorino | 4 personen | `…-1991` |
| Stoofpot | Hindestoofpot met vijgen en chocolade | 4 personen | `…-79605` |
| Lamsschenkel | Lamsschenkel met kruidenrisotto | 4 personen | `…-82250` |
| Groentetaartje | Groentetaartje met drie kazen en tomatenchutney | 4 personen | `…-91546` |
| Cake | Marmercake met chocoladeglazuur | 10 personen | `…-14473` |
| Muffins | Sneeuwmuffins met witte chocolade en kokos | 6 stuks | `…-87793` |
| Rudolfjes | Rudolfjes | 25 stuks | `…-75380` |

(The full id is `urn:xtra:mealplanner:fixture:libelle-lekker-` followed by the number.)

**Demo plans** (week 2027-W01, Mon 4 Jan to Sun 10 Jan 2027):

| Plan | Meals | People |
|---|---|---|
| **Plan S** (solo) | Tue 5 Jan dinner: Risotto. Sat 9 Jan lunch: Cake | 4 |
| **Plan H** (household, all three chosen) | Wed 6 Jan dinner: Stoofpot. Thu 7 Jan dinner: Lamsschenkel. Fri 8 Jan dinner: Groentetaartje | 4 |

**The scaling factor** is people divided by the recipe's persons: Risotto for 8 people is 8 / 4 = 2. **Catalogue products** are cited by id (P002 and so on) from [mock-product-catalogue.md](mock-product-catalogue.md). Its pack sizes are placeholders until the PM reviews them.

---

## US-25 · Set the number of people

| # | Given | When | Then |
|---|---|---|---|
| 25.1 | Risotto is planned on Tue 5 Jan | The planner sets **4** people | The list shows "4 people". **[STORY TC-MP-51]** |
| 25.2 | The list was built for 4 people | The planner changes it to **8** | The list updates and the amounts change. **[STORY TC-MP-52]** |
| 25.3 | The list was built for 8 people, then set to 4, then to 8 again | The last list is read | It is identical to the first 8-people list. Amounts are always calculated from the recipe, never from the previous result, so nothing drifts. **[ASSUMPTION: follows from "the list follows people", REQ-13.2]** |

**Not covered on purpose:** what the planner sees before choosing a number, and 0, a negative number, 2.5, or 1000 people. See U-P7.

## US-26 · A scaled shopping list (INV-6, INV-18)

> The list has the ingredients of the planned meals, each amount scaled in proportion to the people against the recipe's yield. The catalogue recipe stays unchanged. **[PRD INV-6, INV-18]**

| # | Given | When | Then |
|---|---|---|---|
| 26.1 | Risotto (4 personen) for **8 people**, factor 2 | The list is built | "300 g arborio- of carnarolirijst" becomes **600 g**. **[STORY TC-MP-54]** The rest of the recipe: pompoen 800 g, pecorino 4 el, mascarpone 2 el, groentebouillon 2 l, witte wijn 30 cl, boter 40 g, olijfolie 8 el, sjalot 2. The four lines without an amount stay "to taste" (27.1). |
| 26.2 | Risotto for **4 people**, factor 1 | The list is built | Every amount is as in the recipe: 300 g rijst, 400 g pompoen, 1 l bouillon and so on. |
| 26.3 | Risotto for **2 people**, factor 0.5 | The list is built | Rijst 150 g, pompoen 200 g, pecorino 1 el, mascarpone **0.5 el**, bouillon **0.5 l**, witte wijn **7.5 cl**, boter 10 g, olijfolie 2 el. "1 sjalot" gives 0.5: see 27.6. |
| 26.4 | Risotto for **5 people**, factor 1.25 | The list is built | Rijst 375 g, pompoen 500 g, pecorino 2.5 el, mascarpone 1.25 el shown as **1.3 el**, bouillon 1.25 l shown as **1.3 l**, witte wijn 18.75 cl shown as **18.8 cl**, boter 25 g, olijfolie 5 el. Rounded to one decimal, halves rounded up **[ASSUMPTION, U-P8]**. |
| 26.5 | Cake (**10 personen**) for **4 people**, factor 0.4 | The list is built | Boter 80 g, suiker 80 g, zelfrijzende bloem 100 g, fondantchocolade 60 g, cacaopoeder 1.2 el, melk 1.2 el, vanillesuiker 0.8 zakjes, **eieren 1.6**, "1 el boter voor het glazuur" 0.4 el. Eggs are whole things: see 27.6. |
| 26.6 | 26.1 was done | The catalogue recipe is opened | It still reads 300 g and "4 personen". Scaling changed only the list. **[STORY TC-MP-55, PRD INV-6]** |
| 26.7 | Plan H is chosen for W01. Another meal is planned on Mon 11 Jan (week 2027-W02) | The W01 list is built | It holds the ingredients of the three W01 meals and **nothing from W02**. **[STORY TC-MP-53, PRD INV-20, INV-29]** |
| 26.8 | Household plan after the vote: **Stoofpot is chosen**. Lamsschenkel and Groentetaartje are still only proposed | The list is built | Only Stoofpot's ingredients are on the list. The proposed meals stay off. **[PRD INV-29]** |
| 26.9 | A solo plan that was never shared: the planner adds Risotto for dinner on Tue 5 Jan | The list is built | Risotto is on the list with no extra "choose" step: a solo meal is chosen from the start. **[PRD INV-29. How the app knows a plan is solo: U-V9]** |

**Decided (INV-29):** only chosen meals are on the list. What counts as a solo plan, and what happens when a plan is shared later, is U-V9 in [the voting examples](e02-voting-rule-examples.md#still-undecided).

## US-27 · To-taste items and whole pieces (INV-18, INV-25)

> An ingredient without an amount stays "to taste" and is not scaled. A recipe yielded in pieces scales by pieces per person; where the recipe states no persons, the people count multiplies the recipe. **[PRD INV-18, INV-25]**

| # | Given | When | Then |
|---|---|---|---|
| 27.1 | Risotto | The list is built for 2, 4 and 8 people | "pompoenpitolie", "nootmuskaat", "peper" and "zeezout" are **"to taste" at every number**. None is scaled. **[STORY TC-MP-56]** |
| 27.2 | Stoofpot has "peper en zout", "boter" and "olijfolie" with no amount | The list is built | All three stay "to taste". Whether "peper en zout" is one line or two is open: U-P5. |
| 27.3 | **Muffins** ("6 stuks", no persons stated) | The people count is 1, 2 and 4 | Under the fallback the recipe is multiplied by the people count: **6, 12 and 24 muffins**. Flour 190 g, 380 g, 760 g. Eggs 3, 6, 12. Butter 180 g, 360 g, 720 g. **[PRD INV-25, literal reading]** |
| 27.4 | **Rudolfjes** ("25 stuks", no persons) | The people count is 4 | The recipe is multiplied by 4: **100 cookies**, boter 900 g, suiker 700 g, bloem 1200 g, 4 eieren, chocolade 600 g, "rode snoepjes" to taste. **[PRD INV-25, literal reading. Looks too large: U-P1]** |
| 27.5 | A recipe with a piece yield **and** persons stated | The list is built | Pieces per person = yield / persons, and the recipe scales from that. **No catalogue recipe has this**, so no real example exists. The PM should give one: U-P1. |
| 27.6 | Cake for 4 people (26.5): "4 eieren" gives 1.6. Risotto for 6 people: "1 sjalot" gives 1.5 | The list is built | **1.6 eggs shown as 2. 1.5 shallots shown as 2.** Whole things round up. **[STORY TC-MP-57 ("1.5 pieces is shown as 2"). ASSUMPTION: this applies to countable lines such as eggs and shallots, not only to recipes with a piece yield. U-P2]** |

## US-28 · Merge units and round amounts (INV-18, INV-26)

> The same units merge across recipes (g with g, l with l), and lines that match the same mock product merge. Amounts are shown to one decimal. **[PRD INV-18, INV-26]**

All of these use **Plan H at 4 people** (factor 1), unless said otherwise.

| # | Given | When | Then |
|---|---|---|---|
| 28.1 | Lamsschenkel "80 g geraspte parmezaan" and Groentetaartje "20 g geraspte parmezaan" (both P035) | The list is built | **One line, 100 g parmezaan.** **[STORY TC-MP-58]** |
| 28.2 | Lamsschenkel "400 g tomatenblokjes uit blik" and Groentetaartje "250 g …" (P083) | Same | **One line, 650 g.** |
| 28.3 | Stoofpot "1 ui" and Lamsschenkel "1 grote ui" (both P066) | Same | One line, **2 ui**. Different wording, same product. **[PRD INV-26]** |
| 28.4 | Knoflook: Stoofpot "2 teentjes", Lamsschenkel "2 teentjes" and "1 teentje … voor de risotto" (P045) | Same | One line, **5 teentjes**. This needs "teentje" and "teentjes" to count as one unit **[ASSUMPTION, U-P5]**. |
| 28.5 | Wortelen 2 + 4, stengels selder 2 + 2, tijm 2 takjes + 1 takje | Same | **6 wortelen, 4 stengels selder, 3 takjes tijm** **[ASSUMPTION, same unit word]**. |
| 28.6 | Stoofpot "500 ml rode wijn" and Lamsschenkel "300 ml witte wijn" | Same | **Two lines.** Same unit, different products (P068, P069), so no merge. |
| 28.7 | Lamsschenkel "200 g risottorijst" (P062) with Risotto "300 g arborio- of carnarolirijst" (P002) | A plan holds both | **Two lines.** Two products, so no merge, although both are risotto rice. **[PRD INV-26]** |
| 28.8 | Stoofpot "4 el rodewijnazijn" and Groentetaartje "40 ml rodewijnazijn" (both P070) | Same | **Two lines**, 4 el and 40 ml. Same product, but el and ml are different units. Converting is not in the rules: **U-P3**. |
| 28.9 | Risotto "15 cl witte wijn" and Lamsschenkel "300 ml witte wijn" (both P069), a plan with both | Same | **Two lines**, 15 cl and 300 ml. Same reason: **U-P3**. |
| 28.10 | **Plan S** (factor 1 for Risotto, 0.4 for Cake): Risotto "20 g boter", Cake "200 g boter plus extra voor de vorm" and "1 el boter voor het glazuur" (all P016) | The list is built | **One line, 100 g boter** (20 g + 80 g), and a second line **0.4 el boter**. The "plus extra voor de vorm" has no amount, so it is not counted. **[ASSUMPTION]** |
| 28.11 | Stoofpot "boter" and Lamsschenkel "boter", both with no amount | The list is built | **One "to taste" line** for boter. **[ASSUMPTION]** A "to taste" line next to a line with an amount (Risotto "20 g boter") is open: U-P6. |
| 28.12 | Risotto for 5 people (26.4) | Amounts are shown | 1.25 l shows as **1.3 l**, 18.75 cl as **18.8 cl**, 22.5 cl (6 people) as **22.5 cl**. One decimal. **[STORY TC-MP-59; halves up is ASSUMPTION, U-P8]** |

## US-29 and US-30 · Match to products, and language (INV-22, INV-26)

| # | Given | When | Then |
|---|---|---|---|
| 29.1 | Risotto "300 g arborio- of carnarolirijst" | It is matched | **P002** "arborio- of carnarolirijst". The Dutch name finds the product. **[STORY TC-MP-60, TC-MP-61]** |
| 29.2 | Lamsschenkel "2 takjes tijm" and "1 takje tijm voor de risotto", and "4 plakken bladerdeeg" in Gevulde nestjes van geitenkaas en zalm (not in the plans above) | They are matched | They find P075 and P005 **only if the leading unit word is dropped**. The catalogue lists "tijm" and "bladerdeeg", not "takjes tijm" or "plakken bladerdeeg". Eight lines in the 11 recipes are like this. **[Rule missing: U-P5]** |
| 29.3 | Sint-Jakobsvrucht "6 sint-jakobsvruchten" | It is matched | **No product found.** The catalogue wording for P077 is "sint -jakobsvruchten" with a space. The item stays on the list marked "no product found", is not sent to the basket, and the user is told. **[STORY TC-MP-71. The catalogue defect is mine to report: U-P5]** |
| 29.4 | Sint-Jakobsvrucht "500 ml water" | It is matched | No product found, by design: the catalogue note says water is never matched. The user is still told, which may be noise for water. **[U-P5]** |
| 29.5 | Four recipes contain "peper en zout" | They are matched | **No product found** for the whole line. The catalogue has "peper" (P056) and "zout" (P057) as separate products and its note says the line is "read as two lines", but nothing says who splits it. **[U-P5]** |
| 30.1 | Any list | It is shown | Headings and buttons in English ("Shopping list", "to taste", "no product found"). Ingredient and product names in Dutch as in the recipes ("arborio- of carnarolirijst"). **[STORY TC-MP-62]** Whether the units (*el*, *kl*, *teentjes*) are shown in Dutch or English is open: U-P5. |

## US-31 · Packs and the basket (INV-27)

> Each mock product carries a pack size and unit. A basket line is the number of packs needed, rounded up. If the item's unit does not match the pack unit, it stays on the list as unmatched. **[PRD INV-27, STORY REQ-15.5]**

| # | Given | When | Then |
|---|---|---|---|
| 31.1 | Risotto for 8 people needs **600 g** of P002, sold in **500 g** packs | The list is sent | **2 packs.** **[STORY TC-MP-72]** |
| 31.2 | Lamsschenkel "200 g risottorijst" (P062, 500 g packs) for **10 people**, factor 2.5 | Sent | 500 g exactly: **1 pack**, not 2. |
| 31.3 | Same for **11 people**, factor 2.75 | Sent | 550 g: **2 packs.** |
| 31.4 | Plan H: tomatenblokjes 650 g (28.2) in 400 g tins. Schorseneren 750 g in 500 g. Cantharellen 250 g in 150 g. Gegrilde groenten 500 g in 300 g pots | Sent | **2 tins, 2 packs, 2 packs, 2 pots.** |
| 31.5 | Plan H: parmezaan 100 g (28.1) in 150 g packs. Ricotta 120 g in 250 g. Hindestoofvlees 800 g in 500 g | Sent | **1, 1 and 2 packs.** |
| 31.6 | Plan H: "4 lamsschenkels" in packs of 2. "4 verse vijgen" in a box of 4. Eggs: 1 in a box of 6 | Sent | **2 packs, 1 box, 1 box.** Counts against counted packs. **[ASSUMPTION: a count matches "(N stuks)"]** |
| 31.7 | Risotto for 8 people: "8 el extra vierge olijfolie" against P031 sold in 500 ml | Sent | **Unit does not match** (el against ml). It stays on the list marked "unit does not match", is not sent, and the user is told. **[STORY TC-MP-73, PRD INV-30]** |
| 31.8 | Same: "30 cl witte wijn" against P069 in 750 ml | Sent | cl against ml: unmatched as written. Whether cl may be converted is open: **U-P3**. |
| 31.9 | Plan H has "125 g rode ui" (P065, sold as "1 stuk") and "5 tomaten" (P082, sold as "500 g (tros)"). Risotto for 8 people has "800 g hokkaidopompoen" (P041, "1 stuk") | Sent | All three **unmatched**: grams against a piece, a count against a weight, grams against a piece. Each stays on the list marked "unit does not match". **[STORY TC-MP-73, PRD INV-30]** |
| 31.10 | The planner keeps the list for a physical store | They keep it | Nothing is sent. **[STORY TC-MP-63]** |
| 31.11 | The planner sends the list | They send it | The stub receives each matched line as **product id and number of packs**, nothing else, and the user sees that it did. **[STORY TC-MP-64, DESIGN]** |

### What Plan H gives, end to end (US-32, US-33)

Plan H at 4 people has **55 recipe lines**. After merging they become **43 list lines**. Under the readings in this document:

| Outcome | List lines | Examples |
|---|---|---|
| **Basket-ready** (unit fits the pack) | **24** | hindestoofvlees 2 packs, ui 2, tomatenblokjes 2 tins, parmezaan 1, lamsschenkels 2 packs, sjalot 1, kippenbouillon 1 l |
| **Unit does not match the pack** | **16** | knoflook 5 teentjes (pack "1 bol"), wortelen 6 (pack 500 g), stengels selder 4, rodewijnazijn 4 el, balsamicoazijn 1 el, jeneverbessen 0.5 kl, tomaten 5, laurier 2, tijm 3 takjes, rozemarijn 1 takje, munt 1 el, peterselie 3 el, citroenschil 1.5 kl, bladerdeeg 8 vellen, bloedzuring 1 handje, rode ui 125 g |
| **"To taste"** (what goes to the basket is open) | **2** | boter, olijfolie |
| **No product found** | **1** | peper en zout |

So a household run (TC-MP-66) that "sends the list to the basket stub" sends 24 lines and leaves 19 on the list. The PM accepted this (INV-30): the 16 mismatches are marked "unit does not match", the 1 "no product found", and OKR-3 counts only the lines that can go.

---

## Still undecided

These are **rule gaps and conflicts**. None has an example outcome above, or the outcome is marked. They need an answer from the team, not from an agent.

| # | Question | Why it matters | Blocks story | Who decides |
|---|---|---|---|---|
| **U-P1** | **Piece yields.** The fallback "the people count multiplies the recipe" makes Rudolfjes for 4 people 100 cookies and 900 g butter (27.4). Is that intended? And the "pieces per person" branch has no real recipe to test on (27.5): can the PM give one example with numbers, for example what 2 people should get of a "12 stuks" recipe? | The Developer cannot tell a deliberate rule from a slip, and one branch is untestable. | US-27 | PM |
| **U-P2** | **What is "a piece" that rounds up?** TC-MP-57 says 1.5 pieces becomes 2. Does that apply to countable lines (eggs, shallots, onions), to named counts (teentjes, takjes), or only to a recipe's piece yield? With whole people counts the fallback never produces a fraction, so the rule only bites on persons-based recipes. | Decides whether "1.6 eggs" shows as 1.6 or 2, and whether rounding comes before or after merging. | US-27, US-28 | PM |
| **U-P3** | **Unit conversion.** cl, ml and l are not the same unit, and *el* and *kl* are not grams or millilitres. 28.8 and 28.9 stay two lines. Is there a conversion table, or do only identical units merge? | Decides 28.8, 28.9, 31.8, and the 29 spoon and centilitre lines. | US-28, US-31 | PM with Architect |
| **U-P4** | **Answered by the PM (Rik).** Accepted for the exercise: lines that cannot go to the basket stay on the list marked "no product found" or "unit does not match". 56 of the 120 lines with an amount, and 19 of the 43 lines in Plan H, are in this group. **[PRD INV-30]** | n/a | US-31, US-33 | PO aligns the story wording |
| **U-P5** | **How a name finds a product.** (a) Dropping a leading unit word ("takjes", "plakken", "bol", "teentje"): 8 lines. (b) "peper en zout" as two lines: 4 lines. (c) The catalogue defect "sint -jakobsvruchten". (d) "teentje" and "teentjes" as one unit. (e) Water: marked and the user told, or silently left out. (f) Units shown in Dutch or English. | INV-22 says the lookup by name must work; the lookup rule is not written. | US-29, US-30 | PM (catalogue) with the Developer |
| **U-P6** | **"To taste" lines and the basket.** Is a to-taste line matched to a product and shown? Is it sent to the basket, and with what quantity? Does "boter, to taste" merge with "20 g boter"? | 28.11 only covers two to-taste lines. | US-28, US-31 | PM |
| **U-P7** | **People count.** The default before the planner chooses one, and the limits: 0, negative, 2.5, 1000, text. | Decides the first list the planner sees and the error cases. | US-25 | PM |
| **U-P8** | **Rounding detail.** Half up or half even (1.25 l as 1.3 or 1.2)? Round after merging or before? Are packs counted from the exact amount or from the rounded one? | A number near a pack boundary can flip. | US-28, US-31 | PM with Architect |
| **U-P9** | **Answered by the PM (Rik).** Only chosen meals go on the list. Meals in a solo plan are chosen from the start. Proposed meals stay off. **[PRD INV-29]** What a "solo plan" is: new question U-V9 in the voting examples. | n/a | US-26, US-32 | PO rewords REQ-14.1 |

## What blocks which story

| Story | Can start now | Needs a decision first |
|---|---|---|
| US-25 Set the number of people | Yes (25.1 to 25.3) | U-P7 for the default and limits |
| US-26 A scaled shopping list | Yes (26.1 to 26.9) | none. The story wording needs updating (INV-29) |
| US-27 To taste and whole pieces | Partly (27.1, 27.2) | **U-P1, U-P2** |
| US-28 Merge and round | Mostly (28.1 to 28.3, 28.6, 28.7, 28.10) | U-P3, U-P5, U-P6, U-P8 |
| US-29 Match to products | Partly (29.1) | **U-P5** |
| US-30 List language | Yes (30.1) | U-P5(f) |
| US-31 Keep or send to the basket | Yes (31.1 to 31.7, 31.9 to 31.11) | U-P3, U-P6 |
| US-32, US-33 End to end | Mostly. The Plan H table is the expected result | U-P3, U-P6. US-33 also needs U-V9 |

## To confirm with the team

- The demo plans and numbers of people are mine, so a test may use others. The calculations hold for any.
- The assumptions: 26.4 (halves round up), 27.6 (countable lines round up), 28.4 and 28.5 (unit words count as the same unit), 28.10 and 28.11 (unquantified "extra" and two to-taste lines), 31.6 (a count matches "(N stuks)").
- The message wording ("no product found", "unmatched", the list language) is the PM's. The rules only ask that the user is told.
- U-P1 to U-P8 above, in the order the stories need them: U-P1 first, then U-P2 and U-P5. U-P4 and U-P9 are answered.
- The wording the PM changed: US-26 (REQ-14.1) says "all meals planned in the week", INV-29 says chosen only. TC-MP-73 says "unmatched", INV-30 says "unit does not match". The PO should align the stories.
