# EXPERIENCE: week view, add a meal, recipe details (E01)

Status: draft v1, 2026-12-29. Author: Vince Van Roy (UX), with Sally.
Prototype: [prototype.html](prototype.html) (open in a browser; the toolbar forces every state).
Stories: US-01 (week view), US-03 (browse and add), US-07 (save failed), US-08 (recipe details). Also follows REQ-12 of the US-01 spec (catalogue down).

## Principles
- **Phone first**, works on desktop. One column, one task per screen.
- **Screen text is English; recipe text is Dutch and untouched** (names, categories, yields, ingredients, steps). Dutch is marked `lang="nl"`. No images.
- **Never show a meal as saved unless it is saved** (BR5). A failed save changes nothing on screen.
- **State is never colour alone**: every state has an icon and a word.
- **Every message says what happened, what it means for the plan, and what to do.**

## Meal states (shown on every planned meal)
| State | Label | Look | Meaning for the user |
|---|---|---|---|
| chosen | ✓ Chosen | green chip | You decided to cook this. |
| proposed | ◔ Proposed | amber chip | Open for your household to vote on. |
| suggested | ✎ Suggested | grey chip, dashed row border | Someone else added this; it waits for your approval. |

Above the days, a "What do these labels mean?" disclosure explains the three chips in plain words (Chosen: you decided to cook this. Proposed: your household can vote on it. Suggested: someone else suggested it, it waits for your approval).

## S1. Week view (US-01)
**Header:** "My meal plan", then `‹  4–10 January 2027  ›` with "Week 1" underneath. The technical week code (`2027-W01`) is not shown to users. The arrows are placed now so the layout is final; their behaviour is US-02.
**Body:** exactly seven day cards, Monday to Sunday, each titled "Monday 4 January". The card of today has a green outline and a "Today" tag.
**A day card holds:**
- zero or more meal rows: recipe name (Dutch, wraps to two or three lines), state chip, and a chevron. Tapping opens S3.
- "Nothing planned yet" when empty (empty is valid, BR3), not an error and not a warning colour.
- a full-width "+ Add a meal" button that opens S2 for that day.

Several meals on one day stack in the order they were added (INV-13). The same recipe on two days shows twice.

| State | What the user sees |
|---|---|
| Populated | As above. |
| Empty week | Seven cards, each "Nothing planned yet". No plan is created by looking (REQ-07). |
| Loading | "Loading your week…" and seven grey placeholder cards. |
| **Recipe names missing** (catalogue down, REQ-12) | Amber banner: **"Recipe names can't be loaded right now."** / "Your meals are still planned on the right days." / [Try again]. Each meal row shows *"Recipe name unavailable"* in grey italics, keeps its state chip, and stays in the right day. |
| Plan unavailable (503, REQ-11) | Red banner: **"We can't show your plan right now."** / "Your saved meals are safe. Please try again in a moment." / [Try again]. No days are shown. |

## S2. Add a meal (US-03, US-07)
Opens from a day's "+ Add a meal" with that day preselected.
**Top:** "‹ Back to my week", title "Add a meal", the week label.
**Recipe list:** category filter chips (All recipes, Hapje, Voorgerecht, Hoofdgerecht, Dessert) and the 11 catalogue recipes, sorted by name. Each row: name, then `category · yield` (for example "Hoofdgerecht · 4 personen"). One recipe is selected at a time (toggle buttons with a pressed state). The pending buche is not listed.
**Add panel** (sticks to the bottom once a recipe is selected):
- "Add *Pompoenrisotto met pecorino*"
- **Day**: a select with the seven days of the open week only. A date outside the week cannot be picked, so BR1 is prevented rather than reported.
- **Add as**: Chosen | Proposed, with a one-line explanation. Default Chosen.
- **[Add to my week]** and **[Cancel]**.

