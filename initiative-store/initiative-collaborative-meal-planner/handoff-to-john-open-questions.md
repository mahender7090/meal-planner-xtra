# Handoff to John (PM): open questions on the Collaborative Meal Planner PRD

**From:** Suresh (Product Owner, team Santa), with Sofia
**To:** John (`bmad-agent-pm`), in a fresh chat, with Rik (PM, PRD author)
**Status:** DRAFT. Fill every `Answer:` line, delete what you settle yourself, then hand over.
**Date:** 2026-12-29 (PO review of PRD v1.5.0 added the same day: questions 16 to 22, review verdict below; architect questions answered in section F)

## What John should do
Settle the questions below, then complete the PRD so the Product Owner can slice it into epics. Product and UX answers are not mine to invent.

- PRD: [prd-collaborative-meal-planner.md](prd-collaborative-meal-planner/prd-collaborative-meal-planner.md) (v1.5.0, draft)
- Read with it: the exercise files in `initiative-store/exercise/`: `01` business case, `02` scope, `03` information model, `04` business rules, `05` customer journey. The PRD cites only `01` and `02`.

## PO review verdict (PRD v1.5.0)
The PRD is a sound base for E01 to E04 and reads well. It is **not yet ready to slice**: it drops the exercise's baseline requirements and rules, covers only one of the brief's three key results, and leaves four product decisions open that block E02 (sharing and voting) and E04 (basket). Specifically:
- The scope deviation from the brief (sharing, voting, list, basket) is flagged clearly. Good. The PM has confirmed it (section E, OQ-4 closed).
- INV-1 to INV-6 are clean EARS rules. INV-2 and INV-3 lean on facts not yet decided (identity without login, the one-hour window): questions 4, 5 and 10.
- OKR-1 to OKR-3 are marked as unconfirmed proposals and are measured "in production", which this exercise cannot do: question 17.
- E01 says nothing about week view, week stepping, persistence or recipe details, so the brief's first slice is not yet traceable to any epic: questions 1 and 16.
- Nothing in the PRD contradicts the exercise files directly, but "plan" (a few days or a week) differs from the brief's information model (one plan per calendar week): question 18.

## Done when
- [ ] OKRs, Scope and non-goals, Shared nouns, Capabilities Matrix and Epic map are filled in.
- [ ] Capabilities, invariants and OKRs carry IDs (`CAP-N`, `INV-N`, `OKR-N`).
- [ ] Invariants are written as EARS rules.
- [ ] Sources list covers `03`, `04` and `05`.
- [ ] The brief's key results KR1 to KR3 and its working assumptions are carried into the PRD or explicitly set aside (questions 3, 16, 17, 19).
- [ ] The questions below are answered or recorded as deferred with an owner and date.

## A. Missing from the PRD (add, no decision needed unless noted)
1. **Baseline planning requirements.** The brief's R1–R5 are absent: week view, week stepping, saved meals returning on the right days, recipe details, moving or removing a meal. The first slice is one recipe on one date, saved across a restart, with recipe details shown. Confirm E01 carries all of this.
   - Answer: Decision: yes. E01 carries R1 to R5, first slice first.
2. **Business rules BR1–BR6.** Adopt as invariants, or say which do not apply. BR2 (a planned meal must refer to a catalogue recipe) also governs what can be proposed and voted on.
   - Answer: Decision: adopt BR1 to BR6 as INV-7 to INV-12. BR2 also limits what can be proposed and voted on (INV-8).
3. **OKRs.** The brief's KR1–KR3 cover planning, finding a plan again and repeat use. What proves sharing, voting and the shopping list worked, and how is it measured?
   - Answer: Decision: OKR-1 (household input), OKR-2 (plan to list), OKR-3 (list to basket) prove sharing, voting and the list worked. Numbers stay PM proposals.

## B. Product decisions
4. **One simulated customer versus several people.** The brief says use one simulated customer. The PRD has a planner and Voters. Who is "the user" in the exercise, and how are Voters represented?
   - Answer: Decision: one real planner; voters are simulated named people the demo can switch to.
5. **Vote window.** When does the one hour start (link shared, proposal made, first vote)? Does it apply to the plan, a day or a proposed meal? Can people vote after the window or after the planner has decided? Which clock counts?
   - Answer: Decision: one hour from when the link is shared, for the whole plan. Closes after the hour or when the planner decides. Server clock counts (INV-3).
6. **Meals per day.** Business rules question 1 asks whether a day can hold several meals. The catalogue has starters, mains and desserts. Does a day's vote pick one meal or several, and are the winners all added?
   - Answer: Decision: a day may hold several meals; the day's vote picks one winner and the planner may add more (INV-13).
