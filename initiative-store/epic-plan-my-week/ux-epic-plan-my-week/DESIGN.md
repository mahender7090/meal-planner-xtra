---
name: Xtra Meal Planner
description: Mobile meal planner that follows the look of the Xtra app. Clean white surfaces on a cool grey page, one teal accent, bold dark titles.
status: final
sources:
  - Xtra app screenshot "My Weekly Schedule" (provided by Ranjith Kumar Nyalapally; not stored in this repository)
colors:
  surface-base: '#F0F2F8'
  surface-raised: '#FFFFFF'
  ink-primary: '#1B2530'
  ink-secondary: '#5B6672'
  ink-disabled: '#A9B0BA'
  accent: '#00A99D'
  accent-pressed: '#008C82'
  accent-text: '#00857B'
  accent-tint: '#E3F5F2'
  border-hairline: '#E3E6EC'
  error: '#C62F3E'
  error-tint: '#FDECEE'
  overlay: '#1B253099'
typography:
  title:
    fontFamily: 'Platform sans-serif'
    fontSize: 22px
    fontWeight: 700
  heading:
    fontFamily: 'Platform sans-serif'
    fontSize: 18px
    fontWeight: 700
  body:
    fontFamily: 'Platform sans-serif'
    fontSize: 16px
    fontWeight: 400
  body-strong:
    fontFamily: 'Platform sans-serif'
    fontSize: 16px
    fontWeight: 700
  meta:
    fontFamily: 'Platform sans-serif'
    fontSize: 14px
    fontWeight: 400
rounded:
  sm: 8px
  md: 12px
  lg: 16px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
updated: 2026-12-29
---

## Brand & Style

The planner looks like it belongs inside the Xtra app. The reference screen is calm and direct: white bars, a cool grey page, bold dark titles and one teal accent that marks the main action and the selected item. This epic copies that character and does not add new styles.

Only one screenshot was available. Every value above is read from that screenshot and is an estimate. Replace the values with the official Xtra tokens when the team has them.

## Colors

- **Page grey (`{colors.surface-base}`)** is the page behind everything.
- **White (`{colors.surface-raised}`)** is for the top bar, day cards, lists and sheets.
- **Ink (`{colors.ink-primary}`)** is for titles and body text. `{colors.ink-secondary}` is for dates, categories and helper text.
- **Teal (`{colors.accent}`)** is only for the main button and the selected state. Text links use the darker `{colors.accent-text}` so they stay readable on white.
- **Mint (`{colors.accent-tint}`)** marks today and the selected day chip.
- **Error red (`{colors.error}`)** is only for the save problem and the date or recipe rejection messages, on `{colors.error-tint}`.

Note: white bold text on `{colors.accent}` has a contrast ratio of about 2.9:1. This is how the Xtra app shows its main button today. Use `{colors.accent-pressed}` as the button fill if the team opts in to WCAG contrast.

## Typography

Use the platform font (as the Xtra app does). Screen titles are bold. Day names, recipe names and buttons are bold at body size. Dates and categories use `meta` in `{colors.ink-secondary}`. Recipe content is Dutch and is shown exactly as the catalogue holds it. Screen text is English.

## Layout & Spacing

Spacing scale: 4, 8, 12, 16, 24, 32 px. Screen side margin is 16 px. One column only. Cards are separated by 12 px. The main action button is full width and 52 px high. Tap targets are at least 44 px.

## Elevation & Depth

No shadows on cards. Cards are white on the grey page. The bottom sheet and the dialog sit above a `{colors.overlay}` scrim. The sheet has a small grab bar at the top.

## Shapes

`{rounded.md}` (12 px) for buttons, cards and the selected day tile. `{rounded.sm}` (8 px) for chips. `{rounded.lg}` (16 px) for the top corners of the bottom sheet. Chips are rounded rectangles, not pills.

## Components

- **Top bar** — white, 56 px high, back arrow left, bold `title` text next to it, hairline below. Used on every full screen.
- **Week stepper** — a white bar under the top bar: previous-week arrow, the week label ("4 – 10 Jan 2027") with the ISO week ("Week 1") below it, next-week arrow.
- **Day card** — white card, `{rounded.md}`. Header row: day name in `body-strong` and date in `meta`. Today has a `{colors.accent-tint}` header tile and a teal date. Below the header: meal rows, then the "Add meal" link row.
- **Meal row** — 48 px recipe image at the left (same placeholder rule as the list image), then recipe name (Dutch, `body-strong`, up to two lines), category in `meta` below, a "more" (three dots) button on the right. The whole row opens the recipe.
- **Add meal link** — teal text link with a plus icon, left aligned, at the bottom of a day card. It is the only add control, so the day is always known.
- **Primary button** — full width, `{colors.accent}` fill, white bold text, `{rounded.md}`.
- **Text button** — teal bold text, no fill. Used for Cancel and for secondary actions.
- **Recipe list row** — recipe name (`body-strong`), category and yield in `meta`, and the add button on the right. Divided by hairlines inside one white card.
- **Recipe image** — 64 px square at the left of the recipe list row (48 px on the week view meal rows), `{rounded.sm}` corners, image cropped to fill. When the recipe has no image, or the image cannot load, show the **placeholder**: `{colors.accent-tint}` tile with a thin fork-and-knife icon in `{colors.accent-text}` (the same icon the Xtra Recipes tab uses).
- **Recipe hero image** — full width, 150 px high, at the top of the recipe details screen, image cropped to fill, no corner radius. Same placeholder rule as the list image: `{colors.accent-tint}` fill with a larger (48 px) fork-and-knife icon.
- **Add-to-plan bar** — fixed to the bottom of the recipe details screen (opened from the recipe list or from a planned meal). White, hairline top border, label "Add to day", seven day chips (shown week), then the primary button "Add to plan". The recipe content scrolls behind the bar and ends with bottom padding equal to the bar height.
- **Toast** — `{colors.ink-primary}` fill, white bold text, `{rounded.md}`, 16 px from the bottom and sides. Shows for 2 seconds. Used for "Added to Tuesday 5 Jan".
- **Add button (+)** — 44 px square, `{rounded.sm}`, white fill, 1.5 px `{colors.accent}` border, plus icon in `{colors.accent-text}`. One per recipe row; it adds the recipe in one tap.
- **Category chips** — a row above the recipe list. Selected chip: `{colors.accent-tint}` fill, teal text. Not selected: white with a hairline border.
- **Day chips** — Mo to Su with the date number, in the move sheet and in the add-to-plan bar. A 6 px `{colors.accent}` dot under a chip marks a day that already holds the recipe (add-to-plan bar only). The legend "already planned" sits next to the bar label. Selected chip looks like the Xtra selected day: mint tile, teal bold date.
- **Bottom sheet** — white, `{rounded.lg}` top corners, grab bar, scrim behind.
- **Dialog** — white, `{rounded.md}`, centered, two buttons side by side. Used for the duplicate confirmation and for remove.
- **Message banner** — `{colors.error-tint}` fill, `{colors.error}` text and a small warning icon, `{rounded.sm}`. Sits above the recipe list where the problem happened.

## Do's and Don'ts

| Do | Don't |
|---|---|
| One teal main button per screen | Two filled teal buttons on one screen |
| Take the day from the day card the customer tapped | Ask the customer to pick a day again |
| Use text for errors, with an icon beside it | Show an error by color alone |
| Keep recipe text exactly as the catalogue holds it (Dutch) | Translate or shorten recipe names |
| Show the placeholder whenever an image is missing or fails | Leave an empty gap or a broken-image icon |
| Use plain white cards on the grey page | Add shadows or gradients |
