---
sources:
  - ../../../initiative-meal-planner.md
  - ../epic-plan-a-week.md
  - ./DESIGN.md
status: final
updated: "2026-12-29"
---

# Plan a week and find it again: Experience

Platform: mobile first (360 px and up), responsive. Screen text is English; recipe names and content stay as the catalogue holds them (Dutch). Tokens come from [DESIGN.md](DESIGN.md). Wireframes: [plan-a-week-wireframes.html](wireframes/plan-a-week-wireframes.html) (numbers W1 to W8).

## Screens

| Surface | Reached from | Purpose | Covers |
| --- | --- | --- | --- |
| S1 Week view | App start; back from any screen | See the open week, one day at a time, and what is planned | E01-REQ-01, 02, 03, 07 |
| S2 Recipe list | "Add a meal" on S1 | Browse the 11 catalogue recipes by name | E01-REQ-04 |
| S3 Plan this meal | Tap a recipe on S2 | Choose day and slot, then confirm | E01-REQ-05, 06, 14 |
| S4 Repeat confirm (sheet) | "Add to plan" on S3 when the recipe is already on that date | Ask before adding the same recipe again | E01-REQ-08, 09 |
| S5 Meal details | Tap a meal on S1 | Show name, category, yield, ingredients, steps, source as text | E01-REQ-12 |

Non-UI requirements: E01-REQ-11 (return to the saved plan) has no screen of its own. S1 must show the same meals after a reload or restart. E01-REQ-13 is a message state on S3 (see States).

## Key flows

**Flow 1: Fatima plans dinner for Tuesday (OKR-1).**
1. S1 opens on the week containing today. Fatima taps Add a meal.
2. S2 lists recipes. She taps Pompoenrisotto met pecorino.
3. S3 shows the recipe name, a day strip (Mon to Sun of the open week), and four slot buttons. She taps Tu, then Dinner.
4. She taps Add to plan. S1 shows with Tuesday selected and the meal under Dinner. The day chip for Tuesday shows a marker.

Failure branches: no slot (State: slot missing), save fails (State: save failed), recipe already on that date (Flow 3).

**Flow 2: Fatima checks Tuesday after closing the app (OKR-2).**
1. She opens the app. S1 shows this week.
2. She taps Tu. The day's slots show; Dinner holds the meal.
3. She taps the meal. S5 shows the recipe details.

**Flow 3: Same recipe on the same day (E01-REQ-08, 09).** On Add to plan, if the recipe is already planned on that date in any slot, S4 opens. "Add again" saves a separate planned meal and returns to S1. "Don't add" closes S4 and returns to S3 with choices kept. Nothing is saved on decline.

**Flow 4: Week navigation (E01-REQ-02).** On S1 the arrows step one week back or forward. 3 January 2027 shows as Sunday in the week of 28 December 2026. After stepping, Monday of the new week is selected.

## Section patterns

### S1 Week view
- Header: previous arrow, title ("This week" for the current week, else "Week 2 · 11 – 17 Jan 2027"), next arrow, with the date range underneath.
- Day strip: seven chips Mo to Su with the date number. Today carries an outline. The selected day is filled `{colors.primary}`. A small dot on a chip means that day holds at least one meal.
- Selected day: heading with full date, then four slot rows in fixed order Breakfast, Lunch, Dinner, Snack. Each slot lists its meals, or "Nothing planned" in `{components.empty-slot}`.
- Opens on the week that contains today with Monday selected. Today keeps its outline so the customer can find it. Every other week also opens with Monday selected.
- Footer: fixed primary button "Add a meal".
- Plan data load: S1 shows the saved plan only. Never show a meal that was not saved (INV-5).

### S2 Recipe list
- Plain list of recipe names, alphabetical, one per row, minimum 56 px tall, names wrap. No images, no categories needed.
- Back arrow returns to S1. The pending buche is not listed.

### S3 Plan this meal
- Recipe name at top (read-only), with a link-style "Change recipe" that returns to S2.
- Day strip limited to the open week. Preselect the day that was selected on S1.
- Four slot buttons in a 2 by 2 grid. None preselected, so a slot must be chosen on purpose.
- Primary button "Add to plan". It stays enabled so that a missing slot can show its message.

### S4 Repeat confirm (sheet)
- Bottom sheet over S3. Title "Already planned on [weekday]". Text names the recipe and the slot where it already is. Buttons "Add again" (primary) and "Don't add" (secondary). Focus starts on "Don't add".

### S5 Meal details
- Header shows the recipe name. Under it, "Dinner · Tuesday 5 January".
- Sections in order: category, yield, ingredients (list), steps (numbered), source shown as plain text, not a link (INV-9).
- Back arrow returns to S1 on the same day.

## State patterns

| Surface | State | Behaviour |
| --- | --- | --- |
| S1 | Cold load | Show header and day strip at once, then the day content. Keep the layout stable. |
| S1 | Empty day | Four slots, each "Nothing planned". Add a meal stays available. |
| S1 | Empty week | Same as empty day. Add a short hint under the strip: "Tap a day, then Add a meal." |
| S1 | Saved plan cannot be read | Show "We couldn't load your plan. Try again." with a Try again button. Do not show an empty week as if nothing was planned. |
| S2 | Catalogue cannot be read | Show "We couldn't load the recipes. Try again." with a Try again button. |
| S3 | Slot missing (E01-REQ-06) | Nothing saved. Show under the slot grid: "Choose a slot: breakfast, lunch, dinner or snack." Focus moves to the first slot button. |
| S3 | Date outside the week (E01-REQ-14) | Cannot happen through the day strip. If the date still arrives from outside, nothing is saved and the message reads "This week covers [Mon date] to [Sun date]. Choose a day in that range." |
| S3 | Save fails (E01-REQ-13) | Stay on S3 with choices kept. Show "We couldn't save your meal. Your plan hasn't changed." and keep Add to plan active for a retry. Do not show the meal on S1. |
| S3 | Snack limit (story 2, E01-REQ-10) | If the day holds 3 snacks and Snack is chosen, nothing is saved. Show "A day holds at most 3 snacks. Choose another day or slot." |
| S5 | Recipe not in catalogue (INV-3) | Show "We couldn't find this recipe." Offer Back. The planned meal stays unchanged. |

Keyframes for Add to plan: K0 form ready, K1 button shows "Saving…" and is disabled, K2 success returns to S1 with the new meal visible, or K2 error shows the save-failed message on S3.

## Component patterns
- **Day chip:** 44 px wide minimum and 44 px tall. Selected, today and has-meals are three separate cues (fill, outline, dot) and combine freely.
- **Slot button:** toggle with a selected state. Selected uses filled `{colors.primary}` with a check mark.
- **Meal card:** shows the recipe name only on S1. Whole card is the tap target for S5.
- **Bottom sheet (S4):** closes on "Don't add" or the Back gesture, which counts as decline.

## Microcopy

| Moment | Text |
| --- | --- |
| Add button | Add a meal |
| Confirm | Add to plan |
| Empty slot | Nothing planned |
| Success | Added to Tuesday dinner (toast, 3 s) |
| Repeat sheet | "[Recipe] is already planned on [weekday] ([slot]). Add it again?" |
| Do not | Do not write "Oops", "Error 500" or jargon. |

## Accessibility
Accessibility standards are not required by the initiative, so these are sensible defaults only: touch targets of 44 px or more, text contrast at least 4.5 to 1 for `{colors.ink}` on `{colors.surface}`, error messages never rely on colour alone, and visible focus ring `{colors.focus}`.

## Parent notes
No parent design system. `DESIGN.md` here is the first token set; epic-change-your-mind reuses it.
