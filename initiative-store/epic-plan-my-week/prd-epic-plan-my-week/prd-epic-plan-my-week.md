---
title: "Epic PRD: Customers plan what to cook this week and find it again"
template: prd-epic
label: "Epic PRD"
version: 1.2.0
status: final
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/ux-epic-meal-planner.md
  - initiative-store/brief-meal-planner/brief-meal-planner.md
  - initiative-store/brd-meal-planner/brd-meal-planner.md
  - initiative-store/research-competitor-meal-planning/research-competitor-meal-planning.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/05-customer-journey.md
---

# Epic PRD: Customers plan what to cook this week and find it again

## Table of Contents

- [Context](#context)
- [Journeys and flows](#journeys-and-flows)
- [Requirements](#requirements)
- [Rules, edge cases and failure modes](#rules-edge-cases-and-failure-modes)
- [Instrumentation](#instrumentation)
- [Seams](#seams)
- [Product specifics](#product-specifics)
- [Changes to the parent](#changes-to-the-parent)
- [Chunky story slice map](#chunky-story-slice-map)
- [Open questions](#open-questions)

## Context
There is no parent PRD. The epic ticket ([epic-plan-my-week.md](../epic-plan-my-week.md)) holds the settled requirements REQ-01 to REQ-21, the invariants INV-1 to INV-6 and the OKRs, and this document does not restate them. It adds the journeys, rules, instrumentation, seams and story map around them.

- **Problem:** Xtra customers can find a recipe but have nowhere to keep the decision of what to cook on which day. The size of this problem is untested ([brief](../../brief-meal-planner/brief-meal-planner.md)).
- **Who:** A customer deciding what to cook on a few days before the weekly shop. One simulated customer stands for the exercise.
- **Key results (proposed, fictional case):** OKR-1 **Plan fast**, at least 8 of 10 participants plan three meals on different days within three minutes without help. OKR-2 **Find it again**, at least 9 of 10 name the meal on a given day within 30 seconds. OKR-3 **Plan again**, at least 4 of 10 pilot participants plan the following week; it is out of this exercise and has no owning story.
- **Binding invariants:** INV-1 details read, not copied; INV-2 catalogue untouched; INV-3 failed save is not shown as saved; INV-4 week and day rules; INV-5 language; INV-6 no source fetching.
- **Out:** recipe authoring, generated plans, recommendations, nutrition advice, login, household sharing, shopping lists, checkout, live recipe services, production deployment.
- **Nouns:** planned meal, catalogue recipe, week (ISO year-week, Monday to Sunday), day.
- **Competitor context:** weekly calendar planning is common across Plan to Eat, Paprika and AnyList (verified across three publishers). Claims about Jow, Mealime, Albert Heijn and MyColruyt rest on single or snippet-only sources ([research](../../research-competitor-meal-planning/research-competitor-meal-planning.md)).

## Journeys and flows
The screens, states and exact flows are in [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md). The journeys below are the product-level story. Lien is an illustrative name, not a researched persona.

**UJ-1 — Lien plans three dinners (OKR-1).** Lien opens the planner on the week of Monday 4 January 2027 and sees seven empty days (REQ-01, REQ-07). She opens the recipe list of 11 names, each with its photo (REQ-03, REQ-19), chooses Pompoenrisotto met pecorino and Tuesday 5 January, and saves (REQ-04, REQ-11). The app returns to the week and Tuesday now shows the meal. She adds Rudolfjes on the same Tuesday (REQ-08) and Lamsschenkel met kruidenrisotto on Sunday 10 January (REQ-04). Value moment: three meals on three days, in under three minutes. *Alternate:* she tries Pompoenrisotto on Tuesday again and is told why it was refused (REQ-09); she plans it on Thursday instead (REQ-10).

**UJ-2 — Lien finds it again (OKR-2).** Days later Lien quits the app, reopens it, and steps to the week of 4 January (REQ-02). Every meal is on its saved day (REQ-12). She opens Tuesday's Pompoenrisotto and reads the category, yield, ingredients and steps straight from the catalogue (REQ-14). Value moment: she names Tuesday's dinner within 30 seconds.

**UJ-3 — Lien changes her mind.** Lien moves Rudolfjes to another date, in any week (REQ-15), then removes a meal she no longer wants and confirms (REQ-16, REQ-18). She taps Undo within 5 seconds and the meal is back on its previous date (REQ-20). *Alternates:* she picks an invalid date and the meal stays where it was, with a reason shown (REQ-17); saving a move or removal fails and the meal shows as it was before, with a reason (REQ-21).

**UJ-4 — A save does not work.** Lien presses Save and storage fails. The planner does not show the meal as saved and says so (REQ-13); meals saved earlier are untouched.

```mermaid
flowchart LR
  A[Open week] --> B[Choose recipe]
  B --> C[Choose day]
  C --> D{Valid and not a duplicate?}
  D -- no --> E[Refused with reason]
  D -- yes --> F{Save works?}
  F -- no --> G[Not shown as saved, reason shown]
  F -- yes --> H[Meal on that day]
  H --> I[Return later: same meal, same day]
  H --> J[Open recipe details]
  H --> K[Move or remove]
```

## Requirements
REQ-01 to REQ-21 stand as written in the epic ticket and are settled; their ids are cited in the journeys above. The Product Owner accepted the proposals from this PRD and from the UX team on 2026-12-29 ([po-decisions-2026-12-29.md](../po-decisions-2026-12-29.md)):

- **REQ-18 — Confirm removal, then undo:** the planner removes the meal on confirmation and offers Undo for 5 seconds.
- **REQ-19 — Recipe photos:** each recipe shows its photo, with the photo-fallback tile where none is available. The 11 photo files are in the design's `assets/photos/` folder, and photo rights are confirmed (OQ-6 closed).
- **REQ-20 — Undo restores:** Undo within 5 seconds restores the meal on its previous date.
- **REQ-21 — Failed change:** a failed move or removal shows the meal as it was and tells the customer why.

REQ-04 (OKR-1) and REQ-12 (OKR-2) already measure the two target bands as behaviour. How the bands themselves are counted is under Instrumentation.

## Rules, edge cases and failure modes
Business rules decided by the Product Owner on 2026-12-29 ([decisions](../business-rule-decisions.md)). Each case below already has a requirement; the table is the builder's checklist.

| Case | What the product does | Requirement |
| --- | --- | --- |
| Date outside the open week | Not saved; reason shown | REQ-05 |
| Recipe not in the catalogue, such as the pending buche | Not saved; reason shown | REQ-06 |
| Day with no meals | Shown as empty, which is valid | REQ-07 |
| Several different meals on one day | All shown | REQ-08 |
| Same recipe twice on one day | Second not saved; reason shown | REQ-09 |
| Same recipe on different days | Each saved | REQ-10 |
| Save pressed twice | One planned meal | REQ-11 |
| Storage fails on save | Not shown as saved; earlier plan unchanged | REQ-13, INV-3 |
| New Year week boundary (1 to 3 Jan 2027 is week 2026-W53) | Weeks follow ISO year-week | INV-4, REQ-02 |
| Move to an invalid date | Meal stays on its saved date; reason shown | REQ-17 |
| Move or removal fails to save | Meal shown as before; reason shown | REQ-21 |
| Undo within 5 seconds of a removal | Meal restored on its previous date | REQ-20 |
| Recipe photo missing or fails to load | Photo-fallback tile with category and name; layout does not shift | REQ-19 |

One gap remains: what happens when a recipe's details cannot be read at open time. It is handled in the UX states ([EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md)) but has no requirement (OQ-9). The failed move or remove gap was closed as REQ-21.

## Instrumentation
The epic has no analytics. The key results are measured by observation, not by product events.

| Key result | How read | By whom |
| --- | --- | --- |
| OKR-1 (8 of 10) | Observed first-use task on the week view with a timer; count participants who finish three meals on different days in three minutes | The product team running the session |
| OKR-2 (9 of 10) | Separate retrieval task after closing the planner; count correct day-to-meal answers within 30 seconds | The same team |
| OKR-3 (4 of 10) | Two-week pilot count; out of this exercise | Not assigned (OQ-2) |

Terms, defined by the Product Owner on 2026-12-29 in the epic notes: "without help" means the observer gives no hint beyond the task prompt. "Correctly name" means naming the exact recipe planned for the asked day. The retrieval task runs straight after the participant closes the planner. Observation is the confirmed method; it is not stated as a requirement.

## Seams
| Other side | This epic needs or offers | Owner | If unavailable |
| --- | --- | --- | --- |
| Recipe catalogue (`recipes/*.recipe.jsonld`) | Needs read access to names and details; offers nothing back (INV-2) | Exercise data | Recipe details unavailable state, see [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md#state-patterns) |
| Recipe photos on Libelle Lekker's site | Needs the pictures (REQ-19); rights confirmed 2026-12-29 | Product Owner and architecture | Photo-fallback tile in the design |
| Device storage and clock | Needs durable storage and the Europe/Brussels date | The device | Failed-save rule, REQ-13 |
| Another epic | None. Shopping lists and recommendations are out | n/a | n/a |

## Product specifics
### Consumer and branded product

Look, tone, information architecture and platforms are set by the UX team: [DESIGN.md](../ux-epic-meal-planner/DESIGN.md), [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md) and the [prototype](../ux-epic-meal-planner/mockups/meal-planner-xtra.html). Direction B, recipe-first, mobile first. Brand colours are eyeballed, not official. There is no monetization. Stack and storage are for architecture, which does not exist yet.

## Changes to the parent
There is no parent PRD. The epic ticket is the nearest parent. The Product Owner applied the changes this PRD proposed; I have not edited the ticket ([decisions](../po-decisions-2026-12-29.md)).

| Proposed change | Outcome |
| --- | --- |
| Add confirm-and-undo on remove | Done: REQ-18 and REQ-20, in Story 2 |
| Recipe photos need a requirement | Done: REQ-19, in Story 1 |
| Spell out move across weeks | Done: any week, recorded in the epic notes |
| Cover a failed move or remove | Done: REQ-21, in Story 2 |
| Give OKR-3 an owner or mark it out | Out of the exercise and unowned, as the epic states |

## Chunky story slice map
| Story | Outcome | Journeys |
| --- | --- | --- |
| **S1 — Plan a meal and find it again** | A customer plans meals across weeks, comes back, and reads each recipe | UJ-1, UJ-2, UJ-4 |
| **S2 — Change my mind** | A customer moves or removes a meal, with undo, without side effects | UJ-3 |

The Product Owner declined my suggestion to split Story 1: the first story covers the same-day rules (REQ-08, REQ-09, REQ-11) together, and a split would leave a very thin second slice. Revisit if Story 1 proves too big to build.

**100% coverage matrix**

| Item | Owning story |
| --- | --- |
| REQ-01 to REQ-14, REQ-19 | S1 |
| REQ-15 to REQ-18, REQ-20, REQ-21 | S2 |
| REQ-04 (OKR-1), REQ-12 (OKR-2) | S1 |
| INV-1 to INV-6 | S1 and S2 |
| OKR-3 measurement | **Uncovered**: no story, no requirement (OQ-2) |

Every REQ and invariant has an owner. One item, the OKR-3 measurement, is uncovered by design; the epic parks it outside the exercise.

## Open questions
Still open:

| ID | Question | Owner | Needed when | Blocks |
| --- | --- | --- | --- | --- |
| OQ-1 | What go/no-go rule and cost apply to the planner? | Sponsor (not named) | Before build decision | Whole epic |
| OQ-2 | Who owns OKR-3, and how is it measured? Out of the exercise and unowned. | Sofia (PO) | Before the pilot | OKR-3 |
| OQ-9 | Should unreadable recipe details have their own requirement? (Failed move or remove is now REQ-21.) | Sofia (PO) | Before refinement | REQ-14 |

Settled by the Product Owner on 2026-12-29 ([decisions](../po-decisions-2026-12-29.md)); she can reverse any of them:

| ID | Question | Decision |
| --- | --- | --- |
| OQ-3 | How are "without help" and "correctly name" defined? | Defined in the epic notes, see Instrumentation |
| OQ-4 | Is retrieval tested straight after closing or after a delay? | Straight after the participant closes the planner |
| OQ-5 | Is a mealtime per meal out, and does the plan sync across devices? | A meal has only a date, and the plan lives on one device with no sync |
| OQ-6 | Where do the photos come from, and may Xtra use them? | The 11 files are in the design's `assets/photos/` folder; rights are confirmed (reported by Sally, 2026-12-29) |
| OQ-7 | After Save, does the customer stay or return to the week? | Returns to the week and shows the new meal |
| OQ-8 | How many seconds does Undo last? | 5 seconds |
| OQ-10 | Design assumptions A1 to A20 | Accepted, except A11 (bundled photos), which now applies because photo rights are confirmed, and A14 (landscape) and A16 (large text) are parked as not reviewed |
