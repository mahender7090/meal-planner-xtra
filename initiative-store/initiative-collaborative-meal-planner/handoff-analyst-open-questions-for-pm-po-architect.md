---
title: "Handoff: open questions from the Analyst for the PM, PO and Architect"
status: draft
created: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "Open questions found while writing the state diagrams and the worked examples for E01 to E04"
sources:
  - state-diagrams-plan-meal-share-link.md
  - e02-voting-rule-examples.md
  - e03-productise-basket-rule-examples.md
  - e01-journey-sequence-diagram.md
---

# Handoff: open questions from the Analyst for the PM, PO and Architect

**From:** Wim Luyckx (Analyst, team Santa), with Mary
**To:** Rik (PM), Suresh (PO), Anand (Architect)
**Status:** Updated 2026-12-29 after Rik answered the first three. Fill the remaining `Answer:` lines (or tell Mary the answer) and I will update the examples and diagrams. Apart from the three answered, each question is a gap or a conflict that the PRD, the stories and the design do not settle.
**Date:** 2026-12-29

## Why you are getting this
Writing worked examples on the real recipes and the mock catalogue showed **22 questions: places where the rules say nothing, or say two different things** (one of them is only a confirmation). Each one is already listed in the document it came from, with the example that exposed it. This note puts them in one place, with who should answer and what it blocks. Where I have an idea, it is marked "Suggestion". It is a suggestion, not a decision.

- Voting and sharing: [e02-voting-rule-examples.md](e02-voting-rule-examples.md) (questions U-V1 to U-V9) and [the household vote diagram](e02-household-vote-sequence-diagram.md)
- Productise and basket: [e03-productise-basket-rule-examples.md](e03-productise-basket-rule-examples.md) (U-P1 to U-P9)
- Lifecycles: [state-diagrams-plan-meal-share-link.md](state-diagrams-plan-meal-share-link.md) (S1 to S7)

## Where we stand

**3 of the original 22 are answered** by the PM (INV-29, INV-30 and the reworded INV-2 and INV-21 in the PRD). The examples and diagrams are updated for them.

| Question | Status | What changed |
|---|---|---|
| U-P9 Which meals go on the list | **Answered** (INV-29) | Chosen meals only. Solo meals are chosen from the start. The story US-26 (REQ-14.1) still says "all meals planned" and needs rewording by the PO. |
| U-V2 Vote key | **Answered** (INV-2, INV-21) | One vote per planned meal. The story US-15 (REQ-8.3, REQ-8.7, TC-MP-33) still says "recipe and day" and needs rewording by the PO. |
| U-P4 Half the list cannot go to the basket | **Answered** (INV-30) | Accepted for the exercise. Lines stay on the list marked "no product found" or "unit does not match". TC-MP-73 says "unmatched" and should use the same words. |
| S3 Productise with no chosen meals | **Partly answered** | Solo plans never need a choose step. Still open: a shared plan with zero chosen meals (empty list, or refused). |
| U-V4 Voting window and early close | Answered by story TC-MP-24, **Rik to confirm** | No change. |

**Two new questions came out of the answers:**

- **U-V9 / S7 (Rik, with Suresh): what makes a plan "solo"?** INV-29 says solo meals are chosen from the start and shared meals are proposed. Nothing says how the app tells them apart, or whether the chosen meals of a solo plan go back to proposed when the planner shares the plan later. See [e02-voting-rule-examples.md](e02-voting-rule-examples.md) and [the state diagrams](state-diagrams-plan-meal-share-link.md).
- **S3 remainder (Rik, with Suresh):** what happens when productising a plan with no chosen meal.

**Still open: 19 questions** from the original 22, plus the two new ones above. The three under "Settled" below are answered. Do not look for work there.

## Who answers what

| Person | Questions |
|---|---|
| **Rik (PM)** | U-P1, U-P2, U-P3, U-P5, U-P6, U-P7, U-P8, U-V1, U-V3, U-V5, U-V6, U-V7, S1, S2, S5, S6, U-V8 (same as S4), the new U-V9 (same as S7), and confirm U-V4 |
| **Suresh (PO)** | Reword the stories after the answers (US-15, US-26, TC-MP-73). The rest of S3 (zero chosen meals, with Rik), and U-V9 (with Rik) |
| **Anand (Architect)** | U-P3 and U-P8 (with Rik). U-V2 and U-P9 are answered; please check that the design (D13, C14) still reads the same way |

## Settled: the three that were first in line (answered by Rik)

