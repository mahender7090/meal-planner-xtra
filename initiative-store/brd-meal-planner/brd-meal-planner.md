---
title: "Business Requirements: Xtra Meal Planner (Plan my week)"
template: brd
label: "Business Requirements Document (BRD)"
version: 1.4.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - initiative-store/brief-meal-planner/brief-meal-planner.md
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/research-competitor-meal-planning/research-competitor-meal-planning.md
---

# Business Requirements: Xtra Meal Planner (Plan my week)

## Table of Contents

- [Summary](#summary)
- [Objectives](#objectives)
- [Stakeholders](#stakeholders)
- [Scope](#scope)
- [Current and future process](#current-and-future-process)
- [Business requirements](#business-requirements)
- [Business rules](#business-rules)
- [Constraints and assumptions](#constraints-and-assumptions)
- [Cost and benefit](#cost-and-benefit)
- [Traceability](#traceability)
- [Open questions](#open-questions)
- [Approval](#approval)

## Summary
<!-- open -->
Xtra wants customers to be able to decide what to cook on which days of a week, and to find those decisions again later. Today a customer can find a recipe on Xtra but has nowhere to keep the decision. The business needs a first release that proves planning is useful on its own, before shopping lists or checkout. Whether customers value this is a hypothesis; no data on the size of the need exists yet ([brief](../brief-meal-planner/brief-meal-planner.md)).

## Objectives
<!-- open -->
Objective: make it easy for customers to decide what to cook this week and find those decisions again ([business case](../exercise/01-lean-business-case.md)). These are proposed validation targets for a fictional case, not current Xtra results.

| Handle | Measure | Target |
| --- | --- | --- |
| **KR1 Plan fast** | Participants who schedule three meals on different days within three minutes, without help | at least 8 of 10 |
| **KR2 Find it again** | Participants who reopen the plan and correctly name the meal on a given day within 30 seconds | at least 9 of 10 |
| **KR3 Plan again** | Pilot participants who plan in week one and also plan the following week | at least 4 of 10 |

The terms "without help" and "correctly name", and the retrieval timing, are not yet defined (see Open questions).

## Stakeholders
<!-- open -->
| Role | Who | Part |
| --- | --- | --- |
| Asks and owns the outcome | [ASSUMPTION: Xtra (Colruyt Group) product sponsor, name needed] | Decides whether the planner goes ahead |
| Product Owner | Sofia (PO agent), per the epic | Owns the epic and its rule decisions |
| Business analysis | Mary | Writes this document |
| Approves | Not named | Signs the Approval block |
| Affected | Xtra customers who plan a weekly shop | Use the planner |
| Not in the room | Store and delivery teams, anyone running Xtra recipes today [ASSUMPTION] | May be affected later when shopping links arrive |

## Scope
<!-- open -->
**In the first release:** see a week and what is planned on each day; step between weeks; browse the supplied recipes; schedule a recipe on a day of the open week; keep the plan so it is there on return; open a planned meal to see its recipe details. Moving or removing a planned meal is the next slice, after the first is verified ([02-scope-and-requirements.md](../exercise/02-scope-and-requirements.md)).

**Out:** recipe authoring, generated meal plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services, production deployment.

**What a builder might wrongly assume is in:** a mealtime per meal (breakfast, lunch, dinner), generated menus, or shopping lists. Most competitors offer a mealtime ([research](../research-competitor-meal-planning/research-competitor-meal-planning.md)); here it is out unless the sponsor says otherwise.

## Current and future process
<!-- open -->
Today, a customer finds a recipe on Xtra, then keeps the decision elsewhere, such as memory or a note ([business case](../exercise/01-lean-business-case.md), unmeasured). After the change:

```mermaid
flowchart LR
  A[Customer wants to decide what to cook] --> B[Opens the planner on this week]
  B --> C[Chooses a recipe]
  C --> D[Picks a day in the open week]
  D --> E[Saves the meal]
  E --> F[Sees the meal on that day]
  F --> G[Returns later]
  G --> H[Finds the same meal on the same day]
```

Where it goes wrong today: the decision lives outside Xtra, so it is lost or forgotten. Where it may still go wrong after: a failed save, or a plan that cannot be found. Both are covered by the rules below.

## Business requirements
<!-- open -->
Priority: Must means the first release fails without it; Should means it follows after the first release is verified. Owners are roles; named owners are open.

| ID | Requirement (outcome) | Owner | Source | Priority | How verified |
| --- | --- | --- | --- | --- | --- |
| BR-1 **See my week** | A customer can see the days of a chosen week and what is planned on each. | Product Owner | R1 in [scope](../exercise/02-scope-and-requirements.md) | Must | Observed task (KR1) |
| BR-2 **Choose a meal** | A customer can browse the supplied recipes and schedule one on a day of the open week. | Product Owner | R2 in scope | Must | Observed task (KR1) |
| BR-3 **Find it again** | A customer who leaves and comes back sees the same meals on the same days. | Product Owner | R3 in scope | Must | Retrieval task (KR2) |
| BR-4 **Know what to cook** | A customer can open a planned meal and see the recipe details, name, category, yield, ingredients and steps. | Product Owner | R5 in scope | Must | Observed task |
| BR-5 **Change my mind** | A customer can move or remove a planned meal without changing the original recipe. | Product Owner | R4 in scope | Should | Observed task; builds after the first release |
| BR-6 **Trust the plan** | The customer is told when a save fails, and the plan is never shown as saved when it was not. | Product Owner | INV-3 in [epic](../epic-plan-my-week/epic-plan-my-week.md) | Must | Failure case checked |
| BR-7 **Show repeat use** | The business can see whether planners come back for a second week. | [ASSUMPTION: Product Owner; the epic assigns this to no story] | KR3 | Should | Two-week pilot; early signal only |

If everything cannot be delivered, the sources rank BR-5 after the first release. Which of the Must items the sponsor would give up first is not stated.

## Business rules
<!-- open -->
Decided by the Product Owner on 2026-12-29 unless noted ([decisions](../epic-plan-my-week/business-rule-decisions.md)). Each rule has one owner, the Product Owner.

- **RULE-1 — Several meals a day:** A day can hold more than one planned meal.
- **RULE-2 — No same recipe twice a day:** The same recipe cannot be planned twice on the same day. It can be planned on other days.
- **RULE-3 — One press, one meal:** Pressing save twice creates one planned meal, not two.
- **RULE-4 — Week definition:** A week runs Monday to Sunday and is identified by its ISO year-week. Around New Year this matters: 1 to 3 January 2027 belong to week 2026-W53.
- **RULE-5 — Today:** "Today" is the device clock in the Europe/Brussels time zone; the planner opens on the week that contains it.
- **RULE-6 — Day in the open week:** A meal can only be planned on a day of the week that is open.
- **RULE-7 — Recipe must exist:** Only recipes in the supplied catalogue can be planned; anything else, such as pending recipes, is refused with a message.
- **RULE-8 — Catalogue untouched:** Planning never changes a catalogue recipe.
- **RULE-9 — Details read, not copied:** Recipe details are read from the catalogue each time they are shown, so a plan never goes stale.
- **RULE-10 — Language:** Screen text is English; recipe names and content stay exactly as in the catalogue.

## Constraints and assumptions
<!-- open -->
- The recipe catalogue is the supplied set of 11 recipes; it has no images.
- A recipe's source link may be shown as text but is never followed.
- Targets are proposed validation targets for a fictional case.
- Assumption: planning has value without shopping lists. Competitors tie planning to shopping lists or baskets (Paprika, Plan to Eat, Jow; vendor pages, single source each), so this is a risk to the first release's premise.
- Assumption: one simulated customer stands for all customers.

## Cost and benefit
<!-- open -->
No business case with cost exists, so this section stands in: no cost, effort or expected return has been supplied. Benefit is the hypothesis that planning makes recipes more useful to customers. Who bears the cost, and what return would justify it, are open questions. My review of the [lean business case](../exercise/01-lean-business-case.md) found no cost, return or go/no-go rule in it.

## Traceability
<!-- open -->
| BR | PRD or SRS line | Test | Ticket |
| --- | --- | --- | --- |
| BR-1 | | | |
| BR-2 | | | |
| BR-3 | | | |
| BR-4 | | | |
| BR-5 | | | |
| BR-6 | | | |
| BR-7 | | | |

## Open questions
<!-- open -->
| Question | Owner | Blocks |
| --- | --- | --- |
| Who is the sponsor, and who signs? | Not named | Approval |
| What go/no-go rule applies (for example, KR1 and KR2 met and KR3 at least 4 of 10)? | Sponsor | Whether to build |
| What would justify the cost, and what is the cost? | Sponsor | Cost and benefit |
| How are "without help" and "correctly name" defined, and is retrieval tested after a delay? | Product Owner | BR-1, BR-3 |
| Which story or pilot step owns KR3? | Product Owner | BR-7 |
| Is a mealtime per meal deliberately out? | Sponsor | Scope |
| Does the plan have to sync across devices, or only be kept on one? | Sponsor | BR-3 |
| Which Must item would the business give up first? | Sponsor | Priorities |

## Approval
<!-- open -->
| Name | Role | Decision | Date |
| --- | --- | --- | --- |
| | | | |
