---
title: "Xtra Meal Planner — change the plan: epic UX design (epic 2)"
template: ux-epic
status: final
created: 2026-12-29
updated: 2026-12-29
sources:
  - ../epic-change-the-plan.md
  - ../tickets/story-customers-move-a-planned-meal-to-another-day-of-its-week-result.md
  - ../tickets/story-customers-remove-a-planned-meal-and-undo-it-result.md
companions: [EXPERIENCE.md, DESIGN.md]
---

# Xtra Meal Planner — change the plan: epic UX design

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

Epic: [Customers change the plan](../epic-change-the-plan.md). Built before this UX run: the developer reused epic 1's language and recorded Rulings. This run confirms or corrects them. Inherits [epic 1 DESIGN.md](../../epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md) (Xtra look). Decisions already made: move only within the same week; remove at once with Undo.

## Screens and IA

Change meal, Move meal, Undo toast: see [EXPERIENCE.md](EXPERIENCE.md#information-architecture).

## Flows and journeys

Flow 4 (change of plans) and Flow 5 (remove by mistake): [EXPERIENCE.md](EXPERIENCE.md#key-flows).

## States and edge cases

Move saved, day left empty, failed change, invalid day, meal already gone, undo expired, stale plan: [EXPERIENCE.md](EXPERIENCE.md#state-patterns).

## Component and visual deltas

Change button, action sheet, destructive ghost button, "now" chip marker, Undo toast: [DESIGN.md](DESIGN.md#components).

## Microcopy and accessibility

Messages: "Moved to <day date>.", "Removed <recipe> from <day date>.", "Restored <recipe> to <day date>.", "We couldn't save this change. Your plan has not changed. Try again.", "That meal is no longer in your plan." Floor: [EXPERIENCE.md](EXPERIENCE.md#accessibility-floor).

## Mockups and visual references

- [mockups/change.html](mockups/change.html): interactive scenes for every state above.

## System impact and deferred

Developer follow-ups from this run (none block behavior): (1) optional bottom action sheet for Change meal; (2) a thin draining line on the Undo toast. Both are visual only; tests do not depend on them.

## Open questions

- Open question: bottom action sheet vs the built full-screen Change sheet. Decider: PO with Amelia; low cost either way.
- Open question: whether to show the draining line on Undo. Decider: PO.
- Open question: still open from epic 1, the double-press-on-Save semantics. Decider: analyst.
