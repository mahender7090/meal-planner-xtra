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

> Scope: Story 1, "Plan a meal and find it again" (REQ-01 to REQ-14), and Story 2, "Change my mind" (REQ-15 to REQ-17). The visual identity is in [DESIGN.md](DESIGN.md). Where this file and a mockup disagree, this file wins.

## Foundation

A mobile-first app built with React Native for iOS and Android. [ASSUMPTION: the desktop and installable-PWA experience comes from the same code through React Native Web. Winston decides the stack; this design stays valid on any stack.] One flow, six surfaces. No login. The app has no parent design system, so [DESIGN.md](DESIGN.md) holds all tokens.

- **Language (INV-5):** screen text is English. Recipe names and recipe content show exactly as in the catalogue (Dutch).
- **Today (INV-4):** "today" comes from the device clock in the Europe/Brussels time zone. A week runs Monday to Sunday.
- **Recipe photos (decision, 2026-12-29):** each recipe shows a photo. The UX team decided to include photos. The catalogue files have no image field today, so the photo files and their link to each recipe come from outside the catalogue and must not change a catalogue file (INV-2). The prototype uses the image Libelle Lekker publishes for each recipe. Still open for Sofia and Winston: where the photo files come from and whether Xtra may use them.
- **Install:** the native apps install from the app stores. The web build can be added to the home screen (phone) or installed (desktop) as a PWA. The app opens full-screen and keeps working without a connection once loaded. [ASSUMPTION: Photos and recipes are cached after first load so the plan stays readable offline. Winston confirms the storage and caching approach.]

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Week | App open; back from any other screen | See the open week, move between weeks, see planned meals per day (day tabs with counts, the selected day in full, and a "This week at a glance" list with every meal name for all seven days) | REQ-01, REQ-02, REQ-07, REQ-08, REQ-12 |
| Add a meal | "Add a meal" button; tap a suggested recipe card | Choose a day and a recipe, then save | REQ-03, REQ-04, REQ-05, REQ-06, REQ-09, REQ-10, REQ-11, REQ-13 |
| Recipe details | Tap a planned meal | Read name, category, yield, ingredients and steps | REQ-14 |
| Move meal | "Move" button on a planned meal | Choose any day, in any week, for one meal | REQ-15, REQ-17 |
| Remove confirmation | "Remove" button on a planned meal | Confirm that one meal leaves the plan | REQ-16 |
| Install prompt (web build only) | Banner on Week | Add the web app to home screen or desktop | — (PWA) |

Navigation: no tab bar. Week is home. Add a meal, Move meal and Recipe details each have a back arrow that returns to Week. On desktop, the Week screen shows a left rail with the week switcher and the seven days, and the day's meals on the right.

