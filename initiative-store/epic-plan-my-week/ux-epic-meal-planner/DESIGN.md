---
name: Xtra Meal Planner
description: Mobile-first, installable meal planner in the Xtra look. Navy header, teal confirmation, orange counts, real recipe photos.
status: final
updated: 2026-12-29
colors:
  navy: '#0B3C8C'
  teal: '#17A596'
  teal-deep: '#0E7F73'
  teal-tint: '#E2F5F2'
  orange: '#F28A1B'
  orange-tint: '#FEEFD9'
  canvas: '#F2F6F7'
  surface: '#FFFFFF'
  ink: '#16222E'
  ink-muted: '#5E6B78'
  hairline: '#DCE5E8'
  on-navy-muted: '#BCD0F0'
  error-tint: '#FCE9E7'
  error-ink: '#6F120C'
  photo-fallback: '#D9E3E6'
typography:
  display:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
  eyebrow:
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    fontSize: 12px
    fontWeight: 800
    letterSpacing: 0.08em
rounded:
  sm: 10px
  md: 14px
  lg: 16px
  xl: 22px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  tap-min: 44px
  photo-card: 150px
  photo-hero: 230px
motion:
  quick: 150ms
  base: 250ms
  select: 550ms
  enter: 320ms
components:
  app-header:
    backgroundColor: '{colors.navy}'
    textColor: '{colors.surface}'
  day-tab:
    backgroundColor: '{colors.on-navy-muted}'
    textColor: '{colors.surface}'
    rounded: '{rounded.md}'
    height: '{spacing.tap-min}'
  day-tab-selected:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.navy}'
  day-count-badge:
    backgroundColor: '{colors.orange}'
    textColor: '{colors.surface}'
    rounded: '{rounded.full}'
  recipe-card:
    backgroundColor: '{colors.surface}'
    borderColor: '{colors.hairline}'
    rounded: '{rounded.lg}'
  recipe-card-planned:
    borderColor: '{colors.teal}'
  recipe-card-chosen:
    borderColor: '{colors.teal}'
  button-primary:
    backgroundColor: '{colors.navy}'
    textColor: '{colors.surface}'
    rounded: '{rounded.md}'
    height: '{spacing.tap-min}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.navy}'
    borderColor: '{colors.navy}'
    rounded: '{rounded.md}'
  chip-day:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    borderColor: '{colors.hairline}'
    rounded: '{rounded.full}'
  chip-day-selected:
    backgroundColor: '{colors.navy}'
    textColor: '{colors.surface}'
  message-error:
    backgroundColor: '{colors.error-tint}'
    textColor: '{colors.error-ink}'
    rounded: '{rounded.md}'
  message-success:
    backgroundColor: '{colors.teal-tint}'
    textColor: '{colors.teal-deep}'
    rounded: '{rounded.md}'
---

## Brand & Style

The planner looks like it belongs in the Xtra app. A strong navy header and rounded white cards sit on a pale grey-green canvas. Real food photos carry the personality, so the chrome stays quiet. The mood is warm and helpful, like a kitchen note on the fridge, not a spreadsheet.

[ASSUMPTION: Colour values are eyeballed from the Xtra listing on Google Play, not taken from an official brand kit. Replace them with the official Xtra tokens when available. The token names stay the same.]

The Xtra logo is the app icon from the Google Play listing, stored in `assets/xtra-logo.webp`. Show it at 34 px in the header on a white rounded square. Do not recolour or crop it.

## Colors

- **Navy (`{colors.navy}`)** is the app header, the selected-day text, and every primary button. It means "this is the main action here".
- **Teal (`{colors.teal}`)** means "yours" and "done". Use it on planned meal borders, the chosen-recipe ring, the check mark, and success messages. Do not use it for buttons.
- **Orange (`{colors.orange}`)** is a small accent. Use it only for the meal count on a day tab and the "today" dot. Never use it for text.
- **Canvas (`{colors.canvas}`)** is the page behind cards. **Surface (`{colors.surface}`)** is every card and sheet.
- **Error tint (`{colors.error-tint}`)** with **error ink (`{colors.error-ink}`)** is for "not saved" messages only. Never use red fills elsewhere.

## Typography

One system font stack on every platform, so the app loads fast and feels native. Recipe names use `{typography.title}`. Recipe text from the catalogue uses `{typography.body}`. Day labels and category tags use `{typography.meta}`. Section labels use `{typography.eyebrow}` in capitals with `{colors.teal-deep}`.