| State | What the user sees |
|---|---|
| Browse | List and filters, no panel. |
| Selected | Row outlined in green with a tick; panel shown. |
| Saving | Button reads "Saving…" and is disabled, along with the other controls. This is also the guard against pressing Save twice: one meal only (PM answer Q4). |
| **Save failed** (US-07) | Red message at the top of the panel: **"We couldn't save this meal."** / "It was not added, and the rest of your week is unchanged. Please try again." The selection, day and state are kept, the button becomes **[Try again]**. Announced to screen readers. Back on the week, the meal is not there. |
| Recipe list unavailable | Red banner: **"We can't load the recipes right now."** / "Nothing was added to your week." / [Try again]. |
| Success | Return to S1 with a short confirmation "Added *name* on *day*", and the meal on that day. |

## S3. Recipe details (US-08)
Opens by tapping a planned meal. Read from the catalogue each time (REQ-4.3); nothing here is stored in the plan.
**Top:** "‹ Back to my week".
**Content, in this order:** recipe name (large, Dutch); four facts: *Planned for* (day), *Status* (chip), *Category*, *Portions* (the catalogue yield, such as "4 personen" or "25 stuks"); an **Ingredients (13)** card as a list; a **Preparation** card as a numbered list; last, **Based on:** the `isBasedOn` URL as **plain text, not a link** (it is never followed). Text only.

| State | What the user sees |
|---|---|
| Loaded | As above. |
| Loading | "Loading recipe…" and grey placeholders. |
| Unavailable | Red banner: **"We can't load this recipe right now."** / "Your meal is still planned on Tuesday 5 January. We just can't show the recipe at the moment." / [Try again]. |

Move and remove (US-10) are not on this screen yet; they will be added here when R4 is picked up.

## Added error and edge-case states (v1.1)
Full list with sources: [ERROR-MESSAGES.md](ERROR-MESSAGES.md). Visual overview: [error-messages-overview.html](error-messages-overview.html). All are switchable in the prototype.
- **Week view:** one recipe no longer available (row reads "Recipe no longer available"); stepping to another week failed; invalid week in the address.
- **Add a meal:** recipe not in the catalogue; save not confirmed (the meal may have been saved, so "Check your week before you try again"); day not in this week; recipe list empty.
- **Recipe details:** recipe no longer in the catalogue; meal no longer in the plan; recipe with missing parts ("Not provided", Source hidden).
- **Not designed, blocked by a decision:** same recipe twice in the same meal slot (B10), people-count limits (F6).

## Copy and accessibility review (v1.2)
See [COPY-AND-ACCESSIBILITY-REVIEW.md](COPY-AND-ACCESSIBILITY-REVIEW.md) for every change with its reason.

## Accessibility basics (kept light, as agreed in the brief)
Targets are at least 44 px high; focus rings are visible; chips carry text; errors use `role="alert"`; the week uses real headings per day; motion respects reduced-motion.

## Open points for the team
1. **Add as: Chosen | Proposed.** It is in the prototype because the PRD lets the planner pick (D4), but proposing belongs to US-11 and voting to E02. Keep it for the first slice, or hide it and always add as Chosen? Owner: PO (Suresh) with PM (Rik).
2. **Suggested meals** (D8) are shown on the week as read-only rows. The approve and reject actions are not designed here. Needs its own story.
3. **Week stepping** arrows are drawn but belong to US-02.
4. **Same recipe twice on one day and meal slots.** The PM allows the same recipe twice on one day as two meals (PRD INV-23, PM answer Q4), so the screens do not block it. The PO adds that it should only be allowed in *different meal slots* (for example breakfast and lunch), and that is still open as handoff Q22 (owner: Rik). If slots are decided, the day card groups meals by slot and the add panel gets a "Meal" select. The current screens have no slots.
4b. **Invalid-input messages (US-04)** are not designed yet. The analyst proposes "That recipe is no longer available, so it was not added." (rule 8.2). The screens already prevent a date outside the week and an empty recipe choice, so only a recipe that is no longer in the catalogue can reach this message.
4c. **Build note:** the user app is React with Vite in `mobile-app/` (design D15). `prototype.html` is a design reference, not code to reuse.
5. **Plan unavailable vs. names missing**: the API distinguishes them (REQ-11 and REQ-12); the copy above assumes the same split.
6. Colours and type are neutral placeholders; no Xtra brand tokens were supplied. A DESIGN.md can follow once they are.