→ Composition reference: [mockups/meal-planner-xtra.html](mockups/meal-planner-xtra.html). Use the top bar to switch phone or desktop, planned/empty/can't-save states, and screens.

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
| Today button | Week header, desktop rail | Shown only when the open week is not the week of today. Tap returns to the week that contains today, with today selected. |
| Week at a glance | Week, below the suggestions | One row for each of the seven days: day and date, then the names of the meals planned, or "Nothing planned yet". Tap a row to select that day and scroll to the top. Shows REQ-01 "the meals planned on each day" without opening each day. |
| Day tab | Week | One tab per day, Monday to Sunday. Tap selects the day. The tab shows the meal count when above zero. Today has a dot. Opening the app selects today. |
| Planned meal card | Week | Shows photo, category, name and yield. Tap opens Recipe details (REQ-14). Several cards can show on one day (REQ-08). Under each card are two buttons: **Move** and **Remove** (REQ-15, REQ-16). |
| Move week switcher | Move meal | Same switcher as on Week (previous, range and week id, next). It starts on the week of the meal. The customer can step to any week. Stepping weeks here does not change the open week on the Week screen until the move is done. |
| Move day chip | Move meal | Seven chips, Monday to Sunday of the week shown on the Move screen. The meal's current day is disabled and marked "now". Choosing a chip does not move anything. The "Move to {day}" button does. The button stays disabled until a day is chosen. |
| Remove confirmation | Week (over the plan) | A dialog asks "Remove {recipe}?" and says that the recipe and the other meals stay. Two buttons: **Keep meal** (default, closes the dialog) and **Remove**. Remove deletes only that one meal (REQ-16). Tapping outside the dialog does not remove anything. |
| Undo after remove | Week | After a removal, the success message has an **Undo** button. It stays for 9 seconds. Undo puts the meal back on its day, in its old place in the list. After 9 seconds the message and the button go away, and the removal stays. |
| Suggested recipe card | Week | Up to three recipes not yet planned on the selected day (up to six on desktop). Tap runs the choose animation, then opens Add a meal with this recipe and day already selected. |
| Day chip | Add a meal | Seven chips, one for each day of the open week. The day selected on the Week screen is pre-selected. Only days of the open week are offered. |
| Recipe row | Add a meal | One row for each catalogue recipe, 11 in total, by name only from `recipes/*.recipe.jsonld`. The Christmas buche in `pending/` is never listed (REQ-03). One row is selected at a time. |
| Save button | Add a meal | Disabled with the label "Choose a recipe" until a recipe is chosen. Then the label is "Save to {day}". On the first press, disable it at once and change its label to "Saved ✓" on success (REQ-11). A second press does nothing. |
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
| Undo expired | Week | The Undo button disappears after 9 seconds. The meal stays removed. |
| Invalid move: not a valid date | Move meal | The chips cannot produce this case, because every chip is a real day. If it happens anyway, do not move and show: "Not moved. That day is not valid. Your meal is still on {Day} {date}." (REQ-17). |
| Move or remove fails to save (INV-3) | Move meal, Week | Do not change what the screen shows. Show: "Not changed. Something went wrong on this device. Your plan is as it was. Try again." (REQ-17, INV-3). |
| Meal saved | Add a meal | Success message: "Saved. {Recipe} is on {Day} {date}." Save button shows "Saved ✓" and stays disabled. The customer goes back to see the meal on the Week screen. |
| Duplicate on same day | Add a meal, Week | Error message: "Not saved. {Recipe} is already planned on {Day} {date}. Your plan has not changed." The plan shows one entry (REQ-09). |
| Same recipe, other day | Add a meal | Allowed. Save works and the recipe shows on both days (REQ-10). |
| Date outside the open week | Add a meal | The day chips cannot produce this case. If it happens anyway, do not save and show: "Not saved. {Date} is not in this week ({range}). Choose a day from this week." (REQ-05). |
| Recipe not in catalogue | Add a meal | The list cannot produce this case. If it happens anyway, do not save and show: "Not saved. We can't find that recipe in the catalogue. Choose another recipe." (REQ-06). |
| Storage unavailable | Week, Add a meal | Banner: "This window can't keep your plan. Open Meal planner in a normal browser window to save meals." Saving then shows the failed-save message. Web build: private or incognito windows. Native apps: storage full or blocked, with the same failed-save message and the banner text "This device can't keep your plan. Free up space and try again." |
| Recipe list cannot load | Add a meal | Show "We can't load the recipes right now." with a "Try again" button. Save stays disabled. |
| Save fails (INV-3) | Add a meal | Do not show the meal as saved. Show: "Not saved. Something went wrong on this device. Your earlier meals are still there. Try again." Re-enable Save. Earlier meals stay unchanged (REQ-13). |
| Recipe details cannot load | Recipe details | Show "We can't show this recipe right now. Your plan has not changed." with a "Try again" button and a back arrow. |
| Photo fails to load | Cards, rows, details | Show a `{colors.photo-fallback}` tile with the category tag and the recipe name. Layout does not shift. |
| Offline | Any | The app works with what it has loaded. Saving still works on the device. No banner unless an action cannot finish. |
| Focus | Any | Web build: keep the browser's visible focus ring. Native: the screen reader focus frame shows. Do not remove either. |
| Reduced motion | Any | No animation. State changes happen at once. |

### Keyframes: choose and save a recipe

| Keyframe | What the customer sees |
|---|---|
| K0 Default | Suggested recipe cards on the Week screen. |
| K1 Chosen | The tapped card shrinks, pops, shows a teal ring and a drawn check mark. The photo zooms in. About 0.55 s. |
| K2 Add a meal | The Add a meal screen slides in. The recipe row is selected with a check mark. The day chip matches the day the customer was on. |
| K3 Saving | Save disabled. |
| K4a Success | Success message. Save shows "Saved ✓". |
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
- Hover lifts a card by 2 px on desktop only.
- Save is a single-submit action. After the first press it stays disabled until the save ends.
- Remove always asks first, and then offers Undo for 9 seconds.
- Banned: autoplay, carousels, badge counts other than the meal count, pop-ups that block the plan.

