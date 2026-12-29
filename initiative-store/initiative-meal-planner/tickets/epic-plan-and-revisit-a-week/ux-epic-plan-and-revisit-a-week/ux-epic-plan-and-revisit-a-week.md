---
title: "Xtra Meal Planner — epic UX design (epic 1)"
template: ux-epic
status: final
created: 2026-12-29
updated: 2026-12-29
restyled: Xtra look
sources:
  - ../epic-plan-and-revisit-a-week.md
  - ../tickets/story-customers-plan-meals-in-a-week-and-see-them-after-a-restart.md
  - ../tickets/story-customers-open-a-planned-meal-and-read-its-recipe.md
companions: [EXPERIENCE.md, DESIGN.md]
---

# Plan my week — epic UX design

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

Epic: [Customers plan meals in a week and find them again](../epic-plan-and-revisit-a-week.md). No parent `ux-system` and no architecture document exist, so [DESIGN.md](DESIGN.md) is a full local token set. No `prd-epic`; the epic's requirements are the input. The user asked for the most user-friendly screens and gave no reference app.

## Screens and IA

Three surfaces: My week (home), Add a meal (sheet), Recipe details (sheet). Full table in [EXPERIENCE.md](EXPERIENCE.md#information-architecture). Requirement E01-REQ-13 (nothing copied into the plan) is non-UI and belongs to story 2.

## Flows and journeys

Three named flows for Lotte: first plan, reach the demo week, come back later. See [EXPERIENCE.md](EXPERIENCE.md#key-flows).

## States and edge cases

Cold open, loading, empty week, saved, save failed, invalid choice, reopen after restart and recipe not found are specified in [EXPERIENCE.md](EXPERIENCE.md#state-patterns). Offline and permission denied do not apply.

## Component and visual deltas

Week bar, day card, meal row, add-meal sheet, confirm button, recipe row and recipe details: behavior in [EXPERIENCE.md](EXPERIENCE.md#component-patterns), looks in [DESIGN.md](DESIGN.md#components).

## Microcopy and accessibility

Voice table in [EXPERIENCE.md](EXPERIENCE.md#voice-and-tone); keyboard, screen reader and Reduce Motion floor in [EXPERIENCE.md](EXPERIENCE.md#accessibility-floor). Formal WCAG is not opted in.

## Mockups and visual references

- [mockups/planner.html](mockups/planner.html): interactive prototype of all three surfaces with state and viewport switches. Illustrates [Key Flows](EXPERIENCE.md#key-flows), [State Patterns](EXPERIENCE.md#state-patterns) and [Component Patterns](EXPERIENCE.md#component-patterns). The spine wins where they differ.

## System impact and deferred

None for a parent system. Restyled to the Xtra look after the build (orange brand bar, deep-orange actions); tokens in DESIGN.md. Move and remove controls were designed in epic-change-the-plan's UX run.

## Open questions

- Open question: Is a web page the target (the brief says "page reload or app restart")? The design is mobile-first and works as a web page; a native app may need platform patterns. Decider: architect and team. Needed by: story 1.
- Open question: The confirm button is disabled while saving, so a second press does nothing. What the stored plan holds after a double press is still the open product question in the epic. Decider: analyst and team. Needed by: story 1.
- Open question: Wording for "already planned this day" is an assumption that same-day duplicates are allowed with a hint, not a block (user decision of 2026-12-29). Decider: PO.
