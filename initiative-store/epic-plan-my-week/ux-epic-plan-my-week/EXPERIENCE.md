---
name: Plan my week
status: draft
sources:
  - ../epic-plan-my-week.md
  - ../tickets/story-customer-plans-a-meal-and-finds-it-again.md
  - ../../exercise/05-customer-journey.md
  - DESIGN.md
updated: 2026-12-29
---

# Plan my week — Experience Spine

> Epic-level UX contract for stories S1 to S4. Visual identity is in [`DESIGN.md`](DESIGN.md). Composition reference: [`mockups/plan-my-week-screens.html`](mockups/plan-my-week-screens.html) (12 screens). The spine wins when a mockup and this file disagree.

## Foundation

Single-surface mobile planner that sits inside the Xtra app. It opens as a full screen with a back arrow. The host app's bottom tab bar is outside this epic and is not shown. No login, shopping list or checkout (epic Boundaries). The week is the Monday-to-Sunday ISO week in Europe/Brussels time (INV-2). Screen text is English, recipe content is Dutch exactly as the catalogue holds it (INV-4). Recipe images appear on planned meals, the recipe list and the recipe details, with a placeholder when none exists (the catalogue holds no images today). No source links (INV-5).

## Information Architecture

| Id | Surface | Reached from | Purpose | Covers | Screens |
|---|---|---|---|---|---|
| S-1 | Week view | App entry (cold open) | Show the shown week, each day and its meals | REQ-01, REQ-02, REQ-05, REQ-11, REQ-17, REQ-18 | 1, 2, 3 |
| S-2 | Choose recipe and add | "Add meal" link on a day card | List the 11 catalogue recipes; the + button adds a recipe to that day in one step; tapping the recipe name opens S-4 | REQ-03, REQ-04, REQ-06, REQ-07, REQ-10 | 4, 5, 6 |
| S-3 | Repeat confirmation (dialog) | + on S-2, or "Add to plan" on S-4, when the same recipe is already on the chosen day | Ask "Add again" or "Cancel" | REQ-08, REQ-09 | 7 |
| S-4 | Recipe details | A meal row on S-1, or a recipe name on S-2 | Read the recipe as text with its image; pick a day and add the recipe to it | REQ-12, REQ-04, REQ-06, REQ-10 | 8, 9 |
| S-5 | Meal actions (sheet) | The three-dots button on a meal row | Choose view, move or remove | REQ-14, REQ-15 | 10 |
| S-6 | Move to day (sheet) | "Move to another day" on S-5 | Pick a new day in the shown week | REQ-14 | 11 |
| S-7 | Remove confirmation (dialog) | "Remove from plan" on S-5 | Confirm the removal | REQ-15 | 12 |