7. **What "popular" means.** Yes count, yes minus no, or a ratio? What is shown on a tie?
   - Answer: Decision: rank by yes minus no; a tie is shown as tied and the planner chooses (INV-14).
8. **Open question 1 (OQ-1) restated.** The PRD says Voters cannot suggest meals. So OQ-1 must mean other logged-in Xtra users who are not the planner. Confirm, and answer: may they suggest into someone else's plan? If yes, does the planner approve or ignore?
   - Answer: Decision: confirmed. Other logged-in users may suggest into someone else's plan; it appears only after the planner approves (INV-15). OQ-1 closed.
9. **Open question 2 (OQ-2).** Household only (the working assumption), or are events and offices in? Fold into scope if settled.
   - Answer: Decision: household only. OQ-2 closed and folded into scope.
10. **Changing or retracting a vote.** The PRD says "once". Can a person change their vote before the window closes?
    - Answer: Decision: yes, a voter may change their vote until the window closes (INV-2).
11. **Vote privacy and the link.** Everyone sees everyone's votes by name. Is the link unguessable? Can the planner turn it off or let it expire?
    - Answer: Decision: unguessable link, expires after 7 days, planner can turn it off, votes shown by name (INV-16).
12. **If the planner edits the plan while voting is open** (removes or changes a proposed meal), what happens to the votes?
    - Answer: Decision: removing a proposed meal discards its votes and voters are told why; moving it keeps them (INV-17).

## C. Productise and basket
13. **Scaling rules.** Catalogue ingredients are free-text Dutch strings. Some have no quantity ("peper", "nootmuskaat", "pompoenpitolie"). Yields mix "4 personen", "6 personen", "10 personen", "25 stuks" and "6 stuks". Decide: what happens to unquantified items, how are recipes yielded in pieces scaled, how are "el", "g" and "l" merged across recipes, and how is rounding shown?
    - Answer: Decision: unquantified items stay as "to taste"; piece yields scale in proportion and round up; same units merge; amounts shown to one decimal (INV-18).
14. **Mock product catalogue.** Who defines it, and how is an ingredient matched to a product?
    - Answer: Decision: the PM defines a small mock catalogue; an ingredient matches a product by name lookup.
15. **Collect and Go basket (E04).** It is not in the exercise files, and checkout is out of scope. Is E04 in this exercise, a stub, or deferred?
    - Answer: Decision: E04 is a stub basket screen; the real handoff is deferred. End-to-end tests cover the stub.

## D. Added by the PO review
16. **Brief's working assumptions.** `02` settles: "today" is the device clock in Europe/Brussels; a week is an ISO year-week, Monday to Sunday (1 to 3 January 2027 are week 2026-W53); the week view needs previous and next stepping; screen text is English and recipe content stays Dutch; a restart means closing and reopening the browser (not a private window); no installs on a locked-down laptop. None is in the PRD. Adopt them, or say which do not apply to the sharing and shopping-list parts.
    - Answer: Decision: adopt all. They become INV-19.
17. **How the key results are tested in this exercise.** OKR-1 to OKR-3 are measured "in production", but the exercise has one simulated customer and no production. The brief asks the team to explain how it would test the hypothesis with customers. What is the exercise-level check for each OKR, and what is only a post-launch measure? Also confirm that KR2 (find a plan again) and KR3 (repeat use) stay as OKRs or counter-metrics beside CM-1.
    - Answer: Decision: each OKR gets an exercise check plus a post-launch measure (see the OKRs section). KR2 and KR3 are added as counter-metrics CM-2 and CM-3 beside CM-1.
18. **What is a plan?** The PRD says a plan covers "a few days or a week". The brief's information model says a meal plan is one customer's plan for one calendar week. Is a plan always one ISO week? What if a few days cross a week boundary? What does the share link share: one week or several?
    - Answer: Decision: a plan is one ISO week; the link shares that week only; days crossing a week boundary become two plans (INV-20).
19. **Voters in the information model.** The brief's model has one simulated customer and no voter. Where does a vote live in the data (own record, tied to plan, day, recipe and a voter name or device), and does a vote refer to a recipe by `@id` like a planned meal? Confirm so BR2 and BR4 (same recipe on different dates, each its own identity) still hold when a meal is proposed or chosen.
    - Answer: Decision: a vote is its own record tied to plan, day, recipe `@id` and voter name, so BR2 and BR4 still hold (INV-21).