**U-P9 — Which meals go on the shopping list? (PO with PM and Architect)** US-26 (REQ-14.1) says "all meals planned in the week". The design (D13, C14) says "the plan's chosen meals only". A meal that is still only *proposed* is the case between them. It also decides whether a solo plan, which is never voted on, needs a "choose" step before productising (S3).
- *Blocks:* US-26, US-32, and the solo journey. *Evidence:* e03 example 26.7.
- *Options:* (A) chosen meals only, so a solo plan needs a way to mark meals chosen. (B) every meal in the plan except suggestions.
- Answer: Decision (Rik, PM, with the design D13/C14): chosen meals only. Solo meals are chosen from the start, so S3 needs no extra step. INV-29.

**U-V2 — One vote per recipe and day, or per planned meal? (PM and Architect)** INV-2 and INV-21 tie a vote to a **recipe and day**. INV-23 and INV-28 now allow the same recipe twice on one day in different slots (Risotto at lunch and at dinner). One vote could then cover two meals. The design says one vote per **planned meal id**, which avoids this.
- *Blocks:* US-15, US-21. *Evidence:* e02, still undecided U-V2.
- *Suggestion:* key the vote by planned meal, and reword INV-2 and INV-21.
- Answer: Decision (Rik, PM): per planned meal. A vote belongs to one planned meal. INV-2 and INV-21 are reworded.

**U-P4 — Is it acceptable that about half the list cannot go to the basket? (PM with PO)** REQ-15.5 keeps an item "unmatched" when its unit does not match the pack unit. Against the catalogue draft, **56 of the 120 recipe lines with an amount** stay on the list (spoons, centilitres, and counts against weight packs). In the household demo plan, **19 of 43 list lines** do not reach the basket.
- *Blocks:* US-31, US-33, and what OKR-3 can measure. *Evidence:* e03 examples 31.7 to 31.9 and the Plan H table.
- *Options:* (A) accept it for the exercise and state it in the PRD. (B) change the catalogue so pack units follow the recipes' units. (C) add a conversion table for el, kl and cl (it helps liquids only; powders stay unmatched).
- Answer: Decision (Rik, PM): accept for the exercise. Lines that cannot go to the basket stay on the list. Stated in the PRD as INV-30.

## Product Manager (Rik)

**High**

- **U-P1 — Piece yields.** The fallback "the people count multiplies the recipe" gives Rudolfjes (25 stuks) for 4 people **100 cookies and 900 g of butter**. Both piece-yield recipes state no persons, so the "pieces per person" branch has no real recipe. Is that intended? What should 2 people get of a "12 stuks" recipe? *Blocks:* US-27 (e03 27.3 to 27.5).
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: piece-yield recipes without persons are not scaled by people; the planner sets batches (default 1). INV-25.
- **U-P2 — What rounds up to a whole piece?** TC-MP-57 says 1.5 pieces becomes 2. Does that apply to eggs and shallots, to "teentjes" and "takjes", or only to a recipe's piece yield? *Suggestion:* round up countable lines such as eggs and shallots. *Blocks:* US-27, US-28 (e03 27.6).
  Answer: Decision (Rik, PM, 2026-12-29): accept the suggestion: round up countable lines (eggs, shallots, teentjes, takjes). INV-32.
- **U-P5 — How a name finds a product.** Eight lines match only if a leading unit word is dropped ("takjes tijm"). "peper en zout" (4 lines) needs splitting in two. The catalogue wording "sint -jakobsvruchten" has a stray space, so that recipe line finds no product. Is "teentje" the same unit as "teentjes"? Is water marked and the user told? *Suggestion:* drop a leading unit word, split "X en Y", fix P077. *Blocks:* US-29, US-30 (e03 29.2 to 29.5).
  Answer: Decision (Rik, PM, 2026-12-29): accept the suggestion: drop a leading unit word, split "X en Y", ignore the stray space (sint -jakobsvruchten), teentje = teentjes; water stays off the list. INV-33.
- **U-V1 — Same name, one voter or two?** Two people enter "Jan" on two phones, or "jan" and "Jan". INV-2 says "enforced loosely (by name or device)". *Suggestion:* a device token identifies the voter; the name is only a label. *Blocks:* US-15, US-16 (e02 2.x).
  Answer: Decision (Rik, PM, 2026-12-29): accept the suggestion: a device token identifies the voter; the name is only a label. INV-31.
- **U-V4 — Confirm.** US-12's test case TC-MP-24 shows that when the planner chooses one meal, the others on that day **stay proposed**. That answers my question on what happens to the other proposed meals. Is that your decision? *Blocks:* US-20.
  Answer: Decision (Rik, PM, 2026-12-29): confirmed: the other proposed meals of that day stay proposed. INV-35.

**Medium**

