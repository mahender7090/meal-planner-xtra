# UX SOLUTIONS: week view, add a meal, recipe details (E01)

What we decided for the user, and why. Read with [DESIGN.md](DESIGN.md) (look and components). Clickable demo: [prototype-v5.html](prototype-v5.html). Everything side by side: [all-screens-v5.html](all-screens-v5.html).

**Update (meal times decided).** Meal times stay: Breakfast, Lunch, Dinner (INV-28). They say *when* a meal is eaten and are chosen after the day. The course chips (All recipes, Hapje, Voorgerecht, Hoofdgerecht, Dessert) are only a *filter* on the recipe list. Both are in the design and kept clearly apart (section 1, S2). A dinner can hold a starter, a main and a dessert.

Scope: US-01 week view, US-10 move or remove a meal, US-12 choose a meal, US-03 browse recipes and add one to a day, US-07 save-failed message, US-08 recipe details of a planned meal. Screen text English, recipe text Dutch, no images.

## 1. Solutions per screen

### S1. Week view (US-01)
| Problem | Solution |
|---|---|
| Seven days, Monday to Sunday, must be visible at a glance, but a phone is narrow. | A day strip with Mon to Sun. One day is open at a time (today by default). A dot under each day shows planned meals (up to three, coloured by state), so the whole week can be scanned without opening anything. |
| People need to know which week and which day it is. | Header shows "4–10 January 2027" and "Week 1" under it (no ISO code like 2027-W01). Today is marked by colour, an underline and the word "Today" in the day bar. The week runs Monday to Sunday; the week arrows name the week they open. |
| Three meal states (suggested, proposed, chosen) must be told apart. | Each meal row has a chip with icon, word and colour. A legend "What do these labels mean?" explains the three in plain words. State is never colour alone. |
| A day has several meal times, and a dinner can hold several courses. | The selected day is grouped by meal time: grey bars Breakfast, Lunch, Dinner, each with its recipes sorted by course (Hapje, Voorgerecht, Hoofdgerecht, Dessert) and its own "Add to lunch" row. Every recipe row shows its course as a small grey tag next to its state chip. |
| A day can be empty, and so can the whole week. | Two designed empty states with an illustration, one sentence and one button: "Your week is empty" and "Nothing planned yet". The sentence tells the user that the other days can be filled later. |
| Adding a second meal to a day. | A day with meals shows "Add another meal" as the main button; an empty day shows "Add a meal" in the empty state. |
| Several things can fail while the week loads. | See section 2: every failure keeps the rest of the screen usable and says what is safe. |