20. **Owner of the basket question.** The PRD gives open question 3 (OQ-3, how the list reaches the existing basket) to the Architect, but question 15 asks John whether E04 is in this exercise at all. Settle scope first (John), then the how (Winston). Confirm that order.
    - Answer: Decision: confirmed. Scope first (E04 is a stub, decided by the PM), then how (Winston). OQ-3 is rewritten in that order.
21. **Language of the shopping list.** Recipe content is Dutch and screen text is English. Is the shopping list English labels over Dutch ingredient names, and is the mock product catalogue Dutch or English?
    - Answer: Decision: English labels, Dutch ingredient and product names; the mock catalogue uses the Dutch names (INV-22).
22. **Meal slots.** The PO's answer on the same recipe twice in one day (SD-Q4, section F) introduces meal slots such as breakfast and lunch. Which slots exist, must every planned meal have one, and may one slot hold several different recipes (starter, main and dessert at dinner)?
    - Answer: Decision: yes, three meal slots (breakfast, lunch, dinner). Every meal must have a slot. One slot may hold several different recipes, but the same recipe only once per slot. Recorded as INV-28 and INV-23. (Rik, PM, 2026-12-29)

## E. Not for John (route separately)
- **Winston (architect), fresh chat:** a shared link with voting from other devices needs something shared between devices. The brief assumes one customer, local storage and a locked-down laptop with no installs. Decide whether sharing is real or simulated before the share-and-vote epic is written. Also the vote clock, if it must be the same for everyone.
  - Answer: Decision: sharing is real in logic and local in deployment (everything on one machine, localhost). The vote clock is the server's, so it is the same for everyone. The Voter is demonstrated in a second browser profile or tab on a real link page. Nothing is faked. See Decision D1 in the solution design. (Anand, Architect, 2026-12-29)
- **Facilitator:** confirm the scope deviation (sharing, voting, shopping list and basket are listed as out of scope or absent in the brief).
  - Answer: Closed: confirmed by Rik Behaeghe (PM) on 2026-12-29, at the facilitator's request (PRD OQ-4).

## F. Raised by the architect (solution design v5.0), answered by the PO
- **SD-Q4. The same recipe twice on one day, and pressing Save twice** (exercise file 04, questions 2 and 3).
  - Answer: Decision: the same recipe may be planned twice on one day (INV-23, Rik's PRD). The PO adds that it is allowed in different meal slots (for example breakfast and lunch) but only once per meal slot. The slot part is not in the PRD yet and is raised with Rik as Q22. A second identical save creates no second entry. (Suresh, Product Owner, 2026-12-29)
- **SD-Q13. Are the insights context, events and dashboard wanted at all?** They have no requirement in the PRD and no PO story.
  - Answer: Decision: no. The insights dashboard, events and context are dropped for this exercise and listed under "Never" in the PRD. OKRs are checked by the exercise checks, not a dashboard. Already answered in pm-answers-to-architect-questions.md (Q13). (Rik, PM, 2026-12-29)
- **SD-Q18. Pack size and unit in the mock catalogue, and what is shown for an item with no matching product.**
  - Answer: Decision: go with the architect's default (D13). Each mock product carries a pack size and unit; the basket quantity is the number of packs, rounded up; an item whose unit does not match the pack unit stays on the list unmatched. An item with no matching product stays on the list marked "no product found", is not sent to the basket, and the user is told (INV-26, INV-27, Rik's PRD). (Suresh, Product Owner, 2026-12-29)
- The architect's other open questions (SD-Q7, SD-Q9, SD-Q10, SD-Q14 to SD-Q17, SD-Q19) are listed on the Open questions tab of the traceability workbook.

## G. Raised by the UX team, answered by the PM

- **UX-Q1. Do we want to change to other meal timings?** The add-meal screen shows the chips All recipes, Hapje, Voorgerecht, Hoofdgerecht and Dessert ([screenshot](ux-q1-recipe-filter-chips.png)).
  - Answer: Decision: no change to meal timings. The chips are a recipe filter, to browse the catalogue by course. The slots (breakfast, lunch, dinner, INV-28) say when a meal is eaten and are chosen after the user picks a day. Both stay: filter by course, then pick the slot. A dinner can hold a voorgerecht, hoofdgerecht and dessert. The screen must keep the two clearly separate. (Rik, PM, 2026-12-29)

## Suggested epic order, to confirm after the answers
E01 plan and propose (brief's first slice first), then E03 productise, then E02 share and vote, then E04 list to basket.
- Confirm or change: Decision: order E01, E03, E02, E04.

## Return to
Updated PRD path, plus a one-line `Decision:` per answered question, so the Product Owner can record them once and not ask twice.
