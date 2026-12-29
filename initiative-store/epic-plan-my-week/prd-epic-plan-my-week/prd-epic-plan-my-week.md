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
There is no parent PRD. The epic ticket ([epic-plan-my-week.md](../epic-plan-my-week.md)) holds the settled requirements REQ-01 to REQ-17 and REQ-19 (recipe photos), the invariants INV-1 to INV-6 and the OKRs, and this document does not restate them. It adds the journeys, rules, instrumentation, seams and story map around them.

- **Problem:** Xtra customers can find a recipe but have nowhere to keep the decision of what to cook on which day. The size of this problem is untested ([brief](../../brief-meal-planner/brief-meal-planner.md)).
- **Who:** A customer deciding what to cook on a few days before the weekly shop. One simulated customer stands for the exercise.
- **Key results (proposed, fictional case):** OKR-1 **Plan fast**, at least 8 of 10 participants plan three meals on different days within three minutes without help. OKR-2 **Find it again**, at least 9 of 10 name the meal on a given day within 30 seconds. OKR-3 **Plan again**, at least 4 of 10 pilot participants plan the following week; it is out of this exercise and has no owning story.
- **Binding invariants:** INV-1 details read, not copied; INV-2 catalogue untouched; INV-3 failed save is not shown as saved; INV-4 week and day rules; INV-5 language; INV-6 no source fetching.
- **Out:** recipe authoring, generated plans, recommendations, nutrition advice, login, household sharing, shopping lists, checkout, live recipe services, production deployment.
- **Nouns:** planned meal, catalogue recipe, week (ISO year-week, Monday to Sunday), day.
- **Competitor context:** weekly calendar planning is common across Plan to Eat, Paprika and AnyList (verified across three publishers). Claims about Jow, Mealime, Albert Heijn and MyColruyt rest on single or snippet-only sources ([research](../../research-competitor-meal-planning/research-competitor-meal-planning.md)).

## Journeys and flows
The screens, states and exact flows are in [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md). The journeys below are the product-level story. Lien is an illustrative name, not a researched persona.

**UJ-1 — Lien plans three dinners (OKR-1).** Lien opens the planner on the week of Monday 4 January 2027 and sees seven empty days (REQ-01, REQ-07). She opens the recipe list of 11 names, each with its photo (REQ-03, REQ-19), chooses Pompoenrisotto met pecorino and Tuesday 5 January, and saves (REQ-04, REQ-11). Tuesday now shows the meal. She adds Rudolfjes on the same Tuesday (REQ-08) and Lamsschenkel met kruidenrisotto on Sunday 10 January (REQ-04). Value moment: three meals on three days, in under three minutes. *Alternate:* she tries Pompoenrisotto on Tuesday again and is told why it was refused (REQ-09); she plans it on Thursday instead (REQ-10).

**UJ-2 — Lien finds it again (OKR-2).** Days later Lien quits the app, reopens it, and steps to the week of 4 January (REQ-02). Every meal is on its saved day (REQ-12). She opens Tuesday's Pompoenrisotto and reads the category, yield, ingredients and steps straight from the catalogue (REQ-14). Value moment: she names Tuesday's dinner within 30 seconds.

**UJ-3 — Lien changes her mind.** Lien moves Rudolfjes to another date (REQ-15), then removes a meal she no longer wants (REQ-16, REQ-18). *Alternate:* she picks an invalid date and the meal stays where it was, with a reason shown (REQ-17).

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
REQ-01 to REQ-17 and REQ-19 stand as written in the epic ticket and are settled; their ids are cited in the journeys above. This section adds only what the UX work and the review of the business case surfaced.

- **REQ-18 (proposed) — Confirm removal, then undo:** WHEN the customer confirms removing a planned meal, the planner shall remove that meal and offer Undo for [N] seconds. The UX team decided this on 2026-12-29 and it is not yet a requirement ([epic notes](../epic-plan-my-week.md)). The value of [N] is open (OQ-8). The Product Owner decides whether it enters the epic.

Recipe photos are settled as **REQ-19** in the epic (Product Owner decision, 2026-12-29): each recipe shows its photo, and the photo-fallback tile appears where no photo is available. The photo source and rights are still open (OQ-6), so until they are answered every recipe shows the fallback tile.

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
| Recipe photo missing or fails to load | Photo-fallback tile with category and name; layout does not shift | REQ-19 |

Gaps this table found: what happens when a recipe's details cannot be read at open time, and when storage fails on move or remove. Both are handled in the UX states ([EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md)) but have no requirement (OQ-9).

## Instrumentation
The epic has no analytics. The key results are measured by observation, not by product events.