- **U-P3 — Unit conversion.** cl, ml and l are different units, and el and kl are not grams or millilitres. 15 cl and 300 ml of the same wine stay two lines (e03 28.8, 28.9, 31.8). Is there a conversion table? *Blocks:* US-28, US-31. (With Anand.)
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: convert within a family only (ml, cl, dl, l; g, kg); no el or kl conversion. Anand decides where the rule lives. INV-33.
- **U-P6 — "To taste" lines.** Are they matched to a product, sent to the basket, and with what quantity? Does "boter, to taste" merge with "20 g boter"? *Blocks:* US-28, US-31.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: "to taste" lines stay on the list without quantity, do not merge, do not go to the basket. INV-33.
- **U-P7 — People count.** The default before the planner chooses one, and the limits (0, negative, 2.5, 1000, text). *Blocks:* US-25.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: default 4, whole numbers 1 to 20, invalid values refused with a message. INV-34.
- **U-P8 — Rounding.** Half up or half even (1.25 l as 1.3 or 1.2)? Round after merging or before? Count packs from the exact amount or the rounded one? *Blocks:* US-28, US-31. (With Anand.)
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: round half up to one decimal, after merging; count packs from the exact amount. Anand decides where the rule lives. INV-32.
- **U-V3 — Edits after voting closed, or to a chosen meal.** INV-17 covers only a proposed meal while voting is open. Do the votes stay if the planner removes or moves a meal later? *Blocks:* US-21.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: votes freeze when the window closes; removing a meal discards its votes; moving keeps them. INV-35.
- **U-V5 — Suggestions.** Does an approved suggestion become proposed or chosen? Who picks its slot (INV-28): the suggester or the planner? Can the planner approve after the window closed? *Blocks:* US-22, US-23.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: an approved suggestion becomes proposed; the planner picks the slot; the planner may approve after the window closed. INV-36.
- **S1 — After the link ends, is the plan still "shared"?** The plan has no way back from shared. *Blocks:* the plan lifecycle.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: the plan stays "shared" after the link ends. INV-37.
- **S2 — Can a chosen meal go back to proposed?** INV-24 closes voting on a decision, so an undo would need the window to reopen or stay shut.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: a chosen meal does not go back to proposed; remove it and add it again. INV-37.

**Low**

- **U-V6 — Exact boundaries.** A vote at exactly 19:00:00 when the window opened at 18:00, and a link opened exactly 7 days after it was created. *Blocks:* tests for US-14, US-17, US-24. (The Developer can propose, you confirm.)
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: a vote at exactly the closing time is refused; a link works up to, not including, 7 days. INV-3, INV-37.
- **U-V7 — Order of tied meals on screen.** (With UX.) *Blocks:* US-19.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: tied meals show in the order they were proposed. INV-37.
- **U-V8 and S4 — Can the same plan be shared again** after its link expired or was turned off, with a new link and a new window? INV-3 says "one window for the whole plan". *Blocks:* US-14, US-24.
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: yes, the plan can be shared again with a new link and a new vote window. INV-3, INV-37.
- **S5 — PRD wording.** The shared-nouns table says the link is "closed after the vote window". INV-16 and the design say the window and the link are separate things (one hour, 7 days). Align the table?
  Answer: Decision (Rik, PM, 2026-12-29): done: the shared-nouns table now separates the 7-day link from the one-hour window.
- **S6 — Does a moved meal keep its slot?** US-10 only mentions days. Can a move change the slot?
  Answer: Decision (Rik, PM, 2026-12-29): default, to review: a move may change the day and the slot; INV-23 still applies. INV-37.

## Product Owner (Suresh)

- **Reword the stories** for the three answers: US-15 (REQ-8.3, REQ-8.7, TC-MP-33: one vote per planned meal), US-26 (REQ-14.1: chosen meals only) and TC-MP-73 ("unit does not match", "no product found").
- **S3 remainder and U-V9 / S7** with Rik: zero chosen meals, and what makes a plan solo.
- **After the answers:** the stories US-15, US-20 to US-23, US-26 to US-29 and US-31 may need a changed requirement or an extra test case. The worked examples are written so each example can become a test case; tell me which ones you want as acceptance criteria.

## Architect (Anand)

- **U-V2** is answered (one vote per planned meal). Please check the vote storage in the design uses the planned meal as its key.
- **U-P3 and U-P8** (conversion and rounding): these are the points where two developers would otherwise build two different calculators. Please say where the rule lives (scaling-service or shopping-list-service) once Rik answers.
- **U-P9** is answered, and matches the design (D13, C14). Only the story was out of line.

## One more thing
The first examples file ([e01-business-rule-examples.md](e01-business-rule-examples.md)) is John-John's. He has updated it (version 2) with meal slots, INV-23 and INV-28. Nothing more to do there.
