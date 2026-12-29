---
name: Xtra Meal Planner — Experience Spine
status: final
sources:
  - ../epic-plan-and-revisit-a-week.md
  - ./DESIGN.md
updated: 2026-12-29
restyled: Xtra look (DESIGN.md) applied after the app build; behavior unchanged
---

# Xtra Meal Planner — Experience Spine

Mobile-first web planner, installable as an app (PWA) and usable on a wide screen. One simulated customer, no login. Visual identity is in [DESIGN.md](DESIGN.md). Where this spine and the mockup differ, this spine wins.

## Foundation

No parent `ux-system` exists, so [DESIGN.md](DESIGN.md) is local to this epic. The stack is not decided; nothing here depends on a framework. "Today" comes from the device clock in Europe/Brussels. Screen text is English; recipe content stays Dutch.

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| My week | App open | Seven days of one week with planned meals; step between weeks | E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-06, E01-REQ-10 |
| Add a meal | "+ Add meal" on a day card | Choose a day and a recipe, confirm | E01-REQ-04, E01-REQ-05, E01-REQ-07, E01-REQ-08, E01-REQ-09 |
| Recipe details | A meal row | Read the recipe for a planned meal | E01-REQ-11, E01-REQ-12, E01-REQ-13 |

No tab bar and no menu: three surfaces, one home. Add a meal and Recipe details open as a full-screen sheet over My week and close back to it. Sheets never stack. Composition: [mockups/planner.html](mockups/planner.html).

Requirement E01-REQ-13 (nothing copied into the plan) has no screen; it is a storage rule owned by story 2.

## Voice and Tone

| Do | Don't |
|---|---|
| "Nothing planned yet." | "Oops! Your week is empty!" |
| "Added to Tuesday 5 Jan." | "Success!" |
| "We couldn't save this meal. Your plan has not changed. Try again." | "Error 500" |
| "Your plan is kept on this device." | "Synced to the cloud" |

## Component Patterns

