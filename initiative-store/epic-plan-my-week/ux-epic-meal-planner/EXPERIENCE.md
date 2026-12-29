---
name: Xtra Meal Planner
status: final
updated: 2026-12-29
sources:
  - ../epic-plan-my-week.md
  - ../tickets/story-plan-a-meal-and-find-it-again.md
  - ../business-rule-decisions.md
  - ../../exercise/05-customer-journey.md
  - ./DESIGN.md
---

# Xtra Meal Planner — Experience Spine

> Scope: Story 1, "Plan a meal and find it again" (REQ-01 to REQ-14 and REQ-19), and Story 2, "Change my mind" (REQ-15 to REQ-18, REQ-20 and REQ-21). The visual identity is in [DESIGN.md](DESIGN.md). Where this file and a mockup disagree, this file wins.

## Foundation

A native app for iOS and Android, built with React Native. Phones are the main target. Tablets (768 dp wide and up) get a wider layout. There is no web or PWA version in this design. One flow, six surfaces. No login. The app has no parent design system, so [DESIGN.md](DESIGN.md) holds all tokens.

- **Language (INV-5):** screen text is English. Recipe names and recipe content show exactly as in the catalogue (Dutch).
- **Today (INV-4):** "today" comes from the device clock in the Europe/Brussels time zone. A week runs Monday to Sunday.
- **Recipe photos (decision, 2026-12-29):** each recipe shows a photo. The UX team decided to include photos, and Sofia accepted them. The catalogue files have no image field today, so the photo files and their link to each recipe come from outside the catalogue and must not change a catalogue file (INV-2). The prototype uses the image Libelle Lekker publishes for each recipe. Still open for Sofia and Winston: where the photo files come from and whether Xtra may use them.
- **Install and updates:** the app installs from the App Store and Google Play. It works fully offline, because the plan, the recipes and the photos are all on the device. No permissions are asked (no notifications, camera, location or contacts).

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Launch screen | Cold start of the app | Brand moment while the plan loads; no actions | No requirement |
| Week | App open; back from any other screen | See the open week, move between weeks, see planned meals per day (day tabs with counts, the selected day in full, and a "This week at a glance" list with every meal name for all seven days) | REQ-01, REQ-02, REQ-07, REQ-08, REQ-12 |
| Add a meal | "Add a meal" button; tap a suggested recipe card | Choose a day and a recipe, then save | REQ-03, REQ-04, REQ-05, REQ-06, REQ-09, REQ-10, REQ-11, REQ-13 |
| Recipe details | Tap a planned meal | Read name, category, yield, ingredients and steps | REQ-14 |
| Move meal | "Move" button on a planned meal | Choose any day, in any week, for one meal | REQ-15, REQ-17 |
| Remove confirmation | "Remove" button on a planned meal | Confirm that one meal leaves the plan | REQ-16 |

Navigation: no tab bar. Week is home. Add a meal, Move meal and Recipe details each have a back arrow that returns to Week. On tablets, the Week screen shows a left rail with the week switcher and the seven days, and the day's meals on the right.

→ Composition reference: [mockups/meal-planner-xtra.html](mockups/meal-planner-xtra.html). Use the top bar to switch phone or tablet, iOS or Android, the states, and the screens. The prototype is a web preview of the native app.

## Voice and Tone

Short, calm and specific. Name the recipe and the day. Say what happened to the plan.

| Do | Don't |
|---|---|
| "Saved. Pompoenrisotto met pecorino is on Tuesday 5 Jan." | "Success!" |
| "Not saved. Pompoenrisotto met pecorino is already planned on Tue 5 Jan. Your plan has not changed." | "Duplicate entry error" |
| "Nothing planned yet" | "No data" |
| "Pick a recipe below to fill this day." | "Get started by adding items" |

## Component Patterns

