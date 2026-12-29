---
name: Xtra Meal Planner
description: Mobile-first meal planner in the Xtra look, a native app for iOS and Android built with React Native. Navy header, teal confirmation, orange counts, real recipe photos.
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
    fontFamily: platform-default
    fontSize: 22
    fontWeight: "700"
    lineHeight: 28
  title:
    fontFamily: platform-default
    fontSize: 16
    fontWeight: "700"
    lineHeight: 21
  body:
    fontFamily: platform-default
    fontSize: 15
    fontWeight: "400"
    lineHeight: 22
  meta:
    fontFamily: platform-default
    fontSize: 12
    fontWeight: "400"
    lineHeight: 16
  eyebrow:
    fontFamily: platform-default
    fontSize: 12
    fontWeight: "800"
    lineHeight: 16
    letterSpacing: 1
rounded:
  sm: 10
  md: 14
  lg: 16
  xl: 22
  full: 9999
spacing:
  1: 4
  2: 8
  3: 12
  4: 16
  5: 24
  tap-min: 44
  photo-card: 150
  photo-hero: 230
motion:
  quick: 150
  base: 250
  select: 550
  enter: 320
  undo-window: 5000
shadow:
  raised:
    ios: { shadowColor: "#0B3C8C", shadowOpacity: 0.13, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } }
    android: { elevation: 4 }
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

The Xtra logo is the app icon from the Google Play listing, stored in `assets/xtra-logo.webp`. [ASSUMPTION: Provide the logo as PNG for React Native; the 256 px WebP here is a stand-in.] Show it at 34 dp in the header on a white rounded square. Do not recolour or crop it.

## Colors

- **Navy (`{colors.navy}`)** is the app header, the selected-day text, and every primary button. It means "this is the main action here".
- **Teal (`{colors.teal}`)** means "yours" and "done". Use it on planned meal borders, the chosen-recipe ring, the check mark, and success messages. Do not use it for buttons.
- **Orange (`{colors.orange}`)** is a small accent. Use it only for the meal count on a day tab and the "today" dot. Never use it for text.
- **Canvas (`{colors.canvas}`)** is the page behind cards. **Surface (`{colors.surface}`)** is every card and sheet.
- **Error tint (`{colors.error-tint}`)** with **error ink (`{colors.error-ink}`)** is for "not saved" messages only. Never use red fills elsewhere.

## Typography

The platform default font on every platform (San Francisco on iOS, Roboto on Android, the system font on web), so the app loads fast and feels native. Sizes and line heights are in dp, and letter spacing is in dp, as React Native needs. Let text grow with the device text size, up to 1.3 times for the header, day tabs and buttons. Recipe names use `{typography.title}`. Recipe text from the catalogue uses `{typography.body}`. Day labels and category tags use `{typography.meta}`. Section labels use `{typography.eyebrow}` in capitals with `{colors.teal-deep}`.

Recipe names and recipe text show exactly as in the catalogue (Dutch). All other text is English.

## Layout & Spacing

Mobile first. Design at 390 dp wide, then widen to tablets. All sizes below are dp (density-independent pixels; the same as px on web).

- **Phone (up to 767 dp):** one column. Header and day tabs stay at the top. Recipe cards stack, one per row. The main action button sticks to the bottom of the screen.
- **Tablets (768 dp and up):** a left rail (260 px) holds the logo, week switcher and the seven days. The right side shows the selected day. Recipe cards sit in three columns.
- Spacing scale: `{spacing.1}` 4, `{spacing.2}` 8, `{spacing.3}` 12, `{spacing.4}` 16, `{spacing.5}` 24.
- Every tap target is at least `{spacing.tap-min}` (44 dp) high and wide, the iOS minimum. On Android, extend the touch area to 48 dp with the touch-slop setting where space allows.
- Keep the header clear of the status bar and notch, and the bottom button clear of the home indicator and the Android navigation bar (safe areas).

