---
title: "Plan my week: is the problem worth an initiative?"
template: opportunity
version: 1.3.0
description: "Whether a problem is worth an initiative, before any solution."
status: final
created: 2026-12-29
updated: 2026-12-29
author: Roshan Shendre (Analyst, team mk)
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/exercise/data/README.md
  - initiative-store/exercise/data/recipes/
  - initiative-store/initiative-plan-my-week/initiative-plan-my-week.md
  - initiative-store/initiative-plan-my-week/open-questions-by-role.md
---

# Plan my week: is the problem worth an initiative?

**Verdict in one line:** conditional go. Build the smallest slice to learn, not to prove, and collect customer evidence in parallel, because the brief's central claim is assumed, not observed.

## Table of Contents

- [Problem](#problem)
- [Who has it](#who-has-it)
- [How big](#how-big)
- [Alternatives](#alternatives)
- [Why us](#why-us)
- [Why now](#why-now)
- [Success measures](#success-measures)
- [Critical success factors](#critical-success-factors)
- [Recommendation](#recommendation)
- [Appendix: business rules for the first story](#appendix-business-rules-for-the-first-story-proposed)

## Problem

Customers who plan several meals "often have to remember their choices or keep a separate note" ([lean business case](../exercise/01-lean-business-case.md)). Finding a recipe answers "what could I cook?", not "what are we eating on Tuesday?". The decision gets made, then lost.

**Evidence status: none held.** The brief offers no interviews, usage data or support tickets, so the problem is believed, not seen. The brief itself calls its measures "proposed product validation targets for the fictional case, not current Xtra results".

| Claim in the brief | Status |
|---|---|
| Customers plan several meals and track them in notes or memory | `[ASSUMPTION: no source given]` |
| A planner makes Xtra useful before the shopping trip | `[ASSUMPTION: no link to a business outcome such as visits or basket]` |
| Planning is valuable without shopping lists or checkout | `[ASSUMPTION: weakest claim; see Recommendation]` |

## Who has it

The brief's customer is "someone who wants to decide what to cook on several days this week", and the exercise uses one simulated customer ([scope](../exercise/02-scope-and-requirements.md)). That is not specific enough to find a person.

- **Most likely holders** `[ASSUMPTION]`: households that do a weekly shop and cook on most days, and who decide meals before shopping, as the [customer journey](../exercise/05-customer-journey.md) assumes.
- **Test of real need:** who would be upset, not merely interested, if the planner disappeared after a month of use. The brief gives no way to tell yet. The interviews and pilot below are meant to find that person.

## How big

**Cannot be sized from the sources.** The brief holds no population, frequency or value figure, and none is invented here.

| Step | Figure | Source |
|---|---|---|
| Xtra customers who shop weekly | unknown | `[ASSUMPTION: needed from Xtra]` |
| Of those, who plan meals before shopping | unknown | `[ASSUMPTION: first interview question]` |
| Value per planning customer (visits, basket, retention) | unknown | `[ASSUMPTION: the brief links no value]` |

Sizing is not needed to run the first slice. It is needed before anyone funds more than the first slice.

## Alternatives

None of these are researched from outside sources. They are what a customer plausibly does today `[ASSUMPTION]`.

| How customers cope today | Cost to the customer | Where it falls short |
|---|---|---|
| Remember the plan | Forgetting, re-deciding on the day | Nothing to revisit |
| Paper or phone note | Plan sits apart from the recipe | No link to the recipe or its ingredients |
| Another app, or a recipe site's own list | Switching context | Unknown, not checked |

**Open point:** whether a note is "good enough" is the whole question. If it is, the planner has to be clearly better than a note, not just equal to it.

## Why us

`[ASSUMPTION: the brief states no advantage.]` A credible candidate is that Xtra already has recipes and, later, the shopping basket, so a plan could connect to them. The brief takes shopping lists out of scope for release one, so this advantage is not used or tested in the first release.

## Why now

The brief gives no change that makes this the moment. Timing rests on the workshop exercise, not on the market. `[ASSUMPTION]` Waiting costs little: the risk of waiting is small, while building the wrong thing is the larger risk.

## Success measures

The brief proposes three key results. They are proposed targets, not current results, and the exercise demonstrates only the behaviour behind KR1 and KR2.

| Measure | What it tells us | Limit |
|---|---|---|
| KR1: 8 of 10 schedule three meals on different days in 3 minutes, unaided | The screen is usable | Usability, not value |
| KR2: 9 of 10 reopen the plan and name a day's meal in 30 seconds | The plan persists and is readable | Usability, not value |
| KR3: 4 of 10 who plan in week one also plan a meal for the next week | The only value signal | Two weeks, ten people, "not proof" |

**What would show it did not work:** KR1 and KR2 met, but fewer than 4 of 10 plan a second week even with a larger catalogue. That would reject the standalone-planner idea.

**Added measure, not in the brief:** five short customer interviews before or alongside the build, asking "how did you decide what to cook last week, and where did you write it down?" This is the cheapest way to turn the main assumption into evidence.

## Critical success factors

| Factor | Status today |
|---|---|
| Customers actually plan meals ahead and lose those plans | **Not true as far as we know.** Unevidenced; this is the risk. |
| A plan is worth keeping without a shopping list | **Not verified.** A low KR3 could mean weak demand or the missing list, and the pilot cannot tell which. |
| The catalogue is large enough for repeat planning | **Weak.** 11 recipes: 2 Hapje, 2 Voorgerecht, 4 Hoofdgerecht, 3 Dessert. Only 4 are real mains, so a pilot customer runs out within a week and can depress KR3 for reasons unrelated to demand. |
| The first slice tells us something | **Limited.** One recipe on one date, reloaded after a restart, proves the plumbing works. It says nothing about demand. |
| Plans survive a full restart in a normal window | Buildable and checkable ([scope](../exercise/02-scope-and-requirements.md)). |
| Data handling is honest | Yields mix units ("4 personen", "25 stuks"), so show them as written and never parse them. The title-only record in `exercise/data/pending/` must never be offered as a recipe. |

## Recommendation

**Conditional go.** Run the first slice because it is cheap and the brief expects it. Treat it as learning, and do not report it as validation of the hypothesis.

1. **Do not claim value from KR1 and KR2.** They show usability only. Report them as that.
2. **Collect interview evidence in parallel** (five conversations), so the main assumption gets a source.
3. **Plan the KR3 pilot with a larger catalogue**, or accept that a low KR3 on 11 recipes is inconclusive.
4. **Decide what a low KR3 means before the pilot runs:** with no shopping list, one result can mean weak demand or a missing feature, so agree the reading in advance.

**Evidence that would change this:**
- Toward **no-go**: interviews show customers rarely plan ahead, or already do it well with a note. Or KR1 and KR2 pass while KR3 stays under 4 of 10 with a larger catalogue.
- Toward **go**: interviews show customers lose plans, and KR3 reaches 4 of 10 or more.

## Appendix: business rules for the first story (proposed)

Proposed answers to the five analyst questions in [business rules](../exercise/04-business-rules.md). They are proposals; the team and the Product Owner decide. Do not let an agent choose a rule silently.

| # | Question | Proposed answer | Basis |
|---|---|---|---|
| 1 | Can a day hold more than one planned meal? | **Yes.** | Catalogue categories (Hapje, Voorgerecht, Hoofdgerecht, Dessert) are courses of one meal. The Product Owner decided this on 2026-12-29 (PO-2). |
| 2 | Same recipe twice on the same day? | **Blocked** as a duplicate, with an "already planned for that day" message (INV-8 in the initiative). | Every main course serves 4, so cooking the same dish twice in a day is implausible; an accidental repeat is far more likely. |
| 3 | Save pressed twice? | **One** planned meal is saved. | Same input as question 2. |
| 4 | Do answers 2 and 3 conflict? | **No.** Both give one saved meal plus the message. | The planner cannot tell an accidental same-day repeat from an intentional one, and the team accepts that. A different date is allowed (BR4). The second Save shows the "already planned" message, not an error. The UX Designer owns the wording (UX-1); the Product Owner decides. |
| 5 | What does the first story need? | Questions 1 to 4. Only the message wording can wait. | The Product Owner folded 1 to 4 into story 1 (PO-2). |

### Worked example on catalogue data

| Input | Result |
|---|---|
| Sunday 3 January 2027, any recipe | Saved in week **2026-W53** (its last day). It does not appear in 2027-W01. |
| Monday 4 January 2027 | First day of week **2027-W01**. |
| Tuesday 5 January: *Pompoenrisotto met pecorino* (`…libelle-lekker-1991`) | Saved. |
| Thursday 7 January: the same recipe | Saved, with its own identity (BR4). |
| Tuesday 5 January: the same recipe again, or a double Save | **Blocked.** One entry stays; the customer sees "already planned for that day". |
| Tuesday 5 January: *Marmercake met chocoladeglazuur* (`…libelle-lekker-14473`), a dessert | Saved alongside the risotto. |
| 11 January added to the week of 4 January | **Rejected** (BR1): the date is outside that week. |