### S2. Add a meal (US-03, US-07)
| Problem | Solution |
|---|---|
| Choose a recipe, a day and a meal time with as few steps as possible. | One sheet, two moments. Step 1, *find a recipe*: "Filter recipes by course" (outlined chips) and the list. Step 2, *say when*: the list folds into a "Change" card and two fields appear in order: **Day** (day pills) and **Meal time** (Breakfast / Lunch / Dinner, a segmented control). The Add button names the choice: "Add to dinner". |
| Course and meal time must not be mixed up. | Different words ("course" vs "meal time"), different components (outlined chips with a filter label vs a segmented control), different moments (before vs after picking the recipe). The hint under Meal time says "A dinner can hold a starter, a main and a dessert." |
| The same recipe in the same meal time on the same day. | Allowed in different meal times, not twice in one (PO rule, Q22). A notice says "<recipe> is already in dinner on Tuesday 5 January. Choose another meal time or another recipe." and Add is disabled. A repeated identical save never creates a second entry (INV-23). |
| Which day? | Seven day pills prefilled with the day the user came from. Any day of the shown week can be chosen. |
| "Chosen" or "Proposed"? | **First slice: no choice.** Every meal added by the user is Chosen, so the "Add as: Chosen / Proposed" control is hidden. It returns with sharing and voting (E02), where a meal can be proposed to the household. Proposed and Suggested still exist as states in the week view (they come from the planner's candidate proposals and from household suggestions), so the legend and chips stay. |
| Saving fails (US-07). | The sheet stays open, the choices are kept, a red banner says nothing was added and the week is unchanged, and the button becomes "Try again". The user never has to start over. |
| Saving may have worked but the answer was lost. | A separate message: "We couldn't confirm that your meal was saved. Check your week before you try again." Primary button goes back to the week, so a duplicate is avoided. |
| Slow connection. | The button turns into "Saving…" and every choice is disabled until the answer comes. |
| Recipe or list unavailable. | Own messages for: list cannot load, list empty, recipe no longer in the catalogue (choose another), day outside this week. |

### S4. Choose, move and remove a meal (US-12, US-10)
All three start from the recipe details, because that is where the user is looking at one meal. Actions sit in a fixed footer so they are always in reach, and the destructive one is the least prominent.

| Problem | Solution |
|---|---|
| A proposed meal must become the final choice, whatever the votes (REQ-10.3). | "Choose this meal" is the primary button, shown only on a proposed meal. The hint under it says "Other proposed meals on this day stay proposed." (PM answer U-V4). After saving, the user returns to the week and a message says "<recipe> is now chosen for Thursday 7 January, dinner." Failure keeps the meal proposed: "We couldn't choose this meal. It is still proposed. Please try again." |
| Move a meal to another day (REQ-5.1) without damaging the rest of the plan (REQ-5.3). | A move sheet with **New day** and **Meal time**, prefilled with where the meal is now, so the user changes only what they mean to. Move meal stays disabled until something is different. The meal keeps its meal time unless the user changes it (UX recommendation for S6). Confirmation: "Moved <recipe> to Friday 8 January, lunch." |
| Moving must not create a second identical meal. | Same rule as Add: allowed in different meal times, not twice in one. Notice: "<recipe> is already in dinner on Wednesday 6 January. Choose another meal time or another day." and Move is disabled. |
| Removing is hard to undo. | A confirmation sheet that names the meal and where it is, says the recipe stays in the catalogue and other meals stay (REQ-5.2, 5.3), and offers "Remove meal" (red) and "Keep it". The safe answer is as easy to reach as the dangerous one. Confirmation: "Removed <recipe> from Thursday 7 January, dinner." |
| Saving may fail. | Move and remove failures say what is still true: "We couldn't move this meal. It is still on Thursday 7 January, dinner." and "We couldn't remove this meal. It is still in your plan." Buttons become "Try again"; choices are kept. |
| Motion. | Moving between the details, move and remove sheets crossfades the content instead of sliding the whole sheet again. |

Not designed yet: moving a proposed meal that already has votes (E02, example 17.4 in the Analyst's rules), and a bulk remove.

### S3. Recipe details (US-08)
| Problem | Solution |
|---|---|
| The plan stores only the recipe id; details come from the catalogue each time. | Details open in a sheet (phone) or the side pane (desktop) and load on demand, with a skeleton while loading. |
| What does the user need first? | Recipe name, then four fact tiles: planned for, status, category, portions. Then ingredients (with a count), then numbered preparation steps, then the source as plain text. |
| Part of the recipe is missing. | Each missing part says "Not provided" and the rest still shows. |
| The catalogue is down or the recipe has disappeared. | The meal stays in the plan: "Your meal is still planned on Thursday 7 January. We just can't show the recipe at the moment." with "Try again" or "Back to my week". |
| The meal was removed by someone else meanwhile. | "This meal is no longer in your plan." with a way back. |

## 2. Failure and edge-case solutions
Principle: say what happened, say what is safe, offer one next step. No technical words, no blame, no codes.

| Situation | What the user sees |
|---|---|
| Plan service down (503) | "We can't show your plan right now. Your saved meals are safe. Please try again in a moment." + Try again |
| Recipe catalogue down, names missing (REQ-12) | Warning (not error): "Recipe names can't be loaded right now. Your meals are still planned on the right days." Rows show "Recipe name unavailable" in italics. Opening one gives the details-unavailable message. |
| One recipe no longer exists | The row says "Recipe no longer available"; the rest of the week is normal. |
| Stepping to another week fails | "We couldn't open 28 December – 3 January. You are still on 4–10 January." |
| Invalid week in the address | "We can't open that week." + "Go to this week" |
| Loading | "Loading your week…" with skeleton rows (announced politely, no shimmer with reduced motion) |

The documentation lists 58 error and edge cases (week view, add, details, move and remove, share and vote, productise and basket). 34 states are built in the prototype; pick them in the State dropdown. The cases that are not designed yet are in section 5.

## 3. Copy decisions
| Decision | Reason |
|---|---|
| "no longer available" instead of "not in the catalogue" | Users do not know what a catalogue is. |
| "Portions" for yield; source as "Based on: <url>" | Plain words; the link is shown as text because we do not open external pages. |
| "Add a meal" / "Add another meal" | The same verb everywhere; no "plan", "schedule" or "create". |
| One idea per sentence, active voice, no "Oops" or "Error 503" | Easier to read, also for people who read slowly or use a screen reader. |
| Chip words: Chosen, Proposed, Suggested | Match the product vocabulary in the PRD and the invitation model of E02. |
| Date format "Thursday 7 January" | No numeric dates, no ambiguity. |


## 4. Responsive and device solutions
| Problem | Solution |
|---|---|
| Thumbs on small phones. | 44 px minimum targets, 8 px gaps, 52 px primary button, actions at the bottom within reach. |
| Dynamic Island, notch, home indicator, Android gesture bar. | `viewport-fit=cover` and safe-area insets used with `max()`; header starts below the status area, tab bar and sheets lift above the bottom inset. The prototype can simulate iPhone and Android. |
| Narrow phones (320 to 360 px). | Day strip scrolls sideways and keeps the selected day visible; day pills in the Add sheet wrap 4 + 3; category buttons wrap. |
| Large text settings. | All sizes in rem; tested at 200% without overlap or sideways scroll. |
| Desktop. | Not a stretched phone: two panes, week and day on the left, Add or Recipe details on the right, so the week stays visible while you work. |
| Switching views. | Short motion (sheet slides, content fades) so the user sees where things came from; off with "reduce motion". |

## 5. Open decisions (need an owner)
| # | Open point | Owner | Effect on design |
|---|---|---|---|
| 1 | **Meal times: decided in the design.** Breakfast, Lunch, Dinner (INV-28), chosen after the day; several courses per meal time; same recipe once per meal time, allowed in different ones (PO). The PRD still says only "twice on one day" (INV-23), so the slot part must be added there (handoff Q22). | Rik (PM) to update the PRD | Built in prototype v4. Open: whether snack times are needed (the reference prototype had two snack slots; v4 has three meal times only). |
| 2 | "Add as: Chosen / Proposed" control. **Decided: hidden in the first slice, always Chosen; returns with E02.** | PO (decided) | Hint texts ("Chosen: you decided to cook this." / "Proposed: your household can vote on it.") are ready for E02. |
| 3 | Approve and reject a suggested meal (E02) has no designed UI. | PO | Needs a design once E02 is planned. |
| 4 | US-04 messages (move / remove). | PO | Move, remove and choose are designed in v5 (S4). Remaining open: moving a meal that has votes (E02). |
| 5 | People-count limits (F6) are undefined. | PM | Blocks the related messages. |
| 6 | Brand tokens, font files, final illustration. | Product team | Swap tokens in DESIGN.md; layout does not change. |

## 6. What is verified and what is not
Verified in the browser with the prototype: 23 states, three widths, three text sizes (216 combinations): no sideways overflow, every control at least 44 px, one h1 per state, contrast of all text pairs at least 4.5:1 (measured in DESIGN.md).
Not verified: real iPhone and Android devices (safe-area values in the simulation are illustrative), a screen reader, landscape, the on-screen keyboard, and any user testing.

## 7. For developers
- Build from [prototype-v5.html](prototype-v5.html) ([prototype-v4.html](prototype-v4.html) is the version before move, remove and choose): single file, no external requests, recipe data embedded from `exercise/data/recipes`. The toolbar at the top is prototype-only (forces states, width, device, text size, zoom).
- Component and token names in [DESIGN.md](DESIGN.md) match the CSS classes and custom properties in that file.
- The prototype shows the week 4 to 10 January 2027 with today fixed at Thursday 7 January. In the product, "today" is the device clock in Europe/Brussels and weeks are ISO weeks (Monday to Sunday); 1 to 3 January 2027 belong to week 53 of 2026.
- Real data comes from the BFF: `GET /api/weeks/{week}` (503 when planning or identity is down; names empty plus a flag when the catalogue is down). Map those responses to the states in section 2.