## Accessibility Floor

Behavioral. Formal WCAG compliance is not claimed. [ASSUMPTION: Xtra brand accessibility standards are not yet known. Adopt them when available.]

- Tap targets are at least 44 × 44 px.
- Each interactive element has a label with its role and state. Day tabs read as "Tue 5, 2 meals". Photos have the recipe name as alt text.
- Error and success messages are announced when they appear.
- Selected states do not rely on colour only. The chosen recipe also shows a check mark. The selected day tab also changes to white.
- Keyboard: tab order follows reading order. Enter or Space activates a card, tab or button.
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
| A8 | Back button | The Android back button, the iOS swipe-back gesture and the browser back button go from Recipe details, Add a meal and Move meal back to Week, in the same way as the back arrow. They never leave the app from those screens. A stack navigator gives this on native; the web build needs one history entry for each screen. |
| A9 | One customer, one device | There is no login. The plan lives on this device (and browser, on web) only. It does not sync to another device. Two windows open at once is not designed; the last save wins. |
| A10 | Private windows (web build) | A private or incognito window does not keep the plan. The app shows the "can't keep your plan" banner when it can tell. Not applicable to native apps. |
| A11 | Photos and the network | The product bundles the photos with the app. It never loads photos from another website while the customer uses it, because live recipe services are out of scope and the app must also work offline. The prototype loads Libelle Lekker photos from the internet for preview only. Winston and Sofia: photo files and rights. |
| A12 | Recipe source link | The source link shows as plain text on Recipe details and is never opened by the app (INV-6). |
| A13 | Recipe wording | Category and yield show as in the catalogue, in Dutch (for example "Hoofdgerecht", "4 personen") (INV-5). |
| A14 | Screen orientation | Portrait is the design target on phones. Landscape on a phone uses the wider layout, with the left rail, and has not been reviewed. |
| A15 | Light and dark | Light only. There is no dark mode in this version. |
| A16 | Text size | The layout should hold at larger system text sizes. Not yet reviewed. |
| A17 | Same recipe across weeks | The same recipe can be planned on any number of days in any week (REQ-10). |
| A18 | Removed meals and weeks | Removing the last meal of a day or week leaves it empty and valid (REQ-07). No plan is ever deleted as a whole. |
| A19 | Moving past the same day | Moving a meal to the day it is already on is not possible. That day's chip is disabled. |
| A20 | Scope fence | No shopping list, nutrition, servings change, notes, ratings, sharing, notifications or reminders. None are designed. |

## Device and Browser Support

Design review, 2026-12-29. Widths from 320 px (small phones) to 1440 px (desktop) were checked on all ten screens and states: no sideways scrolling, no clipped text or buttons, every photo fits its frame, and every tap target is at least 44 px. Test engine: Chromium (the engine behind Chrome, Edge and Android browsers).

| Where | Rule |
|---|---|
| Phones, 320 to 767 px | One column. At 360 px and wider all seven day tabs show at once. Below 360 px the day-tab strip scrolls sideways so each tab keeps its 44 px width. |
| Tablets and desktop, 768 px and up | Left rail with the week and the seven days, three recipe columns. |
| Notches and home bars (iPhone, Android gesture bar) | Keep the header and the bottom button clear of the notch and the home bar (safe-area spacing). The page asks to fill the full screen. |
| Double-tap zoom | Off on buttons, so a fast second tap never zooms the page. |
| Photo missing | A grey tile with the recipe name replaces the photo. The layout does not move. |
| Supported (web build) | Current and previous major versions of Chrome, Edge, Firefox and Safari on desktop. Android 10 and later (Chrome). iOS and iPadOS 15 and later (Safari). |
| Supported (native) | The iOS and Android versions that the chosen React Native version supports. [ASSUMPTION: iOS 15 and later, Android 10 and later, to match the web build.] |

### PWA install requirements (web build only)

- App name "Meal planner". Opens full screen with the navy theme colour `#0B3C8C`.
- Icons: 192 px and 512 px, plus a 512 px maskable icon, and an Apple touch icon of 180 px. The logo file in `assets/xtra-logo.webp` is only 256 px, so larger official artwork is needed. [ASSUMPTION: the official Xtra icon set can be supplied.]
- Safari on iPhone has no install button. The "Add to home screen" banner on Week explains the steps there.

### Not yet tested