Visual specs: [DESIGN.md](DESIGN.md#components).

| Component | Behavior |
|---|---|
| Week bar | Previous and next buttons move one ISO week. The date range reads Monday to Sunday. "Back to this week" appears only when the open week is not the week that contains today. |
| Day card | One per day, Monday to Sunday. Today carries a "Today" tag and a tint. A card with no meal reads "No meal yet". |
| Meal row | Shows name, category and yield. Tap opens Recipe details. A day with several meals shows one row per meal, in the order they were added. The same recipe twice on one day shows two rows. |
| Add-meal sheet | Opens with the tapped day selected. The customer can change the day with the seven day chips (days of the open week only). One recipe is selected at a time. |
| Confirm button | Reads "Choose a recipe" and is disabled until a recipe is selected; then reads "Add to Tuesday 5 Jan". While saving it reads "Saving…" and is disabled, so a second press does nothing. |
| Recipe row | Lists every catalogue recipe by name, with category and yield. A recipe already on the chosen day shows "already planned this day" and stays selectable. |
| Recipe details | Shows "Planned for <day date>", category, yield, ingredients, preparation steps and, when present, the source as plain text. The source is never a link. |

## State Patterns

| State | Surface | Treatment | Covers |
|---|---|---|---|
| Cold open | My week | Open on the week containing today, today tinted and tagged. Summary line reads "N meals planned this week." or "Nothing planned yet." | E01-REQ-01 |
| Loading | My week | Summary reads "Loading your week…" with five placeholder cards. Seven day cards appear only when loading ends. | E01-REQ-01 |
| Empty week | My week | Seven day cards, each "No meal yet". Summary reads "Nothing planned yet." Empty days are valid, so no warning. | E01-REQ-02 |
| Saved | My week | Sheet closes, toast "Added to <day date>." for 3.5 seconds, new row flashes once (no flash when Reduce Motion is on). The row is visible only after the save succeeded. | E01-REQ-05, E01-REQ-09 |
| Save failed | Add-meal sheet | Sheet stays open with the choices kept. Red message above the day chips: "We couldn't save this meal. Your plan has not changed. Try again." No row appears on My week. | E01-REQ-09 |
| Invalid choice | Add-meal sheet | Day chips list only days of the open week and the list holds only catalogue recipes, so an invalid pair cannot be picked. IF an invalid pair still reaches save, THEN the sheet shows "That day is not in this week." or "That recipe is not in the recipe list.", saves nothing and keeps the plan. | E01-REQ-08 |
| Reopen after restart | My week | Same as cold open; saved meals show on their saved days when the customer goes to that week. | E01-REQ-10 |
| Recipe not found | Recipe details | IF the catalogue has no recipe for a stored `@id`, THEN the sheet shows "We couldn't load this recipe." with a Back button. The planned meal stays on My week. | E01-REQ-11 |
| Offline | All | Not a separate state: the plan and the catalogue are on the device. | — |
| Permission denied | All | Not applicable: no login, one simulated customer. | — |

### Keyframes: adding a meal

K0 My week → K1 Add-meal sheet (day preselected, button disabled) → K2 Recipe selected (button names the day) → K3 Saving (button disabled) → K4a Saved (back on My week, toast and highlighted row) or K4b Failed (sheet open, message, choices kept).

## Interaction Primitives

- Tap to act. No swipe, long-press or drag; moving and removing are in epic-change-the-plan.
- Meal rows carry a "⋯" change control beside them, added in epic-change-the-plan (see its UX run).
- No auto-advance. Nothing saves until the customer presses the confirm button.
- **Banned:** carousels, auto-playing motion, badge counts, streaks, reminders, images of recipes.

## Accessibility Floor

Formal WCAG compliance is not opted in. This floor applies:

- Every control is at least 48px high and wide (day chips 56px).
- Keyboard: Tab follows reading order; Enter or Space activates; Escape closes a sheet; focus returns to the control that opened it. Focus shows a 3px deep-orange (`accent`) outline.
- Screen reader: day cards are labeled with weekday and date; "+ Add meal" is labeled with the day; the summary line and toast use polite live regions; selected day chips and recipe rows expose their selected state.
- Reduce Motion: no flash on the new row; the row is tinted instead.
- Dutch recipe text carries `lang="nl"`; all other text is English.

## Key Flows

### Flow 1 — First plan (Lotte, Sunday evening, before the weekly shop)

1. Lotte opens the planner and sees this week with today tinted. (E01-REQ-01)
2. She taps "+ Add meal" on Tuesday.
3. The sheet opens with Tuesday selected and the full recipe list. (E01-REQ-04)
4. She taps "Pompoenrisotto met pecorino". The button now reads "Add to Tuesday 5 Jan".
5. She taps the button. (E01-REQ-05)
6. **Climax:** she is back on My week, the toast says "Added to Tuesday 5 Jan." and the meal sits on Tuesday.
7. She repeats for two more days. A day with two meals shows both. (E01-REQ-06, E01-REQ-07)

Failure: save fails at step 5 → the sheet stays open with the red message and her choices kept; she taps the button again. (E01-REQ-09)

### Flow 2 — Reach the demo week (Lotte, planning ahead)

1. She taps the next-week button until the range reads "4 Jan – 10 Jan 2027", "Week 1, 2027". (E01-REQ-03)
2. One tap back shows "28 Dec – 3 Jan", "Week 53, 2026"; 1 to 3 January are in that week.
3. "Back to this week" returns her to the week that contains today.

### Flow 3 — Come back later (Lotte, Wednesday)

1. She closes the browser fully and reopens the planner in a normal window at the same address.
2. She steps to the week she planned. (E01-REQ-10)
3. **Climax:** Tuesday still shows the risotto. She taps it and reads the recipe. (E01-REQ-11)
4. She taps back and is on the same week.

Empty: a week she never planned shows seven "No meal yet" cards and "Nothing planned yet."

## Inspiration & Anti-patterns

- **Lifted from paper wall planners:** the whole week on one page, one box per day.
- **Rejected — date picker for scheduling:** it adds steps and invites out-of-week dates. The tapped day is preselected instead.
- **Rejected — calendar grid on phones:** seven narrow columns make recipe names unreadable; a day list is easier to scan.
- **Rejected — recipe search and filters:** the catalogue has 11 recipes; scrolling is enough.

## Prototype notes

[mockups/planner.html](mockups/planner.html) is interactive: previous and next week, add a meal, open a meal, switch between Populated, Empty week, Loading and Save fails, and between Phone and Desktop. It saves to the browser's local storage, so a reload shows the meal again. The device clock in the prototype is fixed at Wednesday 6 January 2027. The ISO week-53 case is shown by stepping back from week 1.
