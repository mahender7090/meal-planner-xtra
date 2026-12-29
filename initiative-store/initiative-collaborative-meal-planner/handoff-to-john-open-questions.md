# Handoff to John (PM): open questions on the Collaborative Meal Planner PRD

**From:** Suresh (Product Owner, team Santa), with Sofia
**To:** John (`bmad-agent-pm`), in a fresh chat, with Rik (PM, PRD author)
**Status:** DRAFT. Fill every `Answer:` line, delete what you settle yourself, then hand over.
**Date:** 2026-12-29

## What John should do
Settle the questions below, then complete the PRD so the Product Owner can slice it into epics. Product and UX answers are not mine to invent.

- PRD: [prd-collaborative-meal-planner.md](prd-collaborative-meal-planner/prd-collaborative-meal-planner.md) (v1.5.0, draft)
- Read with it: the exercise files in `initiative-store/exercise/`: `01` business case, `02` scope, `03` information model, `04` business rules, `05` customer journey. The PRD cites only `01` and `02`.

## Done when
- [ ] OKRs, Scope and non-goals, Shared nouns, Capabilities Matrix and Epic map are filled in.
- [ ] Capabilities, invariants and OKRs carry IDs (`CAP-N`, `INV-N`, `OKR-N`).
- [ ] Invariants are written as EARS rules.
- [ ] Sources list covers `03`, `04` and `05`.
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

## D. Not for John (route separately)
- **Winston (architect), fresh chat:** a shared link with voting from other devices needs something shared between devices. The brief assumes one customer, local storage and a locked-down laptop with no installs. Decide whether sharing is real or simulated before the share-and-vote epic is written. Also the vote clock, if it must be the same for everyone.
  - Answer: Open: sharing across devices real or simulated, and the vote clock. Raised as OQ-3 in the PRD for Winston.
- **Facilitator:** confirm the scope deviation (sharing, voting, shopping list and basket are listed as out of scope or absent in the brief).
  - Answer: Open: scope deviation confirmation. Raised as OQ-4 in the PRD for the facilitator.

## Suggested epic order, to confirm after the answers
E01 plan and propose (brief's first slice first), then E03 productise, then E02 share and vote, then E04 list to basket.
- Confirm or change: Decision: order E01, E03, E02, E04.

## Return to
Updated PRD path, plus a one-line `Decision:` per answered question, so the Product Owner can record them once and not ask twice.
