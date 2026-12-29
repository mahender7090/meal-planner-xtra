---
title: "E02 voting rules: worked examples"
status: draft
created: "2026-12-29"
author: "Wim Luyckx (Analyst), with Mary"
covers: "INV-1, INV-2, INV-3, INV-3a, INV-4, INV-5, INV-14, INV-15, INV-16, INV-17, INV-20, INV-21, INV-24 (stories US-13 to US-24)"
sources:
  - prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - tickets/epic-share-and-vote/epic-share-and-vote.md
  - tickets/epic-share-and-vote/tickets/
  - ../solution-design-meal-planner/solution-design-meal-planner.md
  - ../exercise/data/recipes/
  - e01-business-rule-examples.md
---

# E02 voting rules: worked examples

**Purpose.** Turn the voting and sharing rules into concrete examples on real catalogue data, so the Product Owner can write acceptance criteria for US-13 to US-24 without guessing, and the Developer can test them. The same style as [e01-business-rule-examples.md](e01-business-rule-examples.md). **Status: draft, to confirm with the team.**

**Companion.** The flow behind these examples is drawn in [e02-household-vote-sequence-diagram.md](e02-household-vote-sequence-diagram.md).

**What I found while writing them.** Seven rule gaps and one conflict between the PRD and the design (two of them have since been answered: U-V4 by a story, U-V2 by the PM. One new one was added: U-V9). They have **no example outcome on purpose**: see [Still undecided](#still-undecided). Do not let an agent choose them silently.

Tags used below: **[PRD]** = stated in the PRD. **[STORY TC-MP-nn]** = stated in the test case of that story. **[DESIGN]** = stated only in the Architect's solution design. **[ASSUMPTION]** = my reading, to confirm.

## Data used in every example

**Demo plan.** Week 2027-W01, Monday 4 January to Sunday 10 January 2027. **The planner** shares it on **Sun 3 Jan 2027 at 18:00** by the **server clock**. So the vote window runs 18:00 to 19:00 that day, and the link is valid for 7 days from 18:00.

**Recipes** (all from `data/recipes/`, used by `@id`, never copied):

| Short name | Name (Dutch, as in the catalogue) | `@id` | Category |
|---|---|---|---|
| Risotto | Pompoenrisotto met pecorino | `urn:xtra:mealplanner:fixture:libelle-lekker-1991` | Hoofdgerecht |
| Stoofpot | Hindestoofpot met vijgen en chocolade | `urn:xtra:mealplanner:fixture:libelle-lekker-79605` | Hoofdgerecht |
| Hasselback | Hasselbackaardappelen met gegrilde halloumi en een wintersalade | `urn:xtra:mealplanner:fixture:libelle-lekker-89068` | Hoofdgerecht |
| Lamsschenkel | Lamsschenkel met kruidenrisotto | `urn:xtra:mealplanner:fixture:libelle-lekker-82250` | Hoofdgerecht |

**Proposed meals in the plan** (every meal has a slot, INV-28):

| Day | Slot | Proposed meals |
|---|---|---|
| **Wed 6 Jan** | Dinner | Risotto, Stoofpot, Hasselback |
| **Fri 8 Jan** | Dinner | Lamsschenkel |

**People.** *The planner* (logged in). *Second user* (logged in, not the planner). Voters with no account, with demo names: *Lies*, *Jan*, *Sara*. The names are made up for the examples.

**Clock.** All times are the server clock, 3 Jan 2027, unless an example says otherwise.

---

## INV-20 · US-13 · A link shares one week only

> The share link shall share that week only. Days that cross a week boundary belong to two plans, each with its own link. **[PRD INV-20]**

| # | Given | When | Then |
|---|---|---|---|
| 20.1 | The week of 4 Jan is open | The planner shares it | One link is created. Opening it shows the seven days Mon 4 Jan to Sun 10 Jan, and nothing else. **[STORY TC-MP-26, TC-MP-27]** |
| 20.2 | The planner also has a plan for week 2026-W53 (Mon 28 Dec to Sun 3 Jan) and shares it | The two links are compared | They are two different links. The W01 link never shows Sun 3 Jan. The W53 link never shows Mon 4 Jan. **[PRD INV-20]** |
| 20.3 | Wed 6 Jan has proposed meals in W01. A voter holds only the W53 link | The voter opens it | The voter sees none of the W01 meals and cannot vote on them. |
| 20.4 | The planner has also planned week 2027-W02 | A voter opens the W01 link | The W02 plan is not reachable from it. It has its own link. **[STORY TC-MP-27]** |

## INV-3 · US-14 · One window of one hour, on the server clock

> The system shall open one vote window of one hour for the whole plan when the link is shared, and shall close it after one hour or when the planner decides, using the server clock. **[PRD INV-3]**

| # | Given | When | Then |
|---|---|---|---|
| 3.1 | The planner shares the week at 18:00 | The window is read | **One** window, 18:00 to 19:00, for the whole plan. No separate window for Wed 6 Jan, Fri 8 Jan, or any single meal. Both days close at 19:00. **[STORY TC-MP-28]** |
| 3.2 | Window open. Lies's phone clock is **40 minutes slow** (her phone shows 18:20 when the server says 19:00) | At server time 19:00:30 she tries to vote | **Refused.** Voting closes by the server clock. Her phone does not decide. **[STORY TC-MP-29]** |
| 3.3 | Window open. Jan's phone clock is **40 minutes fast** (shows 18:50 when the server says 18:10) | At server time 18:10 he votes | **Counted.** The window is still open on the server. **[STORY TC-MP-29]** |
| 3.4 | Lies votes at server time **18:59** | The vote is read after 19:00 | Counted. It was cast inside the window. |
| 3.5 | The server is restarted at 18:30 | The window is read at 18:45 | It still ends at 19:00. The start and end times are stored, so a restart does not reset it. **[DESIGN D12]** |

**Not covered on purpose:** a vote at exactly 19:00:00. The PRD says the window closes "after one hour", which does not say which side of the line 19:00:00 is on. See U-V6.

## INV-5, INV-2, INV-21, INV-8 · US-15 · Vote without an account, once per meal

> A person with the link votes yes or no on a proposed meal for a day. One vote per voter per **planned meal**. Each vote is its own record tied to one planned meal (which holds its plan, day, slot and recipe `@id`) and one voter name. **[PRD INV-2 and INV-21 as the PM reworded them. The story REQ-8.x still says "recipe and day".]**

| # | Given | When | Then |
|---|---|---|---|
| 2.1 | Window open. Lies has the link and no account | She opens it, gives the name "Lies" and votes **yes** on Risotto (Wed 6 Jan) | Counted. The tally of Risotto: 1 yes, 0 no, score +1. The vote is shown as "Lies". **[STORY TC-MP-30, TC-MP-31]** |
| 2.2 | Same | Lies votes yes on Risotto, then **no** on Stoofpot | Two votes, one per meal. Risotto +1. Stoofpot −1. **[PRD INV-2]** |
| 2.3 | Lies has voted yes on Risotto | She presses yes on Risotto again | Still **one** vote from Lies on Risotto. The tally is unchanged. **[STORY TC-MP-32]** |
| 2.4 | Risotto is proposed on **Wed 6 Jan** and again on **Fri 8 Jan** (different dates, INV-10) | Lies votes yes on the Wednesday Risotto | The Friday Risotto still has **0 votes**. Same recipe, two days, two separate sets of votes. **[STORY TC-MP-33, PRD INV-21]** |
| 2.8 | Risotto is planned on Wed 6 Jan in **lunch** and in **dinner** (INV-23: two separate planned meals) | Lies votes yes on the **lunch** Risotto | The dinner Risotto still has **0 votes**. A vote belongs to one planned meal, so two slots on one day are two separate sets of votes. **[PRD INV-2, INV-21 (reworded)]** |
| 2.9 | Same, and Lies has voted yes on both | She changes only the lunch vote to no | Lunch Risotto: 0 yes, 1 no (score −1). Dinner Risotto: 1 yes, 0 no (score +1). Nothing is shared between them. **[PRD INV-2]** |
| 2.5 | A voter holds the link | The voter tries to vote on a recipe that is not in the plan, for example `…libelle-lekker-99999` (no such record) | Refused. The system does not accept votes on a meal that is not a catalogue recipe in the plan. **[PRD INV-8]** |

### INV-5 · US-17 · A voter can only vote

| # | Given | When | Then |
|---|---|---|---|
| 5.1 | Sara has the link and no account | She opens it | She sees the proposed meals and the vote controls. **No** add, suggest or productise control. **[STORY TC-MP-36]** |
| 5.2 | Same | A request to add Cake to Thu 7 Jan is sent **using the link** (not through the screen) | Refused. The rule is enforced behind the screen, not only by hiding buttons. **[DESIGN: the BFF enforces INV-5]** |
| 5.3 | Same | A request to productise the plan is sent using the link | Refused. |

## INV-2 · US-16 · Change a vote until the window closes

| # | Given | When | Then |
|---|---|---|---|
| 2.6 | 18:10. Lies voted yes on Hasselback | At 18:25 she changes it to **no** | The tally shows her changed vote only: Hasselback 0 yes, 1 no, score −1. **[STORY TC-MP-34]** |
| 2.7 | After 19:00. Lies's last vote on Hasselback is "no" (from 2.6) | She tries to change it to yes | Refused: voting has closed. Her "no" stays. **[PRD INV-2, STORY REQ-8.5]** |

## INV-3 · US-17 · Late votes

| # | Given | When | Then |
|---|---|---|---|
| 3.6 | Window closed at 19:00 | Jan votes yes on Risotto at 19:02 | **Not counted.** Jan is told that voting has closed. The tally is unchanged. **[STORY TC-MP-35]** |
| 3.7 | Same | Jan opens the link at 19:05 | A **read-only** view with all votes by name and a "voting has closed" message. **[DESIGN D10]** |

## INV-4, INV-16 · US-18 · Everyone sees every vote and the tally

> Every vote on a day's proposed meals is shown by voter name, with the tally for each meal. **[PRD INV-4, STORY REQ-9.1, REQ-9.2]**

**Votes used from here on (Wed 6 Jan, dinner), all inside the window:**

| Meal | Lies | Jan | Sara | Yes | No | Score |
|---|---|---|---|---|---|---|
| Risotto | yes | yes | no | 2 | 1 | **+1** |
| Stoofpot | no | yes | yes | 2 | 1 | **+1** |
| Hasselback | yes | no | no | 1 | 2 | **−1** |

| # | Given | When | Then |
|---|---|---|---|
| 4.1 | The votes above | Sara opens the link | She sees all nine votes, each with the voter's name, and the three tallies (yes, no, score). **[STORY TC-MP-37, TC-MP-38]** |
| 4.2 | Same | The planner opens the plan | The planner sees the same. |
| 4.3 | A person has the link but has not voted | They open it | They see every vote anyway: the rule says "everyone who has the plan link". **[PRD INV-4]** |
| 4.4 | Same | Votes are displayed | Names are shown, not accounts. The names are visible to everyone with the link. Link expiry and the one-hour window limit how long. **[PRD INV-16, DESIGN privacy note]** |

## INV-14 · US-19 · Rank by score and show ties

> Meals are ranked by yes minus no. Two meals with the same score are shown as tied, and the choice is the planner's. **[PRD INV-14]**

| # | Given | When | Then |
|---|---|---|---|
| 14.1 | The table above | The planner opens the ranking | **Risotto (+1) and Stoofpot (+1) are shown as tied**, above Hasselback (−1). The votes do not decide between the tied meals. **[STORY TC-MP-39, TC-MP-40]** |
| 14.2 | Five voters. Risotto: 3 yes, 0 no. Stoofpot: 4 yes, 1 no | The ranking is read | Both score **+3**, so they are **tied**, although Stoofpot has more yes votes. The score is yes minus no, not the count of yes. **[PRD INV-14]** |
| 14.3 | Nobody voted | The ranking is read | All three meals score 0 and are shown as tied. **[ASSUMPTION: zero votes counts as a tie, not as "no ranking"]** |
| 14.4 | Risotto and Stoofpot are tied | The planner picks Hasselback (−1) | Allowed. Votes advise, the planner decides. See 24.5. **[PRD INV-1]** |

**Not covered on purpose:** the order of two tied meals on screen. The rule only says they are shown as tied. See U-V7.

## INV-1, INV-3a, INV-24 · US-20 · Decide early, or choose alone

> When the planner decides on a proposed meal, voting closes for the whole plan. If nobody votes, the planner chooses alone. **[PRD INV-24, INV-3a]**

| # | Given | When | Then |
|---|---|---|---|
| 24.1 | 18:30. The votes of the earlier table | At 18:40 the planner decides **Risotto** | Risotto becomes **chosen**. Voting closes **at once for the whole plan**: Wed and Fri. **[STORY TC-MP-41, PRD INV-24]** |
| 24.2 | Same, 18:40 | Sara votes at 18:45, although the hour is not over | **Not counted.** She is told voting has closed. **[STORY TC-MP-41]** |
| 24.3 | Same | Jan votes on Fri's Lamsschenkel at 18:50 | Also refused: one window for the whole plan, so deciding Wednesday closes Friday too. **[PRD INV-24]** |
| 24.4 | The window has run to 19:00 with **no** votes | The planner chooses Risotto | Allowed. Silence does not block the plan. **[STORY TC-MP-42, PRD INV-3a]** |
| 24.5 | Risotto and Stoofpot tied | The planner decides Stoofpot | Chosen. The tie is the planner's to break. **[PRD INV-14, INV-1]** |

## INV-17 · US-21 · Votes follow edits while voting is open

> Removing a proposed meal discards its votes and tells voters why. Moving it keeps its votes. **[PRD INV-17]**

| # | Given | When | Then |
|---|---|---|---|
| 17.1 | 18:30. Hasselback on Wed has 1 yes, 2 no | The planner **removes** it | The meal and its votes are **discarded**. Voters see a notice saying why. The Wednesday tally shows Risotto and Stoofpot only. **[STORY TC-MP-43]** |
| 17.2 | Same | The planner **moves** Hasselback to Thu 7 Jan | The meal shows on Thu 7 Jan with its **1 yes, 2 no kept**. **[STORY TC-MP-44]** |
| 17.3 | Hasselback was removed in 17.1 | The planner later adds it to Wed again, window still open | It starts at **0 votes**: the earlier ones were discarded. **[ASSUMPTION: follows from "discard"]** |
| 17.4 | Same as 17.2, a move | The record is read | The votes stay with the planned meal, which now holds Thu 7 Jan (INV-21 ties a vote to a planned meal, not to a day). **[PRD INV-21, reworded]** |

The wording of the notice in 17.3 is a proposal. The rule only requires that voters are told why. Example: "This meal was removed by the planner."

## INV-15 · US-22 and US-23 · Suggestions wait for approval

> A logged-in user who is not the planner can suggest a meal. It shows in the plan only after the planner approves it. **[PRD INV-15]**

| # | Given | When | Then |
|---|---|---|---|
| 15.1 | The second user is logged in | They suggest Lamsschenkel for Fri 8 Jan | The planner sees a suggestion waiting. **It is not in the plan**, and a voter who opens the link does not see it. **[STORY TC-MP-45, TC-MP-46; DESIGN: voters never see suggestions]** |
| 15.2 | Same | The planner **approves** it | Lamsschenkel appears in the plan. It then becomes a meal like the others. **[STORY TC-MP-47]** The design says "proposed or chosen"; which of the two is open, see U-V5. |
| 15.3 | Same | The planner **leaves** it unapproved | It **never** appears in the plan. No one can vote on it. **[STORY TC-MP-47]** |
| 15.4 | Sara has the link and no account | She tries to suggest a meal | Refused: a voter can only vote. **[PRD INV-5]** |
| 15.5 | The second user | They suggest the *Buche met kerstboompjes van marsepein*, which sits in `data/pending/` and is not in the catalogue | Refused with a message. **[PRD INV-8]** |

## INV-16 · US-24 · Unguessable, expires after 7 days, can be turned off

> The link cannot be guessed, expires after 7 days, and the planner can turn it off. **[PRD INV-16]**

| # | Given | When | Then |
|---|---|---|---|
| 16.1 | Links for two plans | They are compared | No visible pattern. **[STORY TC-MP-48]** |
| 16.2 | A valid link | One character is changed | It opens nothing. **[STORY TC-MP-48]** |
| 16.3 | Link created Sun 3 Jan at 18:00 | A voter opens it Sat 9 Jan at 18:00 (6 days later) | It opens the plan, read-only because the window closed on 3 Jan. **[STORY TC-MP-49, DESIGN D10]** |
| 16.4 | Same | A voter opens it Mon 11 Jan at 18:01 (7 days and 1 minute later) | It opens **nothing**: "no longer active", no plan data. **[STORY TC-MP-49, DESIGN D10]** |
| 16.5 | Window open, Sun 3 Jan 18:30 | The planner turns the link off | Opening it shows no plan. A vote through it is **not accepted**. **[STORY TC-MP-50]** |
| 16.6 | The link is off or expired | The planner opens their own plan | The planner still sees the plan and the votes already cast. **[ASSUMPTION: only the link is switched off, not the plan]** |

**Not covered on purpose:** exactly 7 days after creation (Sun 10 Jan 18:00:00). See U-V6.

---

## Still undecided

These are **rule gaps** and one **conflict**. None has an example outcome above. They need an answer from the team, not from an agent.

| # | Question | Why it matters | Blocks story | Who decides |
|---|---|---|---|---|
| **U-V1** | Two people give the **same name** (two "Jan" on two phones), or the same person writes "jan" and "Jan". Is that one voter or two? INV-2 says "enforced loosely (by name or device)". | Decides what "one vote per voter" means and whether a second "Jan" can overwrite the first. | US-15, US-16 | PM with PO |
| **U-V2** | **Answered by the PM (Rik).** A vote belongs to one **planned meal**, not to a recipe and day. INV-2 and INV-21 are reworded. Examples 2.8 and 2.9 show it. The stories still use the old wording. | n/a | US-15, US-21 | PO rewords the stories |
| **U-V3** | The planner removes or moves a meal **after** voting closed, or removes a **chosen** meal. INV-17 only covers a *proposed* meal *while voting is open*. Do the votes stay? | Decides what the planner may edit after a decision. | US-21 | PM with PO |
| **U-V4** | **Answered, PM to confirm.** The planner chooses Risotto for Wed dinner. What happens to Stoofpot and Hasselback on the same day? Story US-12, test case **TC-MP-24**, says the other meal "is still shown as proposed". INV-24 already closes voting, so "add more" is not another vote. | Decides what the week view shows after a decision. | US-20 | PM to confirm |
| **U-V5** | An approved suggestion becomes proposed or chosen (the design says either). And **who picks the slot** (INV-28) of a suggestion: the second user or the planner at approval? Can the planner approve after the window closed? | A suggestion cannot be saved without a slot, and approval changes whether voters can vote on it. | US-22, US-23 | PM with PO |
| **U-V6** | **Exact boundaries**: a vote at exactly 19:00:00, and a link opened exactly 7 days after it was created. | A test needs a rule for the instant itself. | US-14, US-17, US-24 | PM; the Developer can propose, the PM confirms |
| **U-V7** | The **order** of two tied meals on screen. | The tie is shown, but a screen needs an order. | US-19 | PM with UX |
| **U-V8** | After the link expires or is turned off, can the planner share the same plan again with a new link and a new window? (This is S4 in the [state diagrams](state-diagrams-plan-meal-share-link.md).) | INV-3 says "one window for the whole plan". | US-14, US-24 | PM with PO |
| **U-V9** | **New, from INV-29.** Meals in a solo plan are chosen from the start. A meal in a plan the planner shares must be *proposed* so people can vote on it (UJ-2 step 1). When a meal is added, how does the app know which it is? And when a plan with chosen meals is shared later, do those meals become proposed again? | Voting is only on proposed meals (INV-5, US-15). Without an answer, a shared plan can hold meals nobody can vote on. | US-11, US-15, US-20 | PM |

## What blocks which story

| Story | Can start now | Needs a decision first |
|---|---|---|
| US-13 Create a share link | Yes (20.1 to 20.4) | none |
| US-14 One-hour window | Yes (3.1 to 3.5) | U-V6 for the exact instant; U-V8 |
| US-15 Vote without an account | Yes (2.1 to 2.5, 2.8, 2.9, 5.1 to 5.3) | U-V1, **U-V9** |
| US-16 Change a vote | Yes (2.6, 2.7) | U-V1 |
| US-17 Late votes and limits | Yes (3.6, 3.7, 5.x) | U-V6 |
| US-18 See every vote | Yes (4.1 to 4.4) | none |
| US-19 Rank and ties | Yes (14.1 to 14.4) | U-V7 for on-screen order |
| US-20 Close early or choose alone | Yes (24.1 to 24.5) | U-V4 is answered by TC-MP-24, the PM confirms |
| US-21 Votes follow edits | Partly (17.1, 17.2) | **U-V3** |
| US-22, US-23 Suggestions | Partly (15.1 to 15.5) | **U-V5** |
| US-24 Link expiry and switch-off | Yes (16.1 to 16.6) | U-V6, U-V8 |

## To confirm with the team

- The demo voter names and the times (a share at 18:00 on Sun 3 Jan) are made up for the examples, so a test can use any names and times.
- The assumptions: 14.3 (zero votes is a tie), 17.3 and 17.4 (discarded votes start again at zero, a move re-ties votes to the new day), 16.6 (the planner keeps the plan and votes after the link ends).
- The wording of the messages (voting has closed, the removal notice, the link no longer active). The rules only ask that the person is told.
- The stories US-15 (REQ-8.3, REQ-8.7, TC-MP-33) still say "per recipe and day". The PO should reword them like INV-2 and INV-21.
- U-V1, U-V3, U-V5 to U-V9 above. U-V2 and U-V4 are answered.
