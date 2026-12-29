---
name: Xtra Meal Planner — change the plan (design delta)
description: Inherits every token from epic 1's DESIGN.md (Xtra look). Adds only the change control, bottom action sheet, destructive button and Undo toast.
inherits: ../../epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md
components:
  change-button:
    backgroundColor: '#FAFAF8'
    textColor: '{colors.ink-primary}'
    rounded: '{rounded.sm}'
    height: 52px
    width: 48px
  button-destructive-ghost:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.danger}'
    rounded: '{rounded.full}'
    height: 52px
  undo-toast:
    backgroundColor: '#2B2622'
    textColor: '#FFFFFF'
    rounded: '{rounded.sm}'
    height: 56px
  action-sheet:
    backgroundColor: '{colors.surface-raised}'
    rounded: '20px 20px 0 0'
---

## Overview

No new colours, fonts or spacing: everything comes from the epic 1 [DESIGN.md](../../epic-plan-and-revisit-a-week/ux-epic-plan-and-revisit-a-week/DESIGN.md) (Xtra look). This file lists only what epic 2 adds.

## Components

- **Change button** — `{components.change-button}`: a "⋯" beside each meal row, 48px wide and as tall as the row. Hairline border, no fill change on press beyond the focus outline. Accessible name "Change <recipe> on <Day D Mon>".
- **Action sheet** — `{components.action-sheet}`: bottom sheet over a 45% dark scrim holding the recipe name, "Planned for <day date>" and two stacked buttons. [ASSUMPTION: recommended over the built full-screen sheet; see EXPERIENCE.md Rulings review.]
- **Destructive ghost button** — `{components.button-destructive-ghost}`: "Remove from plan", `{colors.danger}` text and border on white. Never filled red: removing is undoable, so it should not shout.
- **Move chip state** — the meal's current day carries a small "now" caption under the date number. Selected chip fills with `{colors.accent}`.
- **Undo toast** — `{components.undo-toast}`: message left, "Undo" right (underlined bold, 48px target), a 3px brand-orange line along the bottom edge that drains over 8 seconds and freezes while paused. With Reduce Motion the line stays full and static.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Name the recipe and day in the toast | Say only "Removed" |
| Keep Remove a ghost button | Fill it red or put it first |
| Disable Move until another day is picked | Let the customer "move" to the same day |
