---
title: "Change your mind: Epic UX"
template: ux-epic
status: final
created: "2026-12-29"
updated: "2026-12-29"
companions: [EXPERIENCE.md]
sources:
  - initiative-store/initiative-meal-planner/tickets/epic-change-your-mind/epic-change-your-mind.md
  - initiative-store/initiative-meal-planner/tickets/epic-plan-a-week/ux-epic-plan-a-week/DESIGN.md
---

# Change your mind: Epic UX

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
Epic: [epic-change-your-mind.md](../epic-change-your-mind.md). Inherits [DESIGN.md](../../epic-plan-a-week/ux-epic-plan-a-week/DESIGN.md) read-only; no local DESIGN.md is needed. Reuses screens S1 to S5 from [plan-a-week EXPERIENCE.md](../../epic-plan-a-week/ux-epic-plan-a-week/EXPERIENCE.md). Built only after plan-a-week story 1 is verified.

## Screens and IA
One changed screen (meal details gets Move and Remove) and three new surfaces (move meal, move-repeat sheet, remove sheet). See [EXPERIENCE.md#screens](EXPERIENCE.md#screens).

## Flows and journeys
Move a meal, move onto a repeat date, move onto a full snack day, remove a meal. See [EXPERIENCE.md#key-flows](EXPERIENCE.md#key-flows).

## States and edge cases
Snack limit, repeat on target, failed save, meal already gone. See [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns).

## Component and visual deltas
Move and Remove buttons only; everything else is reused. See [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns).

## Microcopy and accessibility
See [EXPERIENCE.md#microcopy](EXPERIENCE.md#microcopy) and [EXPERIENCE.md#accessibility](EXPERIENCE.md#accessibility).

## Mockups and visual references
| File | Linked from |
| --- | --- |
| [wireframes/change-your-mind-wireframes.html](wireframes/change-your-mind-wireframes.html) (M1 to M6) | EXPERIENCE.md header |

## System impact and deferred
None for design tokens. Deferred: drag and drop between days.

New behaviour beyond the epic's requirements: Undo after move and remove. See [EXPERIENCE.md#undo](EXPERIENCE.md#undo). The PO must add a requirement.

## Open questions
- Undo after move or remove: decided by Vamshi 2026-12-29. Needs a new requirement (suggested E02-REQ-09) and a ruling on Undo of a removal when the snack slot is now full. Owner: PO.
