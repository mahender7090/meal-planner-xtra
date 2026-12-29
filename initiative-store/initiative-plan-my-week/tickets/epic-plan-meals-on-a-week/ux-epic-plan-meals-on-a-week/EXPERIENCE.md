---
name: Plan my week
status: final
updated: "2026-12-29"
sources:
  - DESIGN.md
  - ../epic-plan-meals-on-a-week.md
  - ../tickets/story-customers-plan-and-keep-meals-on-a-week.md
  - ../tickets/story-customers-read-the-recipe-of-a-planned-meal.md
  - ../../epic-change-my-plans/tickets/story-customers-move-or-remove-a-planned-meal.md
  - ../../../open-questions-by-role.md
---

# Plan my week: Experience spine

> Proposed by the UX Designer agent at the Developer's request. The Product Owner and team confirm the decisions marked **Proposal** before they are treated as agreed. Visual tokens are in [DESIGN.md](DESIGN.md). If this spine and a mockup disagree, this spine wins.

## Foundation

Single-surface React Native phone app (iOS and Android). One simulated customer, no login, no network screens. Screen text is English. Recipe names and recipe content stay in Dutch, exactly as in the catalogue. No images. Platform back gesture and system text size are honoured.

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Week | App open | Seven days of one ISO week, each with its planned meals under it | E01-REQ-01, 02, 03 |
| Recipe list | "+ Add meal" on a day | All 11 catalogue recipes by name | E01-REQ-04 |
| Day sheet | Tap a recipe | Choose the day and save | E01-REQ-05 to 11 |
| Recipe details | Tap a meal card | Read the recipe | E01-REQ-13, 14, 15 |
| Actions sheet | "⋯" on Recipe details | Move or Remove | E02-REQ-01, 05 |
| Move sheet | "Move to another day" | Pick a new day in any week | E02-REQ-01, 03, 04 |
| Remove sheet | "Remove from plan" | Confirm and remove | E02-REQ-05 |

Non-UI: E01-REQ-12 and E02-REQ-08 (restart persistence), E01-REQ-10 (catalogue check) and E02-REQ-02 and 06 (identity, isolation) are storage and validation rules owned by the backend design ([arch spine](../../../arch-spine-plan-my-week/arch-spine-plan-my-week.md)). The UI shows their outcome.

No bottom tab bar: shopping, lists and profile are out of scope. Sheets stack one level deep only. Mockups: [week-plan-prototype.html](mockups/week-plan-prototype.html), [wireframes](wireframes/plan-my-week-wireframes.html).

## Key Flows

### Plan a meal (the customer opens the app on Wednesday 6 January)

1. The Week screen opens on 4 – 10 January. All seven days are listed, each with its meals under it; Wednesday is selected and empty. (E01-REQ-01, 03)
2. The customer taps the Tu tile. The list scrolls to Tuesday 5, which already holds a meal. The customer taps "+ Add meal" in that day's heading. (E01-REQ-06)
3. The Recipe list opens, headed "For Tuesday 5 January". The customer taps *Pompoenrisotto met pecorino*. (E01-REQ-04)
4. The Day sheet opens with Tuesday 5 chosen. The customer taps "Add to Tuesday 5 January".
5. The sheet closes. A short notice says "Added to Tuesday 5 January." The Week screen shows the meal on Tuesday and a dot under Tu. (E01-REQ-05)

