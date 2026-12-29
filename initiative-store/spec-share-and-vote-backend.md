---
title: "Share a week and vote, backend part"
source: "US-13, US-14, US-15, US-16, US-17, US-18 and US-24 in tickets/epic-share-and-vote"
status: draft
created: "2026-12-29"
references:
  - initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - initiative-collaborative-meal-planner/e02-voting-rule-examples.md
  - initiative-collaborative-meal-planner/handoff-analyst-open-questions-for-pm-po-architect.md
  - solution-design-meal-planner/solution-design-meal-planner.md
---

# Share a week and vote, backend part

The REQ numbers in this file are local to this spec. The INV numbers are those of the PRD.

## Intent & Invariants

The planner shares one week with a link. Household members open the link without an account and vote yes or no on the proposed meals. Everybody with the link sees all votes.

- **INV-2, INV-21, INV-31:** One vote for each device and each planned meal. The name is only a label.
- **INV-3:** One vote window of one hour for the whole plan, on the clock of the server. A vote at exactly the closing time is refused.
- **INV-4:** Everybody with the link sees every vote with the name of the voter.
- **INV-5:** The link gives access to reading and voting only.
- **INV-16, INV-37:** The link cannot be guessed. It works up to, but not including, 7 days, and the planner can turn it off.
- **INV-20:** A link is for one week only.

**Out of scope, for the next step**

- US-19: the order of the meals by score, and ties.
- US-20: close voting early. Until then, choosing a meal does not close the voting (INV-24).
- US-21: tell the voters that a meal is removed. The votes of a removed meal already disappear from the view.
- US-22 and US-23: suggestions.
- The screens to share and to vote, because they have no design yet.

## Requirements

**The link**

- **REQ-01:** WHEN the planner shares a week, the system shall create a link and open the vote window. It shall answer with the link, the closing time and the end of the link.
- **REQ-02:** The token in the link shall be long and random. The database shall keep only a hash of it, so the link shows one time only.
- **REQ-03:** IF the week already has an active link, THEN the system shall refuse a second one and say so. After the link is turned off or has ended, the planner can share the week again, with a new link, a new window and no votes.
- **REQ-04:** WHEN the planner turns the link off, the link shall stop at once.
- **REQ-05:** IF a link is unknown, has ended or is turned off, THEN the system shall say "This link is no longer active." and shall show no plan data.

**Voting**

- **REQ-06:** WHEN a voter opens the link, the system shall show the seven days of that week with only the proposed meals, the closing time, and if voting is open.
- **REQ-07:** WHILE the window is open, the system shall accept a yes or a no on a proposed meal, with a name. IF the name is empty or longer than 40 characters, THEN the system shall refuse the vote and say why.
- **REQ-08:** WHEN the same device votes again on the same meal, the new vote shall replace the old one.
- **REQ-09:** IF the window is closed, THEN the system shall refuse the vote and say "Voting has closed. Your vote was not counted." The link then still shows all votes.
- **REQ-10:** IF the meal is not a proposed meal of that week, THEN the system shall refuse the vote.

**The result**

- **REQ-11:** For each proposed meal, the system shall show every vote with its name, the number of yes votes and no votes, and the score (yes minus no). Two devices with the same name shall show as "Sam" and "Sam (2)".
- **REQ-12:** The planner shall see the same votes, and the times of the link and the window, but not the link itself.
- **REQ-13:** The answers shall never contain the token of a voter, a meal that the planner added directly as chosen, or a suggested meal.

**Failures**

- **REQ-14:** Links, windows and votes shall stay after a restart. The window shall not start again.
- **REQ-15:** IF a service is not available, THEN the system shall say so, and shall never show a vote as saved when that is not certain. IF only the voting service is down, THEN the week view, adding, moving and removing meals shall still work.

## Design

- **New service:** `backend/voting/` on port 3004, with its own database file (design D12, D14). `npm start` also starts it.
- **Calls of the BFF**

| Call | Who | What it does |
|---|---|---|
| `POST /api/weeks/{week}/share` | Planner | Creates the link |
| `GET /api/weeks/{week}/share` | Planner | Shows the times and the votes |
| `DELETE /api/weeks/{week}/share` | Planner | Turns the link off |
| `GET /api/shared/{token}` | Voter | Shows the proposed meals and the votes |
| `PUT /api/shared/{token}/meals/{mealId}/vote` | Voter | Votes yes or no, or changes the vote |

- **Voter:** the page of the voter makes a random device token and sends it with each vote (design D11).
- **Proposed meals:** the BFF reads them from the planning service each time. The voting service keeps only votes, links and times (design D6).
- **Time:** the length of the window can be changed with a setting, for a demo (design D12). The tests use a simulated clock.

## Limits

- The login is still simulated. Everybody who can reach the planner calls is the planner.
- A person with two devices can vote two times. The design accepts this.
- A meal that is chosen from a proposal disappears from the voter view until US-20 is built.

## Verification

| Proves | How |
|---|---|
| All requirements | API tests on the BFF with the real services, a simulated clock and a new database |
| REQ-03, REQ-05, REQ-07, REQ-09 | Tests one millisecond before and exactly at the end of the window and of the link |
| REQ-14, REQ-15 | Tests with a restart and with each service stopped |
| The complete flow | Live check: propose two meals, share, vote from two devices, change a vote, and let a short window close |