- Real devices, and the Safari and Firefox engines. Run the same checks on at least one iPhone, one Android phone, Safari on macOS, and Firefox before release.
- Very large text settings and screen readers.
- A poor or no connection (photos from outside the app will not show offline unless cached).

## React Native Implementation Notes

Design review for React Native, 2026-12-29. This is a design-side check only. No React Native build was run, because no code or stack exists yet. [ASSUMPTION: iOS and Android native apps, with desktop and the PWA served by React Native Web.]

### What is safe as designed

Hex colours (also 8-digit with transparency), flex layout, numeric sizes in dp, rounded corners, 2 dp borders, scale and fade and slide animations, vertical and horizontal scrolling, safe-area spacing, a modal dialog, and bundled photos.

### What changed for React Native

| Was in the web prototype | Now in the design |
|---|---|
| CSS units (`px`, `em`, `%`), `calc()`, `env()` | Plain numbers in dp. Letter spacing in dp. Line heights in dp. Safe areas come from the safe-area library. |
| System font stack | Platform default font. |
| Gradient fade above the bottom button | Solid canvas colour with a 1 dp top line. |
| Emoji as icons | One vector icon set. |
| Hover lift, focus ring, scroll-snap, sticky positions | Hover is web only. A pressed state replaces it on touch. The bottom button bar is a fixed footer in the screen layout. The day-tab strip is a plain horizontal list. |
| `object-fit: cover` | `resizeMode="cover"` on the image. |
| WebP logo | PNG logo (WebP is not safe on older iOS). |
| Multi-layer shadow | One shadow token: iOS shadow values, Android elevation. |
| CSS keyframe animation | Animated API or Reanimated. Use the native driver for scale, fade and slide. |
| Browser back button | Stack navigator (back gesture and Android back button). |

### Component mapping

| Design part | React Native building block |
|---|---|
| Screens: Week, Add a meal, Move meal, Recipe details | One screen each in a native stack navigator. Remove confirmation is a modal on top of Week. |
| Week header, week switcher, Today button | A header `View` with pressable buttons. |
| Day tabs, and day chips | A horizontal scroll list of pressables, minimum 44 dp wide. At widths below 360 dp the list scrolls. |
| Recipe card, recipe row | A pressable with a `View`, an `Image` with `resizeMode="cover"` and text. The photo-fallback tile shows when the image reports an error. |
| Check mark that draws itself | A vector path with an animated stroke. |
| Messages (error, success, banner) | A `View` with an icon and text, announced to screen readers when it appears. |
| Confirm dialog | A transparent modal with a dim backdrop and a bottom sheet. Centred on wide screens. |
| Week at a glance | A plain list of pressable rows. |
| Save, Move, Remove, Undo buttons | Pressables. Disabled state uses the disabled flag and the accessibility state, not only colour. |

### Platform behaviour

| Topic | Rule |
|---|---|
| Tap size | 44 dp on iOS. On Android, extend the touch area to 48 dp where space allows. |
| Text size | Respect the device text size, up to 1.3 times for header, tabs and buttons. Recipe text may grow further and scrolls. |
| Screen reader | Every control has a label and role. Selected and disabled states are set as accessibility states. Messages are announced (polite for success, assertive for errors). Day tabs read as "Tue 5, 2 meals". |
| Reduced motion | Read the device setting. When on, skip all animations. |
| Orientation | Portrait on phones (see A14). |
| Notch, home indicator, Android navigation bar | Handled by safe-area spacing at the top and bottom of every screen. |
| Offline | Native apps work offline by default. Photos are bundled, so they always show (A11). |
| Install | App stores for native. PWA install only on the web build. |
| Storage | Local to the device. The library is for Winston to choose. |
| Voice, sharing, notifications | Not part of this version. |

### Check before build

- Run the screens on one small iPhone, one large iPhone, one small Android phone and one large Android phone (Expo Go or a dev build), and on a tablet if the wide layout ships.
- Check Android three-button and gesture navigation, and iOS swipe-back, on every screen.
- Check at the largest system text size, and with TalkBack and VoiceOver.
- Check the web build in Chrome, Safari and Firefox (see Device and Browser Support).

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

Noor closes the browser and opens the app the next day.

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

Recovery: if she tries to move Pompoenrisotto to a day where it is already planned, she sees "Not moved" and the meal stays (REQ-17). If she taps Remove by mistake, she taps **Keep meal**, or taps **Undo** within 9 seconds, and the meal is back.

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