## Elevation & Depth

Cards use a 2 dp border, not a shadow. The raised shadow (`shadow.raised`: a soft navy shadow on iOS, elevation 4 on Android) appears only on the chosen card. The photo hero on recipe details is overlapped by a rounded white panel (`{rounded.xl}`) to give depth.

## Shapes

Rounded everywhere, in four steps: `{rounded.sm}` photo thumbnails, `{rounded.md}` buttons and messages, `{rounded.lg}` cards, `{rounded.xl}` the recipe details panel. Day chips and count badges are fully round (`{rounded.full}`). Photos follow their container corners.

## Components

- **App header** (`{components.app-header}`): logo, title "Meal planner", week switcher (previous, label, next). The week label shows the date range and the week number. It also shows today's date. Built with `View`, `Image`, `Text` and `Pressable`.
- **Day tab** (`{components.day-tab}`): short day name above the date number. The selected tab turns white (`{components.day-tab-selected}`). A day with meals shows an orange count (`{components.day-count-badge}`). Today shows a small orange dot. Built with `Pressable` in a horizontal `ScrollView`.
- **Recipe card** (`{components.recipe-card}`): photo at `{spacing.photo-card}` high, category tag on the photo, recipe name, and yield. A planned meal has a teal border (`{components.recipe-card-planned}`). A card the customer just chose gets a teal ring, a check mark, and a short pop animation (`{components.recipe-card-chosen}`). Built with `Pressable`, `Animated.View`, `Image` and `Text`.
- **Recipe row** (Add a meal list): 64 dp photo, name, category and yield. The chosen row gets a teal tint and a check mark. Built with `Pressable`, `Image` and `Text`, in a `FlatList`.
- **Planned-meal actions:** two secondary buttons side by side under each planned card, **Move** (navy outline) and **Remove** (dark red outline `{colors.error-ink}`). Each is at least 44 dp high. Built with `Pressable` and `Text`.
- **Undo link:** a bold underlined "Undo" at the right end of the success message. At least 44 dp high. Built with `Pressable` and `Text`.
- **Confirm dialog:** a white sheet (`{rounded.xl}`) over a dark navy scrim (`#0B1A2FA8`). On phone it sits at the bottom. On tablets it is centred. Buttons: **Keep meal** (secondary) and **Remove** (dark red fill). **Keep meal** is the default. Built with `Modal`, `Pressable`, `View` and `Text`.
- **Buttons:** primary (`{components.button-primary}`) and secondary (`{components.button-secondary}`). A disabled primary button uses a lighter navy. Built with `Pressable` and `Text`.
- **Day chip** (`{components.chip-day}`): a day picker on the Add a meal screen. Built with `Pressable` in a horizontal `ScrollView`.
- **Messages:** `{components.message-error}` and `{components.message-success}`, with an icon and a bold first sentence. Built with `View`, a vector icon and `Text`.
- **Icons:** use one vector icon set, not emoji. Needed: back, previous week, next week, warning, success check, info. Emoji look different on each platform and are not allowed as icons.
- **Bottom button bar:** solid `{colors.canvas}` with a 1 dp `{colors.hairline}` top line. No fade or gradient. Built with a `View` placed below the scrolling content.

## Motion

Motion shows cause and effect. It never decorates.

- **Choose a recipe:** the card shrinks slightly (scale 0.95), then pops to 1.04 and settles (`{motion.select}`). The photo zooms in 7 %. A teal check mark scales in and draws itself. After the animation, the Add a meal screen slides in (`{motion.enter}`).
- **Open recipe details:** the photo eases from 125 % to 100 %. The white panel slides up.
- **Move a meal:** after a successful move, the moved card drops in from 24 px above and settles with a small bounce.
- **Confirm dialog:** the scrim fades in and the sheet rises. **Undo:** the restored card drops in like a moved card. No animation when the device asks for reduced motion (on React Native, read the reduce-motion setting and skip animations).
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