Behavioral rules. Visual specs are in [DESIGN.md](DESIGN.md#components).

| Component | Use | Behavioral rules |
|---|---|---|
| Week switcher | Week header | Previous and next each show the adjacent week (REQ-02). Show the date range and week number. Do not hard-code a week. Do not limit how far the customer can step. |
| Today button | Week header, tablet rail | Shown only when the open week is not the week of today. Tap returns to the week that contains today, with today selected. |
| Week at a glance | Week, below the suggestions | One row for each of the seven days: day and date, then the names of the meals planned, or "Nothing planned yet". Tap a row to select that day and scroll to the top. Shows REQ-01 "the meals planned on each day" without opening each day. |
| Day tab | Week | One tab per day, Monday to Sunday. Tap selects the day. The tab shows the meal count when above zero. Today has a dot. Opening the app selects today. |
| Planned meal card | Week | Shows photo, category, name and yield. Tap opens Recipe details (REQ-14). Several cards can show on one day (REQ-08). Under each card are two buttons: **Move** and **Remove** (REQ-15, REQ-16). |
| Move week switcher | Move meal | Same switcher as on Week (previous, range and week id, next). It starts on the week of the meal. The customer can step to any week. Stepping weeks here does not change the open week on the Week screen until the move is done. |
| Move day chip | Move meal | Seven chips, Monday to Sunday of the week shown on the Move screen. The meal's current day is disabled and marked "now". Choosing a chip does not move anything. The "Move to {day}" button does. The button stays disabled until a day is chosen. |
| Remove confirmation | Week (over the plan) | A dialog asks "Remove {recipe}?" and says that the recipe and the other meals stay. Two buttons: **Keep meal** (default, closes the dialog) and **Remove**. Remove deletes only that one meal (REQ-16). Tapping outside the dialog does not remove anything. |
| Undo after remove | Week | After a removal, the success message has an **Undo** button. It stays for 5 seconds (REQ-18). Undo puts the meal back on its day, in its old place in the list. After 5 seconds the message and the button go away, and the removal stays. |
| Suggested recipe card | Week | Up to three recipes not yet planned on the selected day (up to six on tablets). Tap runs the choose animation, then opens Add a meal with this recipe and day already selected. |
| Day chip | Add a meal | Seven chips, one for each day of the open week. The day selected on the Week screen is pre-selected. Only days of the open week are offered. |
| Recipe row | Add a meal | One row for each catalogue recipe, 11 in total, by name only from `recipes/*.recipe.jsonld`. The Christmas buche in `pending/` is never listed (REQ-03). One row is selected at a time. |
| Save button | Add a meal | Disabled with the label "Choose a recipe" until a recipe is chosen. Then the label is "Save to {day}". On the first press, disable it at once (REQ-11); on success the app returns to the Week screen. A second press does nothing. |
| Cancel button | Add a meal | Returns to Week. Saves nothing. |
| Back arrow | Add a meal, Recipe details | Returns to Week with the same day selected. |
| Planned chip | Recipe details | When opened from a planned meal, a chip shows the planned day, for example "Planned Tue 5 Jan". |
| Recipe photo | Cards, rows, details | Fills its frame. If the photo does not load, show the photo-fallback tile (see [State Patterns](#state-patterns)). |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Cold load | Week | Show the header, tabs and three grey card skeletons. Show the plan when it has loaded. Do not show an empty state during loading. |
| Empty day | Week | Dashed box: **Nothing planned yet.** "Pick a recipe below to fill this day." The day is valid (REQ-07). |
| Empty week | Week | Every tab shows no count. The selected day shows the empty-day box. No extra "empty week" banner. |
| Planned week | Week | Tabs show counts. The selected day lists its planned meals with a teal border, then suggested recipes. |
| Meal moved | Week | Success message: "Moved. {Recipe} is now on {Day} {date}. Your other meals have not changed." The Week screen shows the week of the new day and selects that day, also when it is another week. The moved card drops in with a short animation. The old day no longer lists it (REQ-15). |
| Meal removed | Week | Success message with an **Undo** button: "Removed. {Recipe} is no longer planned on {Day} {date}. Your other meals have not changed." The day count goes down by one. If it was the last meal, the day shows the empty state (REQ-16). |
| Invalid move: recipe already on that day | Move meal | Error message: "Not moved. {Recipe} is already planned on {Day} {date}. Your meal is still on {Day} {date}." The meal stays on its saved day (REQ-17, REQ-09). |
| Meal restored (undo) | Week | Success message: "Restored. {Recipe} is back on {Day} {date}." The restored card drops in. No second Undo. |
| Undo expired | Week | The Undo button disappears after 5 seconds. The meal stays removed. |
| Invalid move: not a valid date | Move meal | The chips cannot produce this case, because every chip is a real day. If it happens anyway, do not move and show: "Not moved. That day is not valid. Your meal is still on {Day} {date}." (REQ-17). |
| Move or remove fails to save (INV-3) | Move meal, Week | Do not change what the screen shows. Show the meal as it was before and say why: "Not changed. Something went wrong on this device. Your plan is as it was. Try again." (REQ-21, INV-3). |
| Meal saved | Add a meal | Success message: "Saved. {Recipe} is on {Day} {date}." The app returns to the Week screen on the saved day, scrolls to the new meal card and highlights it. The success message shows there (decision 2026-12-29: the brief's journey ends with "show updated week"). |
| Duplicate on same day | Add a meal, Week | Error message: "Not saved. {Recipe} is already planned on {Day} {date}. Your plan has not changed." The plan shows one entry (REQ-09). |
| Same recipe, other day | Add a meal | Allowed. Save works and the recipe shows on both days (REQ-10). |
| Date outside the open week | Add a meal | The day chips cannot produce this case. If it happens anyway, do not save and show: "Not saved. {Date} is not in this week ({range}). Choose a day from this week." (REQ-05). |
| Recipe not in catalogue | Add a meal | The list cannot produce this case. If it happens anyway, do not save and show: "Not saved. We can't find that recipe in the catalogue. Choose another recipe." (REQ-06). |
| Storage unavailable | Week, Add a meal | Banner: "This device can't keep your plan. Free up space and try again." Saving then shows the failed-save message. Applies when device storage is full or blocked. |
| Recipe list cannot load | Add a meal | Show "We can't load the recipes right now." with a "Try again" button. Save stays disabled. |
| Save fails (INV-3) | Add a meal | Do not show the meal as saved. Show: "Not saved. Something went wrong on this device. Your earlier meals are still there. Try again." Re-enable Save. Earlier meals stay unchanged (REQ-13). |
| Recipe details cannot load | Recipe details | Show "We can't show this recipe right now. Your plan has not changed." with a "Try again" button and a back arrow. |
| No photo, or photo fails to load (REQ-19) | Cards, rows, details | Show a `{colors.photo-fallback}` tile with the category tag and the recipe name. Layout does not shift. Every catalogue recipe has a photo (see `assets/photos/photo-map.json`), so the tile appears only when a photo is missing or fails to load. The "No photos" state in the prototype shows it. |
| Offline | Any | The app works with what it has loaded. Saving still works on the device. No banner unless an action cannot finish. |
| Focus | Any | VoiceOver and TalkBack show their own focus frame. Do not hide it. An external keyboard moves focus in reading order. |
| Permissions | Any | The app asks for none, so there is no permission-denied state. |
| Reduced motion | Any | No animation. State changes happen at once. |

### Keyframes: choose and save a recipe

| Keyframe | What the customer sees |
|---|---|
| K0 Default | Suggested recipe cards on the Week screen. |
| K1 Chosen | The tapped card shrinks, pops, shows a teal ring and a drawn check mark. The photo zooms in. About 0.55 s. |
| K2 Add a meal | The Add a meal screen slides in. The recipe row is selected with a check mark. The day chip matches the day the customer was on. |
| K3 Saving | Save disabled. |
| K4a Success | The app returns to the Week screen. The new meal card is highlighted and the success message shows. |
| K4b Failure | Error message. Save is enabled again. Nothing is saved. |

### Keyframes: move a meal

| Keyframe | What the customer sees |
|---|---|
| K0 Default | A planned meal card with Move and Remove under it. |
| K1 Move meal | The Move meal screen slides in. The current day is disabled. |
| K2 Day chosen | The chosen chip turns navy. The button reads "Move to {day}". |
| K1b Other week | The customer steps the week switcher on the Move screen. The chips change to that week. |
| K3a Success | The Week screen returns on the week and day of the move. A success message shows. The moved card drops in. |
| K3b Invalid | The error message shows. The meal stays where it was. The customer picks another day or cancels. |

## Interaction Primitives

- Tap to act. Day tabs and chips respond on tap, not on swipe.
- A pressed card dims on iOS and ripples on Android. There is no hover.
- Save is a single-submit action. After the first press it stays disabled until the save ends.
- Remove always asks first, and then offers Undo for 5 seconds.
- Banned: autoplay, carousels, badge counts other than the meal count, pop-ups that block the plan.

## Accessibility Floor

Behavioral. Formal WCAG compliance is not claimed. [ASSUMPTION: Xtra brand accessibility standards are not yet known. Adopt them when available.]

- Tap targets are at least 44 × 44 px.
- Each interactive element has a label with its role and state. Day tabs read as "Tue 5, 2 meals". Photos have the recipe name as alt text.
- Error and success messages are announced when they appear.
- Selected states do not rely on colour only. The chosen recipe also shows a check mark. The selected day tab also changes to white.
- External keyboard and switch control: focus follows reading order. Enter or Space activates a card, tab or button.
- Reduced motion: turn all animation off (see [State Patterns](#state-patterns)).

## Design Assumptions for Unlisted Behaviour

The requirements do not say these things, but a customer would expect an answer. Each is a design assumption, to confirm with Sofia. Items marked "Winston" are for architecture.

| # | Topic | Assumption |
|---|---|---|
| A1 | Opening the app | The app always opens on the week that contains today, with today selected (REQ-01). It does not remember the last week viewed. A **Today** button returns there. To see an earlier plan after a restart, the customer steps to that week (REQ-12). |
| A2 | Past days and weeks | Past days can be planned, moved to and removed from, the same as future days. No warning. The customer can step to any week, past or future, without limit. |
| A3 | Midnight and time zone | "Today" is read in Europe/Brussels (INV-4). If the app stays open past midnight, today moves when the customer next returns to the app. |
| A4 | Meals per day | No limit. A day with many meals lists them all, and the screen scrolls. |
| A5 | Finding a recipe | No search or filter. The catalogue has 11 recipes, so one list is enough. Revisit if the catalogue grows. |
| A6 | Nothing chosen yet | Save is not possible until a recipe is chosen. No recipe is pre-selected. |
| A7 | Leaving Add a meal | Cancel, the back arrow, or the device back button discards the choice without a question. Nothing is saved. |
| A8 | Back button | The Android back button and gesture, and the iOS swipe-back gesture, go from Recipe details, Add a meal and Move meal back to Week, in the same way as the back arrow. They never leave the app from those screens. A stack navigator gives this. |
| A9 | One customer, one device | There is no login. The plan lives on this device only. It does not sync to another device, and it is lost if the app is deleted. A new phone starts empty. |
| A10 | App data and reinstall | Deleting the app deletes the plan. The app does not warn about this. Phone backups may restore it; that is up to the device. |
| A11 | Photos | The app bundles the photos inside the app, so they show offline and never load from another website. The prototype uses the Libelle Lekker photos saved in `assets/photos` (11 files, about 0.8 MB in total). The recipe-to-photo mapping is in `assets/photos/photo-map.json`; devs may use it as a reference during the build. Photos make the app bigger by about 0.3 MB each at the prototype size. Sofia decided (2026-12-29) that this applies once the photo files and rights are confirmed; rights are now confirmed. The design shows the real photos for all 11 recipes; the fallback tile (REQ-19) covers a missing or failed photo. Photo rights were confirmed by the user (Sally) on 2026-12-29. |
| A12 | Recipe source link | The source link shows as plain text on Recipe details and is never opened by the app (INV-6). |
| A13 | Recipe wording | Category and yield show as in the catalogue, in Dutch (for example "Hoofdgerecht", "4 personen") (INV-5). |
| A14 | Screen orientation | Portrait is the design target on phones. Landscape on a phone uses the wider layout, with the left rail, and has not been reviewed. Parked by Sofia (2026-12-29): not reviewed. |
| A15 | Light and dark | Light only. There is no dark mode in this version. |
| A16 | Text size | The layout should hold at larger system text sizes. Not yet reviewed. Parked by Sofia (2026-12-29): not reviewed. |
| A17 | Same recipe across weeks | The same recipe can be planned on any number of days in any week (REQ-10). |
| A18 | Removed meals and weeks | Removing the last meal of a day or week leaves it empty and valid (REQ-07). No plan is ever deleted as a whole. |
| A19 | Moving past the same day | Moving a meal to the day it is already on is not possible. That day's chip is disabled. |
| A20 | Scope fence | No shopping list, nutrition, servings change, notes, ratings, sharing, notifications or reminders. None are designed. |

## Device Support

Design review, 2026-12-29. A web preview was used to check widths from 320 dp (small phones) to 1024 dp (tablets) on all ten screens and states, in both the iOS and Android variants: no sideways scrolling, no clipped text or buttons, every photo fits its frame, and every tap target is at least 44 dp. The preview runs in Chromium. It is not a native build.

| Where | Rule |
|---|---|
| Phones, up to 767 dp wide | One column. At 360 dp and wider all seven day tabs show at once. Below 360 dp the day-tab strip scrolls sideways so each tab keeps its 44 dp width. Portrait only (A14). |
| Tablets, 768 dp and wider | Left rail with the week and the seven days, three recipe columns. |
| Notches, home indicator, Android navigation bar | Keep the header and the bottom button clear of them (safe areas). |
| Supported | [ASSUMPTION: iOS 15 and later, and Android 10 and later. Winston confirms against the React Native version.] |
| Not supported in this version | Web browsers, PWA, desktop computers, watches, TVs. |

### Not yet tested

- Real iPhones and Android phones, and tablets.
- The largest system text sizes, TalkBack and VoiceOver.
- Low memory and a full storage.

## iOS and Android

One design, two native apps. Colours, type sizes, spacing, shapes, copy and flows are the same on both. Only the platform habits below differ.

| Topic | iOS | Android |
|---|---|---|
| Back | Chevron at the left of the header. Swipe from the left edge also goes back. | Arrow at the left of the header. The system back button or gesture also goes back. |
| Header title | Centred. | Left-aligned. |
| Press feedback | The pressed item dims. | A ripple on the pressed item. |
| Font | San Francisco (platform default). | Roboto (platform default). |
| Status bar | Light icons on the navy header. | Light icons on the navy header. |
| Confirm dialog | Bottom sheet on phones. | Bottom sheet on phones. |
| Haptics | None in this version. | None in this version. |
| Tap area | 44 dp. | 44 dp visible, extended to 48 dp. |
| Screen reader | VoiceOver. | TalkBack. |
| Dates and week start | English text, week from Monday to Sunday, whatever the phone language or region (INV-4, INV-5). | Same. |

### App icon, launch screen and store

- **App icon:** the Xtra icon. iOS needs a 1024 px square icon without transparency. Android needs an adaptive icon: foreground and background layers, with the logo inside the central safe zone. [ASSUMPTION: official Xtra artwork can be supplied; the 256 px file in `assets/xtra-logo.webp` is a stand-in.]
- **Launch screen (no requirement; added by UX, 2026-12-29):** an inspirational, food-first opening. The background is a soft collage of the recipe photos (all 11, with 4 repeated to fill the screen, in a three-column grid of 150 dp-high tiles, tilted about 8 degrees, at about 70 % strength) under a gradient that runs from navy `{colors.navy}` at the top to deep teal `{colors.teal-deep}` at the bottom, so the photos feel like a warm glow, not a gallery. On top, centred: the Xtra logo in a white rounded tile (112 dp, `{rounded.xl}` corners), the words "Meal planner" in white, the question "What's cooking *this week?*" (the second line in a warm orange-tint accent), and the small line "Pick a meal. Find it again." in light blue. No spinner, no buttons, no progress text.
  - **Native splash first.** The system splash (iOS launch screen, Android splash screen) shows the navy-to-teal gradient and the logo tile, static (no photos, no text), so the handover to the app is invisible. The photo collage, title and lines are drawn by the app once it is running. [ASSUMPTION: Winston picks the splash tooling; Expo's splash screen fits.]
  - **Motion.** The tile scales from 85 % to 100 % and fades in (about 0.6 s), then the title, the question and the small line fade in one after the other. The photo collage drifts upward slowly, about 26 dp over 9 s; with Reduce Motion on it stays still. When the plan has loaded, the screen fades out over 0.3 s and the Week screen shows (cold load skeletons cover any remaining loading, see State Patterns). Do not hold the screen on purpose: on a fast device it can be gone in under a second. In the prototype it shows for about 1.8 s so it can be reviewed.
  - **Behaviour.** It appears on a cold start only, never when the app returns from the background. It is not tappable. The status bar uses light content. Safe areas are respected, but the logo stays centred in the full screen. The bundled photos are the same files as elsewhere in the app (`assets/photos`), so the screen works offline. Tablet and landscape use the same centred layout. Light and dark appearance look the same (A15).
  - **Accessibility.** The screen reads as one image: "Meal planner. What's cooking this week? Opening." The text on the gradient keeps at least 4.5:1 contrast. With Reduce Motion on, skip the scale and fade-in and show the final frame; the fade-out becomes an instant switch.
  - **Failure.** If the plan cannot be read at start, the Week screen shows the storage message from State Patterns. The launch screen never shows an error itself.
- **Name:** "Meal planner". The store listing and screenshots are outside this design.

## React Native Implementation Notes

Design review for React Native, 2026-12-29. This is a design-side check only. No React Native build was run, because no code or stack exists yet.

### What is safe as designed

Hex colours (also 8-digit with transparency), flex layout, numeric sizes in dp, rounded corners, 2 dp borders, scale and fade and slide animations, vertical and horizontal scrolling, safe-area spacing, a modal dialog, and bundled photos.

### Rules the design follows

| Rule | In this design |
|---|---|
| No CSS units, `calc()` or `env()` | Plain numbers in dp. Line heights and letter spacing in dp. Safe areas come from the safe-area library. |
| Platform font | Platform default font. |
| No gradients | The bottom button bar is solid canvas colour with a 1 dp top line. |
| No emoji as icons | One vector icon set. |
| Touch, not hover | A pressed state replaces hover. No sticky positions: the bottom button bar is a fixed footer in the screen layout. The day-tab strip is a plain horizontal list. |
| Image fit | `resizeMode="cover"` on the image. |
| Logo format | PNG, not WebP. |
| Shadows | One shadow token: iOS shadow values, Android elevation. |
| Animation | Animated API or Reanimated. Use the native driver for scale, fade and slide. |
| Back | Stack navigator, which gives the iOS swipe-back and the Android back button. |

### Screens and navigation

Use a native stack navigator (React Navigation native stack). Its native header gives the iOS and Android back arrow and title position for free, so the iOS and Android table above comes without extra code.

| Screen | Header | Content container |
|---|---|---|
| Week | Custom header `View` (logo, title, week switcher, Today). Native header off. | `ScrollView`, with the bottom button bar as a fixed `View` below it. |
| Add a meal | Native header, title "Add a meal", navy background, white tint. | `ScrollView` with the day chips and a `FlatList` of recipe rows (disable the list's own scrolling inside the `ScrollView`, or make the list the screen scroller). Fixed button bar below. |
| Move meal | Native header, title "Move meal", same style. | `ScrollView`, fixed button bar below. |
| Recipe details | Native header, transparent over the photo, white back arrow. | `ScrollView` with the photo `Image` first and a rounded white `View` over it. |
| Remove confirmation | None. | `Modal` on top of Week. |

Wrap the app in the safe-area provider. The Android back button must close the Remove `Modal` the same as pressing **Keep meal**.

### Component mapping

| Design part | React Native building block |
|---|---|
| App shell | `SafeAreaProvider`, `NavigationContainer`, native stack, `StatusBar` with light content on navy. |
| Layout, cards, bars, rows | `View` with flex styles. |
| All text | `Text`. Recipe names wrap fully (no line limit). Header, tabs and buttons set a maximum text scale of 1.3. |
| Week switcher, Today button, Save, Move, Remove, Undo, Keep meal | `Pressable` with `Text`. Android ripple on. `hitSlop` to reach 48 dp on Android. Pressed style dims on iOS. |
| Day tabs, day chips | `Pressable` items in a horizontal `ScrollView` (scroll bar hidden). 44 dp minimum width. |
| Recipe card, recipe row, planned meal card | `Pressable` containing a `View`, an `Image` and `Text`. Photo: `Image` with `resizeMode="cover"` and a local bundled source. The photo-fallback tile is a `View` shown when the `Image` reports an error. |
| Recipe list (11 rows) | `FlatList`, key = recipe `@id`. |
| Suggested cards | `View` in a column on phones, a three-column wrap on tablets. |
| Week at a glance | `View` of `Pressable` rows. |
| Choose-a-recipe pop, photo zoom, drop-in, sheet rise, fade | `Animated.View` and `Animated.timing` or `Animated.spring`, with the native driver for scale, opacity and translate. |
| Check mark that draws itself | `react-native-svg` `Path` with an animated stroke offset (this one cannot use the native driver). Reanimated is an alternative. |
| Icons | One vector icon set (for example the Expo or React Native Vector Icons set): chevron or arrow back, chevron left, chevron right, warning, check-circle, info. |
| Messages and banners | `View` with icon and `Text`. Errors use the alert role. Success uses a polite live region, and is also announced to VoiceOver with `AccessibilityInfo.announceForAccessibility`. |
| Confirm dialog | `Modal` with `transparent`, a fade animation, and a close handler for the Android back button. A dim `Pressable` backdrop that does nothing when tapped (outside tap never removes). |
| Loading skeleton | Grey `View` blocks with a slow opacity pulse. `ActivityIndicator` only if a skeleton is not possible. |
| Wide layout switch | `useWindowDimensions`: width 768 dp or more uses the tablet layout. |
| Reduced motion | `AccessibilityInfo.isReduceMotionEnabled` and its change event. |
| Platform differences | `Platform.select` for shadow vs elevation and for ripple vs dim. |
| Undo window | A 5-second timer. Clear it when the screen closes or another message shows. |

Libraries beyond React Native itself: a navigation library, a safe-area library, an SVG library, a vector icon set, and a local storage library. Winston chooses the exact packages.

### Theme (illustrative, not tested)

Keep every design token in one theme file, and use only the theme in styles.

```ts
// theme.ts: values from DESIGN.md. Sizes are dp.
export const colors = {
  navy: "#0B3C8C", teal: "#17A596", tealDeep: "#0E7F73", tealTint: "#E2F5F2",
  orange: "#F28A1B", orangeTint: "#FEEFD9", canvas: "#F2F6F7", surface: "#FFFFFF",
  ink: "#16222E", inkMuted: "#5E6B78", hairline: "#DCE5E8", onNavyMuted: "#BCD0F0",
  errorTint: "#FCE9E7", errorInk: "#6F120C", photoFallback: "#D9E3E6",
};
export const rounded = { sm: 10, md: 14, lg: 16, xl: 22, full: 9999 };
export const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, tapMin: 44, photoCard: 150, photoHero: 230 };
export const type = {
  title: { fontSize: 16, lineHeight: 21, fontWeight: "700" as const },
  body: { fontSize: 15, lineHeight: 22 },
  meta: { fontSize: 12, lineHeight: 16 },
};
export const motion = { select: 550, enter: 320, undoWindow: 5000 };
```

```tsx
// RecipeCard sketch: a Pressable, an Image and Text. Not a finished component.
<Pressable onPress={onPress} accessibilityRole="button"
  accessibilityLabel={`${name}, ${yieldText}`} android_ripple={{ color: "#0B3C8C1F" }}
  style={({ pressed }) => [styles.card, planned && styles.planned, pressed && { opacity: 0.85 }]}>
  <Image source={photo} resizeMode="cover" style={styles.photo} onError={() => setFailed(true)} />
  <Text style={styles.name} maxFontSizeMultiplier={1.3}>{name}</Text>
  <Text style={styles.meta}>{yieldText}</Text>
</Pressable>
```

### Platform behaviour

| Topic | Rule |
|---|---|
| Text size | Respect the device text size, up to 1.3 times for header, tabs and buttons. Recipe text may grow further and scrolls. |
| Screen reader | Every control has a label and role. Selected and disabled states are set as accessibility states. Messages are announced (polite for success, assertive for errors). Day tabs read as "Tue 5, 2 meals". |
| Reduced motion | Read the device setting. When on, skip all animations. |
| Offline | The app works offline. Photos are bundled (A11). |
| Storage | Local to the device. Winston chooses the library. |
| Voice, sharing, notifications | Not part of this version. |

### Check before build

- Run the screens on one small iPhone, one large iPhone, one small Android phone and one large Android phone (Expo Go or a development build), and on a tablet.
- Check Android three-button and gesture navigation, and iOS swipe-back, on every screen.
- Check at the largest system text size, and with TalkBack and VoiceOver.

## Inspiration & Anti-patterns

- **Lifted from Mealime and Yummly:** recipe-first cards with large photos. Choosing food is the main moment.
- **Lifted from Plan to Eat and Google Calendar:** a clear day-by-day view so "what is on Tuesday?" is answered in one glance (OKR-2).
- **Lifted from the Xtra app:** navy header, rounded cards, and a friendly tone.
- **Rejected — full calendar grid on phone:** seven columns do not fit. A day-tab strip with one day at a time does.
- **Rejected — drag and drop to move a meal:** it is hard on a phone and hard to do with a keyboard. A day picker works everywhere.
- **Rejected — remove with no confirmation:** an accidental tap would lose a meal.
- **Rejected — undo instead of confirmation:** the customer needs both. The question stops most mistakes, and Undo covers the rest.

## Key Flows

### Flow 1 — Plan three meals (OKR-1)

Noor opens the planner on Sunday evening. She wants to plan the week.

1. The Week screen shows the current week with today's tab selected (REQ-01). Empty days show "Nothing planned yet" (REQ-07).
2. She taps Monday. She taps a suggested recipe card. The card pops, and the Add a meal screen opens with Monday and that recipe selected (REQ-03).
3. She taps "Save to Monday". The button disables and the success message shows (REQ-04, REQ-11).
4. She taps the back arrow. Monday now shows the meal and a count of 1 on the tab (REQ-01).
5. She repeats for Wednesday and Friday. Climax: all three days show an orange count.

Recovery: if she picks a recipe already planned that day, she sees the duplicate message and her plan is unchanged (REQ-09). If the save fails, she sees the failure message and can press Save again (REQ-13).

Target: three meals on different days in under three minutes without help.

### Flow 2 — Find it again (OKR-2)

Noor closes the app completely and opens it the next day.

1. The Week screen opens on the current week (REQ-12). The tabs show counts.
2. She taps Wednesday. The planned meal shows with its photo and name.
3. She taps the meal. Recipe details open with the photo, category, yield, ingredients and steps (REQ-14).
4. She taps the back arrow and returns to Wednesday.

Target: name the meal for a given day in under 30 seconds.

### Flow 3 — Look at another week

1. Noor taps next week (›). The planner shows the following week, with its own days and meals (REQ-02).
2. Week 2027-W01 spans Mon 4 to Sun 10 Jan. The week that contains Sun 3 Jan 2027 is 2026-W53.

### Flow 4 — Change my mind (Story 2)

Noor planned Pompoenrisotto on Tuesday. Then her plans change.

1. On Tuesday she taps **Move** under Pompoenrisotto (REQ-15).
2. The Move meal screen shows the meal and seven day chips. Tuesday is disabled. She steps to next week with the week switcher, taps Monday 11 Jan, and taps "Move to Monday 11 Jan".
3. The Week screen opens on next week, on Monday, with a success message. The meal drops in. Tuesday no longer lists it. Rudolfjes on Tuesday is unchanged.
4. Later she taps **Remove** under Lamsschenkel on Sunday (REQ-16). A dialog asks to confirm. She taps **Remove**. Sunday shows "Nothing planned yet" and the message offers **Undo**.

Recovery: if she tries to move Pompoenrisotto to a day where it is already planned, she sees "Not moved" and the meal stays (REQ-17). If she taps Remove by mistake, she taps **Keep meal**, or taps **Undo** within 5 seconds, and the meal is back.

Decision (2026-12-29): a meal can move to a different week, and Remove needs both a confirmation and Undo.

## Requirement Coverage

| Requirement | Handle | Where |
|---|---|---|
| REQ-01 | See the week | Week (day tabs, selected day, "This week at a glance"); [Flow 1](#flow-1--plan-three-meals-okr-1) |
| REQ-02 | Step between weeks | Week switcher; [Flow 3](#flow-3--look-at-another-week) |
| REQ-03 | Browse recipes | Add a meal, recipe rows |
| REQ-04 | Schedule a meal | Add a meal, Save |
| REQ-05 | Date outside the week | State pattern; day chips prevent it |
| REQ-06 | Recipe not in catalogue | State pattern; list prevents it |
| REQ-07 | Empty days | State pattern "Empty day" |
| REQ-08 | Several meals a day | Planned meal card |
| REQ-09 | No same recipe twice a day | State pattern "Duplicate" |
| REQ-10 | Same recipe on other days | State pattern |
| REQ-11 | Save once | Save button |
| REQ-12 | Return later | Cold load; storage is a non-UI concern for Winston and the builder |
| REQ-13 | Failed save | State patterns "Save fails" and "Storage unavailable" |
| REQ-14 | Recipe details | Recipe details screen |
| REQ-15 | Move a meal (any day, any week) | Planned meal card, Move meal; [Flow 4](#flow-4--change-my-mind-story-2) |
| REQ-16 | Remove a meal (confirm, then undo) | Planned meal card, Remove confirmation, Undo; [Flow 4](#flow-4--change-my-mind-story-2) |
| REQ-17 | Invalid move | State patterns "Invalid move" |
| REQ-18 | Confirm removal, then undo (5 seconds) | Remove confirmation, Undo |
| REQ-20 | Undo restores the meal on its previous date | Undo button, state pattern "Meal restored (undo)" |
| REQ-21 | Failed move or remove | State pattern "Move or remove fails to save" |
| REQ-19 | Recipe photos, with fallback tile | Recipe card, recipe row, Recipe details; state pattern "No photo, or photo fails to load" |
