---
name: Plan my week
description: Warm, calm, text-first weekly planner for Xtra customers. One accent, large touch targets, no images.
colors:
  surface-base: '#FBF8F3'
  surface-raised: '#FFFFFF'
  surface-today: '#EEF5F0'
  ink-primary: '#2B2622'
  ink-secondary: '#645C53'
  border-hairline: '#E6DFD4'
  accent: '#2F6B4F'
  accent-ink: '#FFFFFF'
  accent-disabled: '#B8C9BF'
  danger: '#A3321F'
  danger-surface: '#FBEDEA'
typography:
  title:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 22px
    fontWeight: 650
  heading:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 17px
    fontWeight: 650
  body:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 16px
    lineHeight: 1.45
  meta:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 14px
rounded:
  sm: 8px
  md: 14px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
components:
  day-card:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink-primary}'
    rounded: '{rounded.md}'
    padding: '{spacing.4}'
  day-card-today:
    backgroundColor: '{colors.surface-today}'
  meal-row:
    backgroundColor: '{colors.surface-base}'
    rounded: '{rounded.sm}'
    height: 52px
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.accent-ink}'
    rounded: '{rounded.md}'
    height: 52px
  day-chip:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.md}'
    height: 56px
---

## Brand & Style

A kitchen-table planner: calm, warm and quick to read. The week is the hero; the screen never asks for more than one decision at a time. Text-first because the catalogue has no images. Screen text is English; recipe names and content show exactly as the catalogue has them (Dutch).

## Colors

- **Warm white `{colors.surface-base}`** is the canvas; white cards (`{colors.surface-raised}`) sit on it.
- **Basil `{colors.accent}`** is the only chromatic color: primary action, selected day or recipe, today tag. Never decoration.
- **Soft green `{colors.surface-today}`** marks today's card.
- **Danger `{colors.danger}`** on `{colors.danger-surface}` appears only in the save-failed message.
- Contrast: accent on white and ink on canvas are well above 4.5:1. Formal WCAG compliance is not opted in; the floor below still applies.

## Typography

System font stack, so nothing is installed or downloaded. `title` once per screen, `heading` for week label and sheet titles, `body` for rows, `meta` for dates, yield and hints.

## Layout & Spacing

Single column on phone, one card per day, Monday to Sunday, top to bottom. On wide screens the same column is centered, at most 760px wide. Scale 4/8/12/16/24/32. All touch targets are at least 48px (day chips 56px).

## Elevation & Depth

No shadows on content. Cards separate by a hairline `{colors.border-hairline}` and tone only. Add-meal and recipe detail open as a full-screen sheet over the week.

## Shapes

`{rounded.md}` for cards, chips and buttons; `{rounded.sm}` for meal rows and recipe rows; `{rounded.full}` for the previous/next buttons and the today tag.

## Components

- **Week bar** — previous and next round buttons, centered date range (`heading`) and "Week N, year" (`meta`). A "Back to this week" text button appears only off the current week.
- **Day card** — `{components.day-card}`: day name, date, optional "Today" tag, "+ Add meal" on the right, then meal rows or "No meal yet".
- **Meal row** — `{components.meal-row}`: recipe name, then category and yield in `meta`; chevron right. Whole row is tappable.
- **Day chip** — `{components.day-chip}`: weekday abbreviation and date number; selected chip fills with `{colors.accent}`.
- **Recipe row** — radio-style row: name, then category, yield, optional "already planned this day" in `meta`; selected row gets a 2px accent border and `{colors.surface-today}` fill.
- **Primary button** — `{components.button-primary}`; disabled state `{colors.accent-disabled}`.
- **Toast** — dark bar at the bottom of the screen with a short plain sentence.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Keep today's card visible and tinted | Hide empty days; they are valid and visible |
| Put the day in the button label ("Add to Tuesday 5 Jan") | Say only "Save" |
| Use plain sentences for status | Use icons alone to show saved or failed |
| Show Dutch recipe text as the catalogue has it | Translate or reword recipe content |