Recipe names and recipe text show exactly as in the catalogue (Dutch). All other text is English.

## Layout & Spacing

Mobile first. Design at 390 px wide, then widen.

- **Phone (up to 767 px):** one column. Header and day tabs stay at the top. Recipe cards stack, one per row. The main action button sticks to the bottom of the screen.
- **Desktop (768 px and up):** a left rail (260 px) holds the logo, week switcher and the seven days. The right side shows the selected day. Recipe cards sit in three columns.
- Spacing scale: `{spacing.1}` 4 px, `{spacing.2}` 8, `{spacing.3}` 12, `{spacing.4}` 16, `{spacing.5}` 24.
- Every tap target is at least `{spacing.tap-min}` (44 px) high and wide.

## Elevation & Depth

Cards use a 2 px border, not a shadow. A raised shadow appears only on hover (desktop) and on the chosen card. The photo hero on recipe details is overlapped by a rounded white panel (`{rounded.xl}`) to give depth.

## Shapes

Rounded everywhere, in four steps: `{rounded.sm}` photo thumbnails, `{rounded.md}` buttons and messages, `{rounded.lg}` cards, `{rounded.xl}` the recipe details panel. Day chips and count badges are fully round (`{rounded.full}`). Photos follow their container corners.

## Components

- **App header** (`{components.app-header}`): logo, title "Meal planner", week switcher (previous, label, next). The week label shows the date range and the week number. It also shows today's date.
- **Day tab** (`{components.day-tab}`): short day name above the date number. The selected tab turns white (`{components.day-tab-selected}`). A day with meals shows an orange count (`{components.day-count-badge}`). Today shows a small orange dot.
- **Recipe card** (`{components.recipe-card}`): photo at `{spacing.photo-card}` high, category tag on the photo, recipe name, and yield. A planned meal has a teal border (`{components.recipe-card-planned}`). A card the customer just chose gets a teal ring, a check mark, and a short pop animation (`{components.recipe-card-chosen}`).
- **Recipe row** (Add a meal list): 64 px photo, name, category and yield. The chosen row gets a teal tint and a check mark.
- **Planned-meal actions:** two secondary buttons side by side under each planned card, **Move** (navy outline) and **Remove** (dark red outline `{colors.error-ink}`). Each is at least 44 px high.
- **Undo link:** a bold underlined "Undo" at the right end of the success message. At least 44 px high.
- **Confirm dialog:** a white sheet (`{rounded.xl}`) over a dark navy scrim (65 % opacity). On phone it sits at the bottom. On desktop it is centred. Buttons: **Keep meal** (secondary) and **Remove** (dark red fill). **Keep meal** is the default.
- **Buttons:** primary (`{components.button-primary}`) and secondary (`{components.button-secondary}`). A disabled primary button uses a lighter navy.
- **Day chip** (`{components.chip-day}`): a day picker on the Add a meal screen.
- **Messages:** `{components.message-error}` and `{components.message-success}`, with an icon and a bold first sentence.
- **Install banner:** orange-tint strip with the text "Add to home screen" on phone. On desktop it reads "Install Meal planner on this computer".

## Motion

Motion shows cause and effect. It never decorates.

- **Choose a recipe:** the card shrinks slightly, then pops to 104 % and settles (`{motion.select}`). The photo zooms in 7 %. A teal check mark scales in and draws itself. After the animation, the Add a meal screen slides in (`{motion.enter}`).
- **Open recipe details:** the photo eases from 125 % to 100 %. The white panel slides up.
- **Move a meal:** after a successful move, the moved card drops in from 24 px above and settles with a small bounce.
- **Confirm dialog:** the scrim fades in and the sheet rises. **Undo:** the restored card drops in like a moved card. No animation when the device asks for reduced motion.
- **Screen change:** the new screen slides in 28 px from the right while it fades in.
- **Reduced motion:** when the device asks for reduced motion, turn all animation off. The state change still happens at once.

## Do's and Don'ts

- Do show real recipe photos at full card width. Do crop them to fill, never stretch.
- Do keep one primary (navy) button per screen.
- Do show the day and date in every message that mentions a day, for example "Tue 5 Jan".
- Don't use orange or teal for buttons.
- Use dark red only for Remove. Never use it for anything else.
- Don't copy recipe text into the plan. Always show it from the catalogue.
- Don't show a meal as saved until the save succeeds.
- Don't use emoji or stock art in place of a photo. Use the photo-fallback tile (see `EXPERIENCE.md#state-patterns`).
