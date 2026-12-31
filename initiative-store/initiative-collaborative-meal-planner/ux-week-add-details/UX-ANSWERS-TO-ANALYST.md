# UX answers to the Analyst's open questions

**From:** Vince Van Roy (UX Designer, team Santa), with Sally
**To:** Wim (Analyst); for Rik (PM), Suresh (PO), Anand (Architect)
**About:** [handoff-analyst-open-questions-for-pm-po-architect.md](../handoff-analyst-open-questions-for-pm-po-architect.md)
**Status:** DRAFT. These are **UX recommendations, not decisions**. The product rules stay with the PM and PO; the `Answer:` lines in Wim's note are theirs to fill. Where a question needs a design, the UX view says what the screen needs.

Context: in the first slice every meal a user adds is **Chosen** (the "Add as" control is hidden until E02), and meal times are Breakfast, Lunch, Dinner (INV-28), chosen after the day. See [UX-SOLUTIONS.md](UX-SOLUTIONS.md) and [DESIGN.md](DESIGN.md).

## 1. Asked of UX

### U-V7: order of tied meals on screen (US-19)
**UX recommendation:** show tied meals as **one group with one rank**, not as 1st and 2nd.
- Group label: "Tied: 2 meals, score +1". Meals below it have no number. The next group is "3rd" (rank skips), so nobody reads the order inside a tie as a result.
- Inside a tie, a fixed order that carries no meaning: day, then meal time (Breakfast, Lunch, Dinner), then course (Hapje, Voorgerecht, Hoofdgerecht, Dessert), then name. Never by who voted first or by number of yes votes, because both suggest a ranking the rule does not have (example 14.2: +3 with 3 yes equals +3 with 4 yes and 1 no).
- Each row shows the score and the counts ("+1 · 2 yes, 1 no"). A zero-vote plan is one tied group, "No votes yet" (example 14.3).
- The planner's action is on each row ("Choose this"), and a one-line hint above a tie says "You decide between tied meals."

## 2. UX view on questions with a screen behind them

### U-V5: suggestions (US-22, US-23)
- **Who picks the meal time:** the **suggester** picks day and meal time while suggesting, because a suggestion cannot be saved without them. At approval the **planner** sees the same two fields prefilled and can change them before confirming. Two people, one default each.
- **Becomes proposed or chosen:** UX leans to **Proposed**: the word "Suggested" already tells the user "waits for your approval", and after approval the household can vote. The planner then chooses as for any proposed meal. One button, "Approve".
- **After the window closed:** allow approval (the planner decides, INV-1) but say so: "Voting is closed. This meal will show as proposed without votes."
- **Not designed yet:** the approve and reject screen. It needs this decision first.

### S6: does a moved meal keep its meal time (US-10)
**UX recommendation:** yes, by default. The move sheet has the same two fields as Add, **Day** and **Meal time**, both prefilled with the current values and both changeable. If the meal is proposed and has votes, show a notice before saving: "Moving this meal to another day keeps its votes with the new day" or the opposite, whichever rule is decided (examples 17.3, 17.4). Confirmation names both: "Moved to Friday 8 January, lunch." Same-recipe-same-meal-time clash uses the existing notice from the Add sheet.

### U-P7: people count (US-25)
- Show the number next to the list it changes, with minus and plus buttons (44 px) and a typed field. The list is never empty: **prefill a default** (the PM decides which; UX has no basis to choose).
- Invalid input keeps the old list and says one thing: "Enter a whole number from 1 to [max]." The same message for 0, negative, 2.5, text and too large. UX has no view on the maximum; it needs the PM's number and only affects the wording.

### U-V1: same name, one voter or two (US-15, US-16)
- The voter types a name once. The device remembers it: "You vote as Jan. Not you? Change name."
- If a name is already used on another device: "Someone already voted as Jan. Add a letter or your surname, for example Jan V." Never silently merge two people. Never overwrite another person's vote.
- Letter case is ignored when comparing ("jan" and "Jan" are the same name) but shown as typed.
- The rule behind it (device token, name as label) is Wim's suggestion; UX agrees and needs it only for the wording above.

### U-V6: exact boundaries (US-14, US-17, US-24)
- Screen wording: **"Voting closes at 19:00"** and a live "closes in 12 minutes". Never "until 19:00", which can be read as inclusive. After it: "Voting closed at 19:00."
- UX recommendation for the instant itself: at exactly 19:00 the window is **closed**, so what the screen says and what the server does match. Same for the 7-day link: "Link works until Sun 10 Jan, 18:00" should mean it stops at 18:00. PM confirms.

### U-P9 and S3: which meals go on the shopping list
Whatever the rule is, the productise screen must **state what is included**: "Shopping list for 5 chosen meals" and, if any are left out, "3 proposed meals are not included. [Choose them]".
One effect of the first slice: because every meal a solo user adds is Chosen, option A ("chosen meals only") costs a solo user nothing today. A "mark as chosen" step is only needed once E02 brings proposed meals. This is evidence for the PM and PO, not a decision.

### U-P4 and U-P6: lines that cannot go to the basket
- Keep the list as the source and show the result in two groups: "In the basket (n)" and "Not in the basket (n)". At the top: "24 of 43 lines can go to the basket." Honest, not alarming.
- Each unmatched line says why in one plain phrase: "The recipe says spoons, the shop sells millilitres" or "Sold by weight, the recipe counts pieces". No codes.
- "To taste" lines (boter, peper en zout) go in their own small group, "To taste. Add what you need." with no quantity and no basket button. This is a recommendation for the screen; whether they are matched to a product is the PM's rule (U-P6).
- If the PM picks option A in U-P4 (accept it), the PRD should say so, because users will meet this in the first minute.

### S1 and S2: plan states
- **S2, chosen back to proposed:** UX can show an "Undo choice" action on a chosen meal (only visible during E02 flows). If the PM allows it, the screen needs a line about whether voting reopens: "Voting stays closed" or "Voting reopens for 1 hour". Not designed yet.
- **S1, still "shared" after the link ends:** the plan header should show the real state in words: "Shared until Sun 10 Jan" while the link works, "Sharing ended" after. UX recommends not saying "shared" once the link is dead.

## 3. Not a UX question
U-P1, U-P2, U-P3, U-P5, U-P8, U-V2, U-V3, U-V8/S4, S5. No screen depends on them yet. U-V3 and U-V8 will need messages once decided (votes after a removal; a second share link), and I will design those then.

## 4. What this changes in the design
Nothing in the current screens (week view, add a meal, recipe details). New screens needed once the owners answer: ranking and ties (US-19), approve and reject a suggestion (US-22, US-23), move and remove with meal time (US-10), people count and shopping list (US-25 to US-31), share link and vote window (US-14).
