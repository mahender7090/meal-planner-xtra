---
name: Plan my week
description: Light, calm weekly meal planner. Deep teal accent on a pale blue-grey canvas. Rounded, roomy, text-first. Proposed tokens; no parent design system exists.
status: final
updated: "2026-12-29"
colors:
  surface-base: '#F2F4F9'
  surface-raised: '#FFFFFF'
  ink-primary: '#1B2233'
  ink-secondary: '#5A6478'
  border-hairline: '#E3E7F0'
  primary: '#007A6E'
  primary-ink: '#FFFFFF'
  primary-tint: '#E3F5F2'
  warning-surface: '#FFF3DC'
  warning-ink: '#6B4200'
  warning-edge: '#D98A00'
  error-surface: '#FDECEA'
  error-ink: '#8E1C12'
  error-edge: '#C4281B'
  scrim: '#1B2233'
typography:
  title:
    fontFamily: 'System UI (platform native)'
    fontSize: 22px
    fontWeight: 750
    lineHeight: 1.25
  heading:
    fontSize: 19px
    fontWeight: 750
    lineHeight: 1.3
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.45
  meta:
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: 12px
  md: 16px
  lg: 20px
  sheet: 28px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 28px
  tap-min: 48px
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-ink}'
    rounded: '{rounded.md}'
    height: '{spacing.tap-min}'
  button-secondary:
    backgroundColor: '{colors.primary-tint}'
    textColor: '{colors.primary}'
    rounded: '{rounded.md}'
    height: '{spacing.tap-min}'
  button-destructive:
    backgroundColor: '{colors.error-edge}'
    textColor: '{colors.primary-ink}'
    rounded: '{rounded.md}'
  day-tile:
    backgroundColor: 'transparent'
    selectedBackgroundColor: '{colors.primary-tint}'
    selectedTextColor: '{colors.primary}'
    rounded: '{rounded.md}'
  meal-card:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.md}'
    padding: '{spacing.4}'
  message-warning:
    backgroundColor: '{colors.warning-surface}'
    textColor: '{colors.warning-ink}'
    edgeColor: '{colors.warning-edge}'
    rounded: '{rounded.sm}'
  message-error:
    backgroundColor: '{colors.error-surface}'
    textColor: '{colors.error-ink}'
    edgeColor: '{colors.error-edge}'
    rounded: '{rounded.sm}'
  sheet:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.sheet}'
---

## Brand & Style

[ASSUMPTION: no Xtra or Colruyt brand kit was supplied.] A calm, light planner that stays out of the way: a pale canvas, white cards, one teal accent. Roomy headers and generous padding. The look follows the team's UI reference (day strip, teal accent, rounded buttons).

## Colors

- **Canvas** `{colors.surface-base}` behind everything; **cards and sheets** use `{colors.surface-raised}`.
- **Teal** `{colors.primary}` marks the one main action on a screen, the selected day and the "has meals" dot. It is not a decoration colour.
- **Tint** `{colors.primary-tint}` marks the selected day and secondary buttons.
- **Warning** colours show refusals the customer can fix (already planned, outside the week, recipe not found). **Error** colours show a failed save.
- Contrast, measured: white on `{colors.primary}` 5.24:1; `{colors.primary}` on `{colors.primary-tint}` 4.64:1; `{colors.ink-secondary}` on `{colors.surface-base}` 5.41:1; `{colors.error-ink}` on `{colors.error-surface}` 7.9:1; `{colors.warning-ink}` on `{colors.warning-surface}` 7.95:1.

## Typography

Platform system font. Title 22, heading 19, body 16, meta 13. Honour the device's large-text setting at every level; no text is truncated without a full-text route (recipe names wrap to two lines or more).

## Layout & Spacing

Screen edge padding 18. Header bar 28 top, 20 bottom. Cards stack with 10 to 12 between them. Every tappable item is at least `{spacing.tap-min}` tall.

## Elevation & Depth

Cards use a very soft shadow. Sheets sit over a dimmed scrim with a drag handle. Nothing else casts a shadow.

## Shapes

Rounded corners everywhere: `{rounded.md}` for buttons and cards, `{rounded.full}` for chips and the snackbar, `{rounded.sheet}` for the sheet top.

## Components

Visual specs for the components listed in the frontmatter. Behaviour lives in [EXPERIENCE.md](EXPERIENCE.md#component-patterns).

## Do's and Don'ts

- Do keep one primary button per screen or sheet.
- Do show messages inside the sheet where the action happened.
- Don't use red for a refusal the customer can fix; use the warning style.
- Don't show images; the catalogue has none.
- Don't make the recipe source tappable.
