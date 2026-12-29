---
title: "Plan my week — Epic UX Design"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
companions: [EXPERIENCE.md, DESIGN.md]
sources:
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/tickets/story-customer-plans-a-meal-and-finds-it-again.md
  - initiative-store/exercise/05-customer-journey.md
  - Xtra app screenshot "My Weekly Schedule" (provided by Ranjith Kumar Nyalapally; not stored in this repository)
status: final
created: "2026-12-29"
updated: "2026-12-29"
view: offer
mode: freeform
---

# Plan my week — Epic UX Design

Run summary for the UX of epic [Plan my week](../epic-plan-my-week.md). Contracts: [`EXPERIENCE.md`](EXPERIENCE.md) (screens, flows, states, copy) and [`DESIGN.md`](DESIGN.md) (tokens and components). Styled screens: [`mockups/plan-my-week-screens.html`](mockups/plan-my-week-screens.html). The spine wins when a mockup and the text disagree.

## Table of Contents

- [Context and inherited system](#context-and-inherited-system)
- [Screens and IA](#screens-and-ia)
- [Flows and journeys](#flows-and-journeys)
- [States and edge cases](#states-and-edge-cases)
- [Component and visual deltas](#component-and-visual-deltas)
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references)
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited system

- Epic: [epic-plan-my-week.md](../epic-plan-my-week.md) (REQ-01 to REQ-18, INV-1 to INV-5). Story S1 is [story-customer-plans-a-meal-and-finds-it-again.md](../tickets/story-customer-plans-a-meal-and-finds-it-again.md). The journey is in [05-customer-journey.md](../../exercise/05-customer-journey.md).
- No parent `ux-system` or architecture note exists. So this run includes its own [`DESIGN.md`](DESIGN.md) with the full token set.
- Style source: one Xtra app screenshot ("My Weekly Schedule"), used only as a style guide. Layout and behavior follow the epic, not the screenshot. Token values are estimated from the image and must be replaced by the official Xtra tokens when available.
- Mobile, single column. Screen text is English; recipe content is Dutch as stored (INV-4).

## Screens and IA

Seven surfaces (full table in [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture)):

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| S-1 Week view | App entry | Show the week, its days and meals | REQ-01, 02, 05, 11, 17, 18 |
| S-2 Choose recipe and add | "Add meal" on a day | List the 11 recipes; + adds one to that day in one step; the recipe name opens S-4 | REQ-03, 04, 06, 07, 10 |
| S-3 Repeat confirmation | + on a repeat | "Add again" or "Cancel" | REQ-08, 09 |
| S-4 Recipe details | A meal row, or a recipe name on S-2 | Read the recipe with its image, pick a day and add it; a repeat on a day opens S-3 | REQ-12, 04, 08 |
| S-5 Meal actions (sheet) | Dots on a meal row | View, move, remove | REQ-14, 15 |
| S-6 Move to day (sheet) | "Move to another day" | Pick a new day | REQ-14 |
| S-7 Remove confirmation | "Remove from plan" | Confirm removal | REQ-15 |

Non-UI: REQ-16 and REQ-17 are task targets measured on S-1 and S-2. INV-1 and INV-3 are data rules for the developer.

Design decision: the week view shows all seven days at once as stacked day cards, not the one-day-at-a-time strip of the Xtra screen. The epic asks for each day with its meals (REQ-01), and the customer must name Tuesday's meal in 30 seconds (REQ-17).

## Flows and journeys

Five named flows with Sofie as protagonist, in [EXPERIENCE.md#key-flows](EXPERIENCE.md#key-flows):

1. First plan: day link, then + on a recipe; a toast confirms. Two taps per meal, so three meals fit well inside three minutes (REQ-16).
2. Find it again after a restart (REQ-11, REQ-17).
3. Repeat a recipe on one day (REQ-08, REQ-09).
4. Read the recipe from the list or from a planned meal, pick a day, add it (REQ-12, REQ-04).
5. Change plans: move, remove, then plan next week (REQ-14, REQ-15, REQ-18).

## States and edge cases

Full matrix in [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns). Highlights:

- Empty week: "Nothing planned" per day, no error (REQ-05).
- Add failed: the fixed text "Problem saving the Meal. Please try again" in a banner on the recipe list; the customer stays there, the week is unchanged (REQ-10, INV-3).
- Date outside the shown week or recipe outside the catalogue: nothing saved, reason shown in the same banner (REQ-06, REQ-07). These are safety nets, because the day comes from the day card.
- Repeat on a day: confirmation first; a double tap on + shows it once (REQ-08).
- Offline and permission states do not apply: the planner is local and has no login.

## Component and visual deltas

No parent system exists, so every component is defined here in [DESIGN.md#components](DESIGN.md#components). Behavior rules are in [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns). Visual character follows Xtra: white bars and cards on a grey page, one teal accent, bold dark titles, 12 px corners.

## Microcopy and accessibility

Copy rules and Do/Don't pairs are in [EXPERIENCE.md#voice-and-tone](EXPERIENCE.md#voice-and-tone). The save failure text is fixed by the epic. The repeat-confirmation text, the date and recipe rejection texts and the remove text are proposals.

The team has not opted in to formal accessibility standards, so only a behavioral floor is set ([EXPERIENCE.md#accessibility-floor](EXPERIENCE.md#accessibility-floor)). One note for the team: white bold text on the Xtra teal button is about 2.9:1 contrast. It matches the Xtra app, and `DESIGN.md` names a darker fill to use if the team opts in.

## Mockups and visual references

| File | What it shows | Linked from |
|---|---|---|
| [mockups/plan-my-week-screens.html](mockups/plan-my-week-screens.html) | 12 styled phone screens: empty week, loading, week with meals, recipe list with + buttons and images, added toast, add failed, repeat confirmation, recipe details from the list (with day picker) and from a planned meal, meal actions, move, remove | [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture) |
| Xtra "My Weekly Schedule" screenshot | Style reference only (provided in the chat, not stored in the repo) | [DESIGN.md](DESIGN.md) |

Recipe details on screen 9 use placeholder ingredient and step lines; the real text comes from the catalogue.

## System impact and deferred

- Impact: the tokens and components in [`DESIGN.md`](DESIGN.md) are the first design tokens in this initiative. Adopt them as the initiative `DESIGN.md` or replace them with the official Xtra tokens.
- Deferred: a "Today" jump button on the week stepper, recipe search, a persons dropdown (dropped, confirmed with the PO), and scaling ingredient amounts (epic non-goals or out of scope).

## Open questions

- **Recipe details from the recipe list (PO, stories S1 and S2).** Added by the UX designer: tapping a recipe name on the list opens the details, and the details (from the list or from a planned meal) have a day picker and "Add to plan". The epic only asks for details of planned meals (REQ-12). Please confirm.
- **Recipe images vs the epic (PO, story S1).** Decision by the UX designer: keep the placeholder. The epic lists "showing recipe images; the catalogue has none" as a non-goal, and the recipe files have no `image` field. `isBasedOn` is a link to a Libelle Lekker recipe page, not an image, and INV-5 forbids following it. The design has an image slot (48 px on planned meals, 64 px on the recipe list and a 150 px image on the recipe details) that shows the placeholder today. If the team wants real images later, the PO must add an `image` field to the catalogue or relax INV-5; the design needs no change.
- **Epic still lists the persons dropdown (PO, story S2).** The UX designer confirmed with the PO that the dropdown is not required, so this design has none. REQ-13 and the S2 coverage in the epic should be updated to match. Yield shows as written (for example "4 personen", "25 stuks").
- **Repeat confirmation wording (PO, story S3).** Proposal: title "Already planned", text "[Recipe] is already planned on [Day]. Add it again?", buttons "Cancel" and "Add again".
- **Move onto a day with the same recipe (PO, story S4).** Proposal: REQ-08 applies; show the same dialog.
- **Remove confirmation (PO, story S4).** The epic does not ask for one. Proposal: keep the dialog; drop it if the team wants fewer taps.
- **Official Xtra tokens (UX designer / Xtra design team).** Values in `DESIGN.md` are estimated from one screenshot.
- **Failed-save test switch (Architect and Developer, story S1).** Already an open question in the epic; the UX shows the failure on S-3.