There is no separate add sheet: the day is known from the "Add meal" link, so the + button is one step. A customer who wants to read the recipe first opens S-4 from the list and adds from there. Non-UI requirements: REQ-16 (first-use task within three minutes) and REQ-17 (retrieval within 30 seconds) are measured on S-1 and S-2; they are design targets, not separate screens. INV-1 (store only identity, date and recipe `@id`) and INV-3 (saved means saved) are data rules handled by the developer; this spine makes INV-3 visible (see [State Patterns](#state-patterns)).

Navigation: stack. S-1 is the root. S-2 and S-4 push on top of S-1 with a back arrow. S-5 and S-6 are bottom sheets (S-5 closes when S-6 opens). S-3 and S-7 are dialogs.

→ Composition reference: [`mockups/plan-my-week-screens.html`](mockups/plan-my-week-screens.html) (screens 1 to 12; the Screens column above names the screens for each surface).

## Voice and Tone

Plain, short, friendly English. Say what happened and what the customer can do. No blame, no exclamation marks.

| Do | Don't |
|---|---|
| "Problem saving the Meal. Please try again" (fixed text, REQ-10) | "Error 500" or "Something went wrong" |
| "Pompoenrisotto met pecorino is already planned on Tuesday 5 January. Add it again?" | "Duplicate detected" |
| "That day is not in this week. Choose a day from 4 to 10 January." | "Invalid date" |
| "This recipe is not in the catalogue." | "Recipe not found (404)" |
| "Nothing planned" | "No data" |

Recipe names, categories, ingredients and steps are shown in Dutch as stored. Never translate them.

## Component Patterns

Behavioral rules. Visual specs are in [`DESIGN.md`](DESIGN.md) under Components.

| Component | Use | Behavioral rules |
|---|---|---|
| Week stepper | S-1 | Previous and next arrows change the week by 7 days. There is no limit in either direction. The label shows the Monday to Sunday dates and the ISO week. No "Today" jump in this epic. |
| Day card | S-1 | One card per day, Monday first. Today has the mint header tile. Shows every meal on that day in the order they were added. A day with no meals shows "Nothing planned". |
| Meal row | S-1 | Shows the recipe image at the left (48 px; the placeholder when there is none), then name and category. Tap the row to open S-4. Tap the three-dots button to open S-5. Long recipe names wrap to two lines, then end with an ellipsis. |
| Add meal link | Day card | Always last in the card. Opens S-2 with that day as the target. |
| Recipe list row | S-2 | Shows a recipe image at the left, then name, category and yield. Tapping the recipe name or image opens S-4. The + button on the right adds that recipe to the target day in one tap. Lists only the 11 catalogue recipes, never a recipe from `pending/`. |
| Recipe image | S-1, S-2, S-4 | Shows the recipe's image when the catalogue has one. Shows the placeholder when there is no image or it fails to load, so the layout never changes. S-4 shows it as a full-width 150 px image at the top; S-2 shows a 64 px thumbnail; S-1 shows a 48 px thumbnail on each planned meal. Decorative: it has no spoken label when it is the placeholder; a photo is labelled "Photo of [recipe name]". Never links anywhere (INV-5). |
| Add button (+) | S-2 | 44 px outlined button with a plus icon, label "Add [recipe] to [day]". Disabled with a spinner while saving. A second tap during saving does nothing (the repeat dialog covers a double tap). |
| Category chips | S-2 | "All" plus the four catalogue categories (Hapje, Voorgerecht, Hoofdgerecht, Dessert). One selected at a time. Filtering only hides rows; it never changes the plan. |
| Day chips | S-4, S-6 | Seven chips for the shown week only. The meal's current day is dimmed and cannot be chosen. |
| Error banner | S-2, S-4 | Sits above the recipe list (S-2) or under the top bar (S-4). Stays until the customer taps + again, changes the category or leaves the screen. |
| Repeat dialog | S-3 | Appears before saving when the same recipe is already on the chosen day. Buttons: "Add again" and "Cancel". Back and tapping the scrim act as "Cancel". |
| Add-to-plan bar | S-4 | Shown on every S-4, whether opened from S-2 or from a planned meal on S-1. Seven day chips for the shown week. A dot under a chip marks each day that already holds this recipe. Opened from S-2: the target day is preselected. Opened from S-1: the day the planned meal is on is preselected. "Add to plan" is always active. "Add to plan" follows the same rules as + on S-2: success toast, failure banner, repeat dialog. Picking a day that already holds this recipe and selecting "Add to plan" opens the repeat dialog (S-3). The bar stays fixed at the bottom. The recipe (image, name, ingredients, steps) scrolls behind it, and the content has bottom space equal to the bar height so the last step can be read in full. |
| Toast | S-2, S-4 | "Added to [day] [date]" for 2 seconds after a save succeeds. Announced to screen readers. Does not block taps. |
| Meal actions sheet | S-5 | Three rows: "View recipe", "Move to another day", "Remove from plan". |
| Remove dialog | S-7 | Buttons "Remove" and "Cancel". "Remove" deletes only that meal. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Cold load | S-1 | Show the week stepper and seven day cards with grey placeholder rows. Show the real week as soon as saved meals are read. |
| Empty week | S-1 | Each day card shows "Nothing planned" and the "Add meal" link. No error, no banner (REQ-05). |
| Day with several meals | S-1 | Show every meal row in the card. The card grows. No limit and no "show more". |
| Today | S-1 | Mint tile on today's header with teal date. Only when today is in the shown week. |
| Week without today | S-1 | No highlight. The customer reaches the demo week 4–10 Jan 2027 with the arrows. |
| Recipe image missing or failed | S-2 | Show the placeholder tile in the same 64 px slot. No error message, no banner. |
| Recipe cannot be read | S-4 | Show "This recipe could not be loaded." with a "Try again" text button. The day chips and "Add to plan" stay hidden until the recipe loads. |
| Recipe list cannot be read | S-2 | Show "The recipes could not be loaded." with a "Try again" text button. The catalogue is bundled with the app. |
| Saving | S-2 | The tapped + shows a spinner and is disabled. Other rows stay usable. The meal is not shown on S-1 yet (INV-3). |
| Save succeeded | S-2, S-4 | Stay on the screen. A toast "Added to Tuesday 5 Jan" shows for 2 seconds. On S-2 the tapped + turns into a check for the same time, then goes back to +. The check is only feedback: the button stays tappable the whole time and never becomes a permanent "added" state, so the customer can add the same recipe again (the repeat dialog then asks for confirmation). The meal is on the week view (S-1) when the customer goes back. |
| Save failed | S-2, S-4 | Banner above the list (S-2) or under the top bar (S-4): "Problem saving the Meal. Please try again". The customer stays on the screen, the button is active again, S-1 is unchanged and the last saved plan is intact (REQ-10, INV-3). |
| Day outside the shown week | S-2 | Safety net. Do not save. Banner: "That day is not in this week. Choose a day from 4 to 10 January." The target day comes from the day card (S-2) or the selected day chip (S-4), so this message appears only on stale input (REQ-06). |
| Recipe not in the catalogue | S-2 | Safety net. Do not save. Banner: "This recipe is not in the catalogue." (REQ-07). |
| Repeat on one day | S-3 | Dialog before saving, from + on S-2 or "Add to plan" on S-4. "Add again" saves a second meal with its own identity and shows the toast. "Cancel" closes the dialog, stays on the screen and leaves the plan unchanged (REQ-08, REQ-09). A double tap on + shows the dialog once, not twice. |
| Move onto a day with the same recipe | S-6 | Proposal: the same dialog S-3 applies. See [Open questions](ux-epic-plan-my-week.md#open-questions). |
| Move or remove failed | S-5, S-6, S-7 | Banner text: "Problem saving the change. Please try again". The meal stays where it was. |
| Reopen after reload or restart | S-1 | Show the saved meals on their saved dates in the week the customer opens (REQ-11). A private browser window discards stored data; this is not an error state. |
| Focus | All | Native focus ring. Closing a sheet or dialog returns focus to the control that opened it. After an error, focus moves to the banner. |
| Offline | All | The planner works without a network. No offline banner. |
| Permission | All | Not used. There is no login and no permission step. |

### Keyframes — add a meal (S-2)

`K0 Recipe list` (day known, + visible) → `K1 Saving` (tapped + shows a spinner) → `K2a Success` (toast, stays on the screen) **or** `K2b Failure` (banner above the list, + active again) **or** `K2c Repeat` (dialog S-3 before saving).

## Interaction Primitives

- Tap to act. Swipe is not used for any action in this epic.
- Bottom sheets close with the grab bar drag, the scrim tap or Back.
- No drag and drop for moving a meal. Moving uses S-5 and S-6, which work with a keyboard and a mouse and need no hidden gesture.
- Banned: carousels, hero animations, badge counts, confetti.

## Accessibility Floor

The team has not opted in to formal accessibility standards. This is the behavioral floor for the epic.

- Every interactive element has a text label that includes its role and state, for example "Next week, button" and "Tuesday 5 January, today".
- The saved message and the problem banner are announced when they appear.
- Tap targets are at least 44 px high.
- Color is never the only signal: the error banner has an icon and text; the selected chip has a filled tile and bold text.
- Focus order follows reading order: top bar, week stepper, day cards from Monday to Sunday.
- Text uses the platform's dynamic type. Day cards grow in height; no text is cut off except recipe names after two lines, which are fully shown on S-5.

## Inspiration & Anti-patterns

- **Lifted from the Xtra app:** the white top bar with bold title, the mint selected-day tile with teal date, the full-width teal primary button, the teal text link and the plain-text empty message. Source: the "My Weekly Schedule" screen the user provided, used only as a style reference.
- **Not lifted:** the seven-day strip that shows one day at a time. The epic asks for the whole week with every meal (REQ-01), so all seven days show at once.
- **Rejected — calendar grid:** seven narrow columns are unreadable on a phone with Dutch recipe names.
- **Rejected — drag and drop to move meals:** hard to use with the keyboard and hard to test.

## Key Flows

### Flow 1 — First plan (Sofie, Tuesday evening, planning the weekend; covers REQ-01, REQ-03, REQ-04, REQ-16)

1. Sofie opens the planner. S-1 shows 4–10 Jan 2027 after she taps the next-week arrow (the demo week).
2. She sees seven days with "Nothing planned".
3. She taps "Add meal" on Tuesday.
4. S-2 shows "Add to Tuesday 5 Jan" and 11 recipes. She taps + on "Pompoenrisotto met pecorino".
5. **Climax:** a toast says "Added to Tuesday 5 Jan" and the + turns into a check. She goes back and S-1 shows the meal under Tuesday.
6. She repeats from step 3 on two other days. Each add takes two taps (day link, +), so three meals take six taps. This supports the three-minute target (REQ-16).

Failure: the save fails at step 4 → banner "Problem saving the Meal. Please try again" above the recipe list, Sofie stays on S-2, S-1 unchanged.

### Flow 2 — Find it again (Sofie, Thursday, shopping later; covers REQ-11, REQ-17)

1. Sofie fully closes the browser and opens the planner again at the same address.
2. S-1 opens on the current week. She taps the next-week arrow.
3. **Climax:** Tuesday 5 Jan shows "Pompoenrisotto met pecorino" in the card. She names it in seconds.

### Flow 3 — Repeat a recipe (Sofie wants risotto twice; covers REQ-08, REQ-09)

1. Sofie taps "Add meal" on Tuesday and taps + on "Pompoenrisotto met pecorino" again.
2. S-3 asks "Pompoenrisotto met pecorino is already planned on Tuesday 5 January. Add it again?"
3. She taps "Add again". **Climax:** the toast shows, and S-1 shows two risotto rows on Tuesday when she goes back. If she taps "Cancel", she stays on S-2 and the plan is unchanged.

### Flow 4 — Read the recipe, then add it (covers REQ-12, REQ-04, REQ-08)

1. Sofie is on S-2 and taps the recipe name "Pompoenrisotto met pecorino".
2. S-4 shows the image (placeholder today), name, category, yield (as written, for example "4 personen"), ingredients and steps in Dutch. There is no persons dropdown (confirmed with the PO). Tuesday is preselected in the bar at the bottom.
3. She picks Thursday in the bar and taps "Add to plan". **Climax:** the toast says "Added to Thursday 7 Jan". The meal is on Thursday when she goes back to S-1.
4. From S-1 she can also open any planned meal. S-4 shows the same bar with the meal's own day (Tuesday) preselected, "Add to plan" active and a dot under each day that already holds the recipe. If she taps "Add to plan" with Tuesday selected, S-3 asks "Add again" or "Cancel". If she picks Friday first, the recipe is added to Friday and the toast shows.

### Flow 5 — Change plans (covers REQ-14, REQ-15, REQ-18)

1. Sofie taps the three dots on the Tuesday meal. S-5 opens.
2. Move: "Move to another day" opens S-6. She taps Thursday and "Move here". **Climax:** the meal is on Thursday, nothing else changed.
3. Remove: "Remove from plan" opens S-7. She taps "Remove". Only that meal disappears.
4. Next week: she taps the next-week arrow and adds a meal with Flow 1 (REQ-18).

### Rejected date and recipe (covers REQ-06, REQ-07)

The normal flow cannot add to a day outside the shown week or a recipe outside the 11, because S-2 only offers those. The messages exist for stale or tampered input and are shown on S-2 as listed in [State Patterns](#state-patterns). Week edges that must hold: Sun 3 Jan 2027 belongs to week 2026-W53; Mon 4 Jan and Sun 10 Jan 2027 belong to the week of 4 Jan; Mon 11 Jan 2027 does not.