Recovery: already planned, save failed and outside-the-week branches are in [State Patterns](#state-patterns). The sheet stays open in each case and nothing is saved.

**Proposal (UX-flow):** the day is chosen first (from the selected day), then the recipe. The brief leaves the order to the team.

### Find the plan again (OKR-2)

1. After a full restart the app opens on the current week. (E01-REQ-12)
2. Every day already lists its meals. Dots under the day tiles show which days hold meals, and a tap on a tile jumps to that day.

### Read the recipe

1. The customer taps a meal card. Recipe details open: name, category and yield pills, an ingredients card, a steps card, and the source as plain text. (E01-REQ-13, 14)
2. Back returns to the same day on the Week screen.

### Move a meal to another week

1. On Recipe details she taps "⋯", then "Move to another day".
2. The Move sheet opens on the meal's own week with its current day chosen. The customer taps "Next week ›", then Monday 11, then "Move to Monday 11 January". (E02-REQ-01)
3. The Week screen shows the week of 11 January with the meal selected, and the notice "Moved to Monday 11 January."

### Remove a meal

1. "⋯", then "Remove from plan". The Remove sheet asks "Remove *name* from *day*?" with "This can't be undone. The recipe stays in the list." (E02-REQ-05)
2. "Remove" deletes it and shows "Removed from your plan." "Keep it" closes the sheet.

**Proposal (UX-2):** ask once before removing, because there is no undo. The move/remove story's fallback is to remove at once. Product Owner decides.

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Loading | Week | Title and the week label show. Body says "Loading your plan…". The empty-day message never shows before the plan has loaded. |
| Empty day | Week, inside that day | The text "Nothing planned". The day heading keeps its "+ Add meal" button. (E01-REQ-03) |
| Day with meals | Week, inside that day | Meal cards under the heading. The heading keeps its "+ Add meal" button. (E01-REQ-01) |
| Already planned | Day sheet, Move sheet | Warning message at the top of the sheet: "*Recipe* is already planned for *Tuesday 5 January*." Sheet stays open. Nothing saved or moved. Covers a double Save. (E01-REQ-08, E02-REQ-04) |
| Save failed (add) | Day sheet | Error message: "Couldn't save. Your plan has not changed." Primary button changes to "Try again". The meal does not show on the Week screen. (E01-REQ-11) |
| Change failed (move, remove) | Move sheet, Remove sheet | Error message: "Couldn't save the change. Your plan is as it was." Primary button "Try again". (E02-REQ-07) |
| Outside the week | Day sheet | Warning: "*Sunday 3 January* is not in this week (*4 – 10 Jan*). Pick a day from this week." The sheet stays open until the customer picks a valid day. The chips offer only the seven days of the open week, so this state is a safeguard. It also covers the clock rolling into a new week while the sheet is open. (E01-REQ-09) |
| Recipe not in catalogue | Day sheet | Warning: "That recipe is not in the catalogue." Nothing saved. (E01-REQ-10) |
| Recipe not found | Recipe details | Warning replaces the details: "We can't find this recipe any more. It is still on your plan." Button "Back to the week". "⋯" still offers Remove. The meal card on the Week screen shows "Recipe not found". (E01-REQ-15) |
| Plan could not be loaded | Week | Error message "Couldn't load your plan." with button "Try again". **Not in the stories; see [open questions](ux-epic-plan-meals-on-a-week.md#open-questions).** |
| Confirmation | Week | Dark pill at the bottom for 2.6 seconds: "Added to …", "Moved to …", "Removed from your plan." |
| Offline, permission | all | Not applicable: the app talks only to its own local services and asks for no permission. |
| Focus | all | Visible 3-point focus ring on every control for keyboard and switch use. |

Message rules: show a message inside the sheet where the action happened. Keep it until the customer changes the day, retries or cancels. Name the day and the recipe. Use plain English.

## Component Patterns

| Component | Use | Behaviour |
|---|---|---|
| Week label with arrows | Week | "‹" and "›" step one ISO week. The label reads "Week 2027-W01 · 4 – 10 Jan 2027". After stepping, the selected day is today when today is in that week, else Monday. Demo week is reachable by stepping; never hard-code it. (E01-REQ-02) |
| Day tile | Week | Seven tiles Mo to Su, always Monday to Sunday. Tap selects the day and scrolls the list to it. Scrolling the list moves the selection: the day whose heading is nearest the top of the list is the selected tile, and at the end of the list Sunday is selected. A tile tap does not get overridden while its scroll animation runs. Selected tile is tinted. Today's date is underlined and the heading adds a "Today" badge. A dot under the date means one or more meals. Spoken label: "*Tuesday 5 January*, 2 planned". |
| Add-meal button | Week, in every day heading | Text button "+ Add meal", accent colour, at least 48 by 48 points. Same on empty and filled days. Opens the Recipe list for that day. Spoken label: "Add a meal on *Tuesday 5 January*". |
| Day section | Week | One section per day of the week, in order, each with a day heading (with the add-meal button) and its meal cards. The selected day is highlighted. Opening, stepping a week or saving scrolls to the selected day. (E01-REQ-01) |
| Meal card | Week | Recipe name (Dutch), then category and yield as written. Tap opens Recipe details. |
| Recipe row | Recipe list | Name, category and yield. Tap opens the Day sheet. List is not searchable (11 items). Shows only catalogue recipes; the pending bûche is never listed. |
| Day chips | Day sheet, Move sheet | Radio group of seven days. Exactly one chosen. The primary button names the chosen day. |
| Primary button | Day, Move, Remove sheets | One per sheet. Pressing it twice quickly must not save twice (INV-8). |
| Move week switcher | Move sheet | "‹ Previous week", week label, "Next week ›". Changing week chooses that week's Monday. |
| Sheet | all dialogs | Slides up over a dimmed scrim. Tapping the scrim or "Cancel" closes it without change. Stacks one deep. |
| Recipe details | Recipe details | One scrolling page. Source line is plain text and not tappable. No network request. (E01-REQ-14) |

## Voice and Tone

| Do | Don't |
|---|---|
| "Pompoenrisotto met pecorino is already planned for Tuesday 5 January." | "Duplicate entry." |
| "Couldn't save. Your plan has not changed." | "Error 500." |
| "Nothing planned" | "No data" |
| "+ Add meal" | "Submit" |
| Name the day in full. Use short, complete sentences. | Exclamation marks, emoji, jokes. |

Dates read "Tuesday 5 January" in sentences and "Tue 5" or "Tu 5" in tiles. Week label uses ISO year-week. Recipe content is never translated or reworded.

## Accessibility

Opted in as a sensible default, not a regulated requirement. Every tap target is at least 48 by 48 points. Colour contrast is at least 4.5:1 for text (see [DESIGN.md](DESIGN.md#colors)). Meaning never relies on colour alone: messages carry words, the selected day is tinted and the "has meals" dot has a spoken label. Screen readers: day tiles expose a full date and count; sheets announce as dialogs; new messages are announced as alerts. Support large system text without truncating names. Respect the reduced-motion setting by skipping the slide animation.

## Interaction Primitives

Tap to act. Back gesture closes a sheet first, then leaves the screen. No swipe-to-delete (Remove is always via "⋯" so it is never accidental). No pull-to-refresh. Banned: badge counts, streaks, notifications, carousels.

## Requirement Coverage

| Requirement | Where |
|---|---|
| E01-REQ-01, 02, 03 | Week, Week label, Day tile, State Patterns |
| E01-REQ-04, 05, 06, 07 | Recipe list, Day sheet, Plan a meal flow |
| E01-REQ-08 | State Patterns: Already planned |
| E01-REQ-09, 10, 11 | State Patterns: Outside the week, Not in catalogue, Save failed |
| E01-REQ-12 | Non-UI (storage); Find the plan again flow |
| E01-REQ-13, 14, 15 | Recipe details, State Patterns: Recipe not found |
| E02-REQ-01 to 08 | Move and Remove flows, Move and Remove sheets, State Patterns |
