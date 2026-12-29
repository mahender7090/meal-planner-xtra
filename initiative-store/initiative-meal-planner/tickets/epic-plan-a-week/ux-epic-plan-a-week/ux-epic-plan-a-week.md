---
title: "Plan a week and find it again: Epic UX"
template: ux-epic
status: final
created: "2026-12-29"
updated: "2026-12-29"
companions: [EXPERIENCE.md, DESIGN.md]
sources:
  - initiative-store/initiative-meal-planner/initiative-meal-planner.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-a-week/epic-plan-a-week.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-a-week/tickets/story-customer-plans-a-recipe-on-a-day-and-finds-it-again.md
---

# Plan a week and find it again: Epic UX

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
Epic: [epic-plan-a-week.md](../epic-plan-a-week.md). Story 1: [story file](../tickets/story-customer-plans-a-recipe-on-a-day-and-finds-it-again.md). No parent design system or architecture note exists. This run includes a standalone [DESIGN.md](DESIGN.md) (mood "Fresh market", chosen by Vamshi on 2026-12-29 after reviewing three moods and recommended by Sally). Platform: mobile first, responsive. Screen text is English; recipe content stays Dutch (INV-8).

## Screens and IA
Five surfaces: week view, recipe list, plan this meal, repeat-confirm sheet, meal details. Full table with covered requirements in [EXPERIENCE.md#screens](EXPERIENCE.md#screens). Entry route: app opens on the week view; "Add a meal" leads to the recipe list, then to plan this meal.

## Flows and journeys
Plan a dinner (OKR-1), find it again (OKR-2), repeat on one day, step between weeks. See [EXPERIENCE.md#key-flows](EXPERIENCE.md#key-flows).

## States and edge cases
Slot missing, save fails, snack limit, outside-week date, unreadable plan or catalogue, unknown recipe. See [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns).

## Component and visual deltas
Day chip, slot button, meal card, bottom sheet. See [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns). Tokens are in [DESIGN.md](DESIGN.md).

## Microcopy and accessibility
Copy table in [EXPERIENCE.md#microcopy](EXPERIENCE.md#microcopy). No formal accessibility standard is required; sensible defaults are listed in [EXPERIENCE.md#accessibility](EXPERIENCE.md#accessibility).

## Mockups and visual references
| File | Linked from |
| --- | --- |
| [wireframes/plan-a-week-wireframes.html](wireframes/plan-a-week-wireframes.html) (W1 to W8) | EXPERIENCE.md header, screens |
| [mockups/mood-options.html](mockups/mood-options.html) | DESIGN.md overview |

If a wireframe and EXPERIENCE.md disagree, EXPERIENCE.md wins.

## System impact and deferred
- DESIGN.md here is the first token set. When an initiative-level `ux-system` is written, fold it in there (shared with epic-change-your-mind).
- Deferred: dark mode, a full seven-day grid for tablets and desktop, formal accessibility audit.

## Open questions
- [ASSUMPTION: the "Fresh market" mood and day-strip layout were approved by "these look good" without an explicit pick.] Owner: Vamshi.
- Xtra has an official brand (confirmed by Vamshi 2026-12-29). Colours and fonts are not yet supplied; the current tokens are placeholders. Owner: Vamshi or PO. Needed before visual polish, not before story 1.

Decided 2026-12-29 (Vamshi): the week always opens with Monday selected.
