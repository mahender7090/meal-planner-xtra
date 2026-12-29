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
   - Answer:
2. **Business rules BR1–BR6.** Adopt as invariants, or say which do not apply. BR2 (a planned meal must refer to a catalogue recipe) also governs what can be proposed and voted on.
   - Answer:
3. **OKRs.** The brief's KR1–KR3 cover planning, finding a plan again and repeat use. What proves sharing, voting and the shopping list worked, and how is it measured?
   - Answer:

## B. Product decisions
4. **One simulated customer versus several people.** The brief says use one simulated customer. The PRD has a planner and Voters. Who is "the user" in the exercise, and how are Voters represented?
   - Answer:
5. **Vote window.** When does the one hour start (link shared, proposal made, first vote)? Does it apply to the plan, a day or a proposed meal? Can people vote after the window or after the planner has decided? Which clock counts?
   - Answer:
6. **Meals per day.** Business rules question 1 asks whether a day can hold several meals. The catalogue has starters, mains and desserts. Does a day's vote pick one meal or several, and are the winners all added?
   - Answer:
7. **What "popular" means.** Yes count, yes minus no, or a ratio? What is shown on a tie?
   - Answer:
8. **Open question 1 (OQ-1) restated.** The PRD says Voters cannot suggest meals. So OQ-1 must mean other logged-in Xtra users who are not the planner. Confirm, and answer: may they suggest into someone else's plan? If yes, does the planner approve or ignore?
   - Answer:
9. **Open question 2 (OQ-2).** Household only (the working assumption), or are events and offices in? Fold into scope if settled.
   - Answer:
10. **Changing or retracting a vote.** The PRD says "once". Can a person change their vote before the window closes?
    - Answer:
11. **Vote privacy and the link.** Everyone sees everyone's votes by name. Is the link unguessable? Can the planner turn it off or let it expire?
    - Answer:
12. **If the planner edits the plan while voting is open** (removes or changes a proposed meal), what happens to the votes?
    - Answer:

## C. Productise and basket
13. **Scaling rules.** Catalogue ingredients are free-text Dutch strings. Some have no quantity ("peper", "nootmuskaat", "pompoenpitolie"). Yields mix "4 personen", "6 personen", "10 personen", "25 stuks" and "6 stuks". Decide: what happens to unquantified items, how are recipes yielded in pieces scaled, how are "el", "g" and "l" merged across recipes, and how is rounding shown?
    - Answer:
14. **Mock product catalogue.** Who defines it, and how is an ingredient matched to a product?
    - Answer:
15. **Collect and Go basket (E04).** It is not in the exercise files, and checkout is out of scope. Is E04 in this exercise, a stub, or deferred?
    - Answer:

## D. Not for John (route separately)
- **Winston (architect), fresh chat:** a shared link with voting from other devices needs something shared between devices. The brief assumes one customer, local storage and a locked-down laptop with no installs. Decide whether sharing is real or simulated before the share-and-vote epic is written. Also the vote clock, if it must be the same for everyone.
  - Answer: Decision: sharing is real in logic and local in deployment (everything on one machine, localhost). The vote clock is the server's, so it is the same for everyone. The Voter is demonstrated in a second browser profile or tab on a real link page. Nothing is faked. See Decision D1 in the solution design. (Anand, Architect, 2026-12-29)
- **Facilitator:** confirm the scope deviation (sharing, voting, shopping list and basket are listed as out of scope or absent in the brief).
  - Answer:

## Suggested epic order, to confirm after the answers
E01 plan and propose (brief's first slice first), then E03 productise, then E02 share and vote, then E04 list to basket.
- Confirm or change:

## Return to
Updated PRD path, plus a one-line `Decision:` per answered question, so the Product Owner can record them once and not ask twice.
