---
title: "Epic UX: Customers plan meals on a week and find them again"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
agents: [bmad-agent-ux-designer]
companions: [EXPERIENCE.md, DESIGN.md]
status: final
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../epic-plan-meals-on-a-week.md
  - ../tickets/story-customers-plan-and-keep-meals-on-a-week.md
  - ../tickets/story-customers-read-the-recipe-of-a-planned-meal.md
  - ../../epic-change-my-plans/tickets/story-customers-move-or-remove-a-planned-meal.md
  - ../../../open-questions-by-role.md
  - ../../../arch-spine-plan-my-week/arch-spine-plan-my-week.md
---

# Epic UX: Customers plan meals on a week and find them again

Run summary. The contract is [EXPERIENCE.md](EXPERIENCE.md); visual tokens are in [DESIGN.md](DESIGN.md). Written by the UX Designer agent at the Developer's request. **Every decision here is a proposal until the Product Owner or team confirms it.**

## Table of Contents

- [Context and inherited system](#context-and-inherited-system)
- [Screens and IA](#screens-and-ia)
- [Flows and journeys](#flows-and-journeys)
- [States and edge cases](#states-and-edge-cases)
- [Component and visual deltas](#component-and-visual-deltas)
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references)
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited system

Covers epic [E01 plan meals on a week](../epic-plan-meals-on-a-week.md) (stories 1 and 2) and, because the team asked for every story, the E02 story [move or remove a planned meal](../../epic-change-my-plans/tickets/story-customers-move-or-remove-a-planned-meal.md). The app is the React Native phone app in the [architecture spine](../../../arch-spine-plan-my-week/arch-spine-plan-my-week.md). No parent `ux-system` or `DESIGN.md` exists, so this run includes a standalone [DESIGN.md](DESIGN.md). There was no brand kit; the look follows the team's UI reference (day strip, teal accent). No PRD was used; the initiative and epic tickets were the source.

## Screens and IA

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Week | App open | Week strip and the selected day's meals | E01-REQ-01, 02, 03 |
| Recipe list | Choose recipe, Add another meal | Browse 11 recipes | E01-REQ-04 |
| Day sheet | Tap a recipe | Choose the day, save | E01-REQ-05 to 11 |
| Recipe details | Tap a meal | Read the recipe | E01-REQ-13 to 15 |
| Actions, Move, Remove sheets | "⋯" on Recipe details | Change a plan | E02-REQ-01 to 07 |

Restart persistence (E01-REQ-12, E02-REQ-08) and the catalogue check (E01-REQ-10) are not screens; the UI shows their outcomes. Full table in [EXPERIENCE.md](EXPERIENCE.md#information-architecture).

## Flows and journeys

Five flows: plan a meal, find the plan again, read the recipe, move a meal to another week, remove a meal. Steps, recovery branches and requirement IDs are in [EXPERIENCE.md](EXPERIENCE.md#key-flows).

## States and edge cases

Covered: loading, empty day, day with meals, already planned, save failed, change failed, outside the week, recipe not in catalogue, recipe not found, confirmation, focus. Offline and permission states do not apply (local services only). Wording and rules: [EXPERIENCE.md](EXPERIENCE.md#state-patterns).

Two states are not in any story: *plan could not be loaded* and *clock rolls into a new week while a sheet is open*. Both are specified as safeguards and listed below.

## Component and visual deltas

No parent system, so all components are new: week label with arrows, day tile, meal card, recipe row, day chips, buttons, message, sheet. Behaviour: [EXPERIENCE.md](EXPERIENCE.md#component-patterns). Tokens: [DESIGN.md](DESIGN.md).

## Microcopy and accessibility

The exact wording for UX-1 (already planned, save failed, outside the week) and for the other messages:

| Message | Text |
|---|---|
| Already planned | "*Recipe* is already planned for *Tuesday 5 January*." |
| Save failed | "Couldn't save. Your plan has not changed." |
| Change failed | "Couldn't save the change. Your plan is as it was." |
| Outside the week | "*Sunday 3 January* is not in this week (*4 – 10 Jan*). Pick a day from this week." |
| Recipe not in catalogue | "That recipe is not in the catalogue." |
| Recipe not found | "We can't find this recipe any more. It is still on your plan." |
| Empty day | "Nothing planned for *Wednesday 6 January*" |

Placement: inside the sheet, above the choices, where the action happened. Accessibility defaults (48-point targets, 4.5:1 contrast, spoken day labels, large text, reduced motion) are in [EXPERIENCE.md](EXPERIENCE.md#accessibility).

## Mockups and visual references

| Artifact | What it shows | Linked from |
|---|---|---|
| [week-plan-prototype.html](mockups/week-plan-prototype.html) | Clickable styled prototype with real catalogue data: plan, read, move, remove, all message states. Controls simulate save failure and missing recipes. | [EXPERIENCE.md](EXPERIENCE.md#information-architecture) |
| [plan-my-week-wireframes.html](wireframes/plan-my-week-wireframes.html) | Low-fidelity screens and states with requirement IDs | [EXPERIENCE.md](EXPERIENCE.md#information-architecture) |

The prototype fixes the clock to Wednesday 6 January 2027 and keeps data in the browser. The real app reads the device clock (Europe/Brussels) and stores data through the backend. Neither file has been checked on a physical device.

## System impact and deferred

None for a parent system (none exists). Deferred: dark mode, a bottom navigation bar (needs shopping or lists, which are out of scope), brand colours, tablet layout, localisation of screen text.

## Open questions

| # | Question | Who decides | Needed by |
|---|---|---|---|
| UX-1 | Confirm the message wording and placement above. | Product Owner, team | Story 1 build |
| UX-2 | Ask before removing? Proposed: yes, once. Fallback in the story: remove at once. | Product Owner | Move/remove story build |
| UX-3 | Move reuses the day chips with week arrows. Confirm. | Product Owner | Move/remove story build |
| UX-4 | Day first, then recipe (proposed), or recipe first as in the brief's journey? | Team | Story 1 build |
| UX-5 | Add a "couldn't load your plan" state? It has no requirement. | Product Owner | Story 1 build |
| UX-6 | Real brand colours for Xtra, if any. | Facilitator or Xtra | Before demo |
| UX-7 | The answers to UX-1 to UX-3 should be copied into `open-questions-by-role.md` and the epic and story Notes. I did not edit those files because the Product Owner owns them. | Product Owner | Before build |