| Key result | How read | By whom |
| --- | --- | --- |
| OKR-1 (8 of 10) | Observed first-use task on the week view with a timer; count participants who finish three meals on different days in three minutes | The product team running the session |
| OKR-2 (9 of 10) | Separate retrieval task after closing the planner; count correct day-to-meal answers within 30 seconds | The same team |
| OKR-3 (4 of 10) | Two-week pilot count; out of this exercise | Not assigned (OQ-2) |

Terms to define before the first session: "without help" and "correctly name" (OQ-3), and whether retrieval is tested straight after closing or after a delay (OQ-4). Observation is the confirmed method; it is not stated as a requirement.

## Seams
| Other side | This epic needs or offers | Owner | If unavailable |
| --- | --- | --- | --- |
| Recipe catalogue (`recipes/*.recipe.jsonld`) | Needs read access to names and details; offers nothing back (INV-2) | Exercise data | Recipe details unavailable state, see [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md#state-patterns) |
| Recipe photos on Libelle Lekker's site | Needs the pictures (REQ-19); rights unconfirmed | Product Owner and architecture | Photo-fallback tile in the design |
| Device storage and clock | Needs durable storage and the Europe/Brussels date | The device | Failed-save rule, REQ-13 |
| Another epic | None. Shopping lists and recommendations are out | n/a | n/a |

## Product specifics
### Consumer and branded product

Look, tone, information architecture and platforms are set by the UX team: [DESIGN.md](../ux-epic-meal-planner/DESIGN.md), [EXPERIENCE.md](../ux-epic-meal-planner/EXPERIENCE.md) and the [prototype](../ux-epic-meal-planner/mockups/meal-planner-xtra.html). Direction B, recipe-first, mobile first. Brand colours are eyeballed, not official. There is no monetization. Stack and storage are for architecture, which does not exist yet.

## Changes to the parent
There is no parent PRD. The epic ticket is the nearest parent, and these changes are proposed for Sofia (Product Owner) to take or leave. I have not edited the ticket.

- Add REQ-18 (confirm and undo on remove), covering UJ-3, in Story 2.
- Done 2026-12-29: recipe photos became REQ-19 in Story 1 (REQ-18 stays the proposed confirm-and-undo).
- Decide whether to spell out the UX team's move-across-weeks decision in REQ-15 and REQ-17, which say "another date" while the epic notes say any week. The PRD deliberately leaves this to the PO.
- Give OKR-3 an owner or mark it out of scope.

## Chunky story slice map
| Story | Outcome | Journeys |
| --- | --- | --- |
| **S1 — Plan a meal and find it again** | A customer plans meals across weeks, comes back, and reads each recipe | UJ-1, UJ-2, UJ-4 |
| **S2 — Change my mind** | A customer moves or removes a meal without side effects | UJ-3 |

**100% coverage matrix**

| Item | Owning story |
| --- | --- |
| REQ-01 to REQ-14, REQ-19 | S1 |
| REQ-15, REQ-16, REQ-17 | S2 |
| REQ-18 (proposed) | S2, if accepted |
| REQ-04 (OKR-1), REQ-12 (OKR-2) | S1 |
| INV-1 to INV-6 | S1 and S2 |
| OKR-3 measurement | **Uncovered**: no story, no requirement (OQ-2) |

Every REQ and invariant has an owner. One item, the OKR-3 measurement, is uncovered by design; the epic parks it outside the exercise.

## Open questions
| ID | Question | Owner | Needed when | Blocks |
| --- | --- | --- | --- | --- |
| OQ-1 | What go/no-go rule and cost apply to the planner? | Sponsor (not named) | Before build decision | Whole epic |
| OQ-2 | Who owns OKR-3, and how is it measured? | Sofia (PO) | Before the pilot | OKR-3 |
| OQ-3 | How are "without help" and "correctly name" defined? | Sofia (PO) | Before the first session | OKR-1, OKR-2 |
| OQ-4 | Is retrieval tested straight after closing or after a delay? | Sofia (PO) | Before the first session | OKR-2 |
| OQ-5 | Is a mealtime per meal out on purpose, and does the plan need cross-device sync? | Sponsor | Before Story 1 refinement | REQ-04, REQ-12 |
| OQ-6 | Where do the photos come from, and may Xtra use them? | Sofia (PO) and architecture | Before build | REQ-19 |
| OQ-7 | After Save, does the customer stay or return to the week? | Sofia (PO) | Before Story 1 refinement | REQ-04 |
| OQ-8 | How many seconds does Undo last? | Sofia (PO) | Before Story 2 refinement | REQ-18 |
| OQ-9 | Should unreadable recipe details and failed move or remove have their own requirements? | Sofia (PO) | Before refinement | REQ-14, REQ-15, REQ-16 |
| OQ-10 | Confirm or change the UX team's design assumptions A1 to A20. | Sofia (PO), Winston for A8, A9, A11 | Before Story 1 refinement | S1 |
