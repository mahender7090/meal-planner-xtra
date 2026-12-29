---
name: Xtra Meal Planner
description: Xtra-branded, calm, text-first weekly planner. Orange brand bar, deep-orange actions, white rounded cards, large touch targets, no images.
colors:
  surface-base: '#F4F4F2'
  surface-raised: '#FFFFFF'
  surface-today: '#FFF1E8'
  brand: '#F26B21'
  brand-ink: '#2B1A10'
  ink-primary: '#2B2622'
  ink-secondary: '#645C53'
  border-hairline: '#E6E2DA'
  accent: '#C2410C'
  accent-ink: '#FFFFFF'
  accent-disabled: '#E3C3B2'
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
  md: 16px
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
    rounded: '{rounded.full}'
    height: 52px
  brand-bar:
    backgroundColor: '{colors.brand}'
    textColor: '{colors.brand-ink}'
    height: 56px
  day-chip:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.md}'
    height: 56px
---

## Brand & Style

Xtra look, restyled from the Xtra customer app as remembered by the team; [ASSUMPTION: exact Xtra palette, logo and type are not available, so values are close but not official. Replace the `brand` tokens when brand files arrive.] A sticky orange brand bar with the white "xtra" wordmark and "Meal planner" sits above a light canvas of white rounded cards. The week is the hero; the screen never asks for more than one decision at a time. Text-first because the catalogue has no images. Screen text is English; recipe names and content show exactly as the catalogue has them (Dutch). The installed app is named "Xtra Meal Planner" (home-screen label "Xtra Meals").

## Colors

- **Light canvas `{colors.surface-base}`** with white cards (`{colors.surface-raised}`).
- **Xtra orange `{colors.brand}`** is the brand bar and the "Today" tag only, always with dark ink `{colors.brand-ink}` (white on this orange is about 3:1, so white is used only for the large bold wordmark).
- **Deep orange `{colors.accent}`** is the action colour: primary buttons, links such as "+ Add meal", selected day or recipe, focus outline. White on it is about 5.2:1. It replaces the earlier basil green.
- **Peach `{colors.surface-today}`** marks today's card and the selected recipe row.
- **Danger `{colors.danger}`** on `{colors.danger-surface}` appears only in failure messages and the destructive "Remove from plan" button.
- Formal WCAG compliance is not opted in; the floor in EXPERIENCE.md still applies.

## Typography

System font stack, so nothing is installed or downloaded. `title` once per screen, `heading` for week label and sheet titles, `body` for rows, `meta` for dates, yield and hints.

## Layout & Spacing

Single column on phone, one card per day, Monday to Sunday, top to bottom. On wide screens the same column is centered, at most 760px wide. Scale 4/8/12/16/24/32. All touch targets are at least 48px (day chips 56px).

## Elevation & Depth

Day cards carry a very soft shadow plus a hairline `{colors.border-hairline}`; nothing else floats except the brand bar (sticky) and the toast. Add-meal and recipe detail open as a full-screen sheet over the week.

## Shapes

`{rounded.md}` (16px) for cards and chips; `{rounded.full}` for buttons (pill), the previous/next buttons and the today tag; `{rounded.sm}` for meal rows and recipe rows.

## Components

- **Brand bar** — `{components.brand-bar}`: sticky, full width, wordmark `xtra` (30px, weight 900, white) then "Meal planner" (16px bold, dark ink). Decorative; not announced.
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
