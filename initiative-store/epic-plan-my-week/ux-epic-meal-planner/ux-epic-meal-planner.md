---
title: "Meal Planner — Epic UX Design"
template: ux-epic
label: "Epic UX Design"
version: 1.1.0
category: ux-product
status: final
created: 2026-12-29
updated: 2026-12-29
sources:
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/exercise/05-customer-journey.md
companions: [EXPERIENCE.md, DESIGN.md]
---

# Meal Planner — Epic UX Design

Design for the epic "Customers plan what to cook this week and find it again": Story 1 (plan a meal and find it again) and Story 2 (change my mind: move and remove). Direction chosen: **B, recipe-first**, in the Xtra look. Mobile first. A native app for iOS and Android, built with React Native. Tablets get a wider layout. No web or PWA version. Author: Sally (UX Designer), team peddler.

## Table of Contents

- [Context and inherited system](#context-and-inherited-system)
- [Screens and IA](#screens-and-ia)
- [Flows and journeys](#flows-and-journeys)
- [States and edge cases](#states-and-edge-cases)
- [Component and visual deltas](#component-and-visual-deltas)
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references)
- [Requirement coverage check](#requirement-coverage-check)
- [Recipe data check](#recipe-data-check)
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited system

- Epic: [epic-plan-my-week.md](../epic-plan-my-week.md). Story: [story-plan-a-meal-and-find-it-again.md](../tickets/story-plan-a-meal-and-find-it-again.md). Rules: [business-rule-decisions.md](../business-rule-decisions.md).
- Decisions made by the UX team on 2026-12-29: (1) recipe photos are included (accepted by Sofia); (1b) after Save the app returns to the Week screen; (2) a meal can move to a different week; (3) Remove asks for confirmation and also offers Undo; (4) the product is a native app for iOS and Android (React Native), not a web app or PWA. Sofia is informed.
- No parent design system or `ux-system` exists. This run includes its own [DESIGN.md](DESIGN.md) (tokens, components, motion) and [EXPERIENCE.md](EXPERIENCE.md) (screens, states, flows).
- No PRD or architecture note exists yet. Winston (architecture) decides the build tooling and storage.
- Visual reference: the Xtra app listing on Google Play. The logo is the app icon, stored in [assets/xtra-logo.webp](assets/xtra-logo.webp). Colours are eyeballed, not official.

## Screens and IA

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Week | App open | See the week, move between weeks, see planned meals | REQ-01, 02, 07, 08, 12 |
| Add a meal | Button or suggested card on Week | Choose a day and a recipe, save | REQ-03, 04, 05, 06, 09, 10, 11, 13 |
| Recipe details | Planned meal on Week | Read the recipe from the catalogue | REQ-14 |
| Move meal | Move button on a planned meal | Move one meal to any day in any week | REQ-15, 17 |
| Remove confirmation | Remove button on a planned meal | Confirm removing one meal | REQ-16 |

Full detail: [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture).

## Flows and journeys

- **Plan three meals** (OKR-1): open week, pick day, pick recipe, save, repeat. See [Flow 1](EXPERIENCE.md#flow-1--plan-three-meals-okr-1).
- **Find it again** (OKR-2): reopen, tap the day, open the meal. See [Flow 2](EXPERIENCE.md#flow-2--find-it-again-okr-2).
- **Look at another week:** [Flow 3](EXPERIENCE.md#flow-3--look-at-another-week).
- **Change my mind** (Story 2): move a meal, remove a meal, invalid move. See [Flow 4](EXPERIENCE.md#flow-4--change-my-mind-story-2).

## States and edge cases

Cold load, empty day, empty week, duplicate, date outside week, recipe not in catalogue, failed save, moved, removed, invalid move, failed move, recipe details unavailable, photo failed, offline. Rules and exact message text: [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns).

## Component and visual deltas

All components are new. Behaviour: [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns). Visuals and tokens: [DESIGN.md](DESIGN.md). Choose-a-recipe animation: [DESIGN.md#motion](DESIGN.md#motion).

## Microcopy and accessibility

Device review: [EXPERIENCE.md#device-support](EXPERIENCE.md#device-support). iOS and Android differences: [EXPERIENCE.md#ios-and-android](EXPERIENCE.md#ios-and-android). Do and don't wording: [EXPERIENCE.md#voice-and-tone](EXPERIENCE.md#voice-and-tone). Accessibility floor: [EXPERIENCE.md#accessibility-floor](EXPERIENCE.md#accessibility-floor). [ASSUMPTION: No Xtra accessibility standard is known. The floor covers tap size, labels, announcements, keyboard and reduced motion.]

## Mockups and visual references

| Item | File | Linked from |
|---|---|---|
| Clickable web preview of the native app: phone and tablet, iOS and Android variants, planned/empty/can't-save/storage-fails states, Week, Add a meal, Recipe details, Move meal, Remove confirmation, selection animation | [mockups/meal-planner-xtra.html](mockups/meal-planner-xtra.html) | [IA](EXPERIENCE.md#information-architecture), [Key flows](EXPERIENCE.md#key-flows) |
| Three early directions (A agenda, B recipe-first, C week grid) | [.working/directions.html](.working/directions.html) | This page |
| Xtra logo | [assets/xtra-logo.webp](assets/xtra-logo.webp) | [DESIGN.md](DESIGN.md#brand--style) |

The prototype is a web page that shows the look and behaviour. It is not React Native code; [EXPERIENCE.md#react-native-implementation-notes](EXPERIENCE.md#react-native-implementation-notes) says how each part maps to React Native components (screens, navigation, building blocks and a theme). The prototype needs an internet connection to show the recipe photos (they load from Libelle Lekker's site). Open it from a local web address, not straight from disk. The spine ([EXPERIENCE.md](EXPERIENCE.md)) wins over the prototype if they differ. The prototype shows the "photo failed" tile. It does not yet show the "Cold load" skeleton or the failure message for a real storage failure (save, move or remove). Use "Reset plan" in the top bar to restore the sample week after trying move, remove and undo. The week switcher works; weeks other than the sample week start empty.

## Requirement coverage check

Reviewed 2026-12-29 against the epic (REQ-01 to REQ-17) and the exercise brief (R1 to R5, working assumptions, business rules BR1 to BR6). Every requirement maps to a screen, a state or a flow in [EXPERIENCE.md#requirement-coverage](EXPERIENCE.md#requirement-coverage). One gap was found and closed: REQ-01 asks to show the meals planned on each day, and day tabs only showed counts. A "This week at a glance" list now shows every meal name. Expected behaviour the requirements do not mention is recorded as assumptions A1 to A20 in [EXPERIENCE.md#design-assumptions-for-unlisted-behaviour](EXPERIENCE.md#design-assumptions-for-unlisted-behaviour).

## Recipe data check

Checked 2026-12-29 against `initiative-store/exercise/data/recipes/`:

- All 11 recipes in the folder are in the design, and the Christmas buche in `pending/` is not (REQ-03).
- Name, category, yield, ingredients, preparation steps, `@id` and source link in the prototype match the recipe files exactly, field by field (0 differences). The prototype copy is generated from the files. If a recipe file changes, the prototype copy must be generated again.
- **Photos do not come from the data folder.** The recipe files have no image field. Each photo in the prototype is the picture published on the recipe's source page (the `isBasedOn` link), and I checked by eye that all 11 match their recipe.
- **Weeks do not come from the data folder.** The recipe files have no dates or weeks. The sample week (4 to 10 Jan 2027, week 2027-W01) and the sample meals come from the worked examples in [business-rule-decisions.md](../business-rule-decisions.md). All 11 recipes can be planned in any week through the Add a meal list.

## System impact and deferred

- None for a parent system, because none exists.
- Deferred: official Xtra tokens (replace eyeballed values).

## Open questions

- **Recipe photos: sources and rights.** Photos are decided (included). Owner: Sofia (Product Owner) and Winston. The catalogue has no image field. Needs: the photo files, a mapping that does not change the catalogue (INV-2), and confirmation that Xtra may use Libelle Lekker's images. The story ticket and requirements REQ-03 and REQ-14 do not yet mention photos. Sofia decides whether to add a requirement.
- **Official Xtra brand tokens.** Owner: whoever holds the Xtra brand kit. Needed before build to replace eyeballed colours.
- **Stack: React Native.** Owner: Winston. The UX team decided on a native app for iOS and Android. See [EXPERIENCE.md#react-native-implementation-notes](EXPERIENCE.md#react-native-implementation-notes). Winston chooses the build tooling, storage library and photo bundling.
- **Wording in the brief and tickets assumes a browser.** Owner: Sofia. REQ-12 says "browser or app", the story check says "same address" and "normal window", and the exercise assumes a locked-down laptop where installs may be blocked. For a native app these should read "fully close the app and open it again", and the team needs a way to run the app (a simulator or test phones).
- **Design assumptions A1 to A20.** Owner: Sofia, with Winston for A8, A9 and A11. Confirm or change before Story 1 is refined.
- **After Save (resolved 2026-12-29):** the app returns to the Week screen with the new card highlighted. Sofia to confirm; the brief's journey ends with "show updated week".

