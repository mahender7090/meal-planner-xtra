---
title: 'Recon: Competitor meal planning apps'
topic: 'Competitor meal planning apps'
sources: ["web"]
ask: 'How do competitors handle weekly meal planning, for the epic "Customers plan what to cook this week and find it again"?'
status: complete
validation: normal
claims:
  unverified: 12
  verified: 3
created: '2026-12-29'
updated: '2026-12-29'
---

# Recon: Competitor meal planning apps

## Questions

1. How do competitors present the weekly plan?
2. How do they schedule a recipe onto a day?
3. How do users return to and edit a plan?
4. How does planning link to shopping lists (noted only; out of scope for the epic)?
5. What do users say about these flows?

Evidence base: vendor help pages for Plan to Eat, Paprika and AnyList, read in full. Jow was read in part. Samsung Food, Albert Heijn, MyColruyt and Mealime are covered only by search snippets (Mealime's help pages failed to load). Facts are vendor-documented unless marked "inference".

## 1. Weekly plan presentation

- Plan to Eat's website offers Week and Month views [2]. Paprika offers Day, Week and Month [4]. AnyList uses a Calendar view inside its Meal Plan tab [5]. This calendar pattern appears across three independent publishers (confidence: high).
- Samsung Food moved its phone planner from calendar to list view in v5.17.1, with an option to switch back [8] (confidence: medium, store listing snippet only).
- Jow is menu-first rather than calendar-first. It proposes a weekly menu (default five meals) that the user edits [7]. Mealime builds a batch of recipes rather than a clearly dated calendar [13] (confidence: low, snippet only).
- Albert Heijn builds a 7-day weekmenu from preferences [10]. MyColruyt covers inspiration, recipes and lists, and no weekly planner turned up [11] (confidence: low for both).
- How users step between weeks is not stated on the Plan to Eat pages read [2].

## 2. Scheduling a recipe onto a day

- From a recipe: Plan to Eat app (Plan, then date and mealtime) [1], Paprika (Add Meal wizard: item type, date, meal type) [4], AnyList (Add to Calendar) [5], Samsung Family Hub (calendar icon, pick day, Set a plan) [9].
- From the planner: Plan to Eat (tap + on a date, pick several recipes, assign mealtimes) [1], AnyList (pick a date, tap +) [5].
- Drag and drop: Plan to Eat website [2][3], and Paprika on iPad [4].
- Several meals on one day are supported (Plan to Eat [2]) or implied (Paprika, meals sorted by meal type [4]).
- Not stated by any vendor page read: whether the same recipe can be planned twice on the same day [1][2][4][5].
- Most competitors add a mealtime (breakfast, lunch, dinner, snacks) that the epic does not require (inference).

## 3. Returning to and editing a plan

- Move: drag to another day (Plan to Eat [3], AnyList [6]) or Copy/Move to a chosen date (Paprika [4]). AnyList also offers a date picker on the details screen and a copy modifier [6].
- Remove: swipe left, Delete (Paprika [4]). Bulk copy, move, swap and delete by date range (Plan to Eat [2]). Single-item removal is not stated on the Plan to Eat pages read.
- Cross-device persistence and sync are not stated on the pages read for Plan to Eat, Paprika meals, AnyList or Jow [1][2][4][5][7]. Jow says its cart is saved and retrievable on the next connection [7]. Persistence is the core of the epic's second key result, so this is the largest gap.

## 4. Link to shopping lists (noted only)

- Paprika offers "Add to Grocery List" for selected meals [4]. Plan to Eat adds planned ingredient items to the shopping list [2]. Jow fills a store basket from the weekly menu [7].
- Recommendation is a first-class entry point for Jow (suggested weekly menu [7]), Samsung Family Hub (Add surprise meal [9]) and Albert Heijn (preference-based weekmenu [10]).
- Inference: competitors treat shopping as the payoff of planning, which fits the epic's decision to defer it.

## 5. User sentiment

- Evidence is thin. One review of a menu-planner app reports menus lost after updates twice [12] (confidence: low; one reviewer, aggregator source).
- Inference only: lost plans and the Samsung layout reversal [8] suggest that retrieval and stability of the plan matter to users. Nothing here is a measured finding.

## Cross-question findings

- Table stakes seen across competitors: a calendar by week, scheduling from a recipe, several meals per day, and move or delete.
- Likely differentiators for Xtra (inference): the plan reads recipe details live from the catalogue (INV-1), and a simple customer-first flow without mealtimes.

## Open questions

- Does Mealime let users assign recipes to dates?
- Can Albert Heijn customers assign saved recipes to specific days?
- Do Plan to Eat, Paprika and AnyList sync meal plans across devices, and how is a failed save shown?
- Do any of these apps block planning the same recipe twice on one day?
- What do recent App Store and Google Play reviews say about losing or finding a plan?
- Does Delhaize or Colruyt (beyond MyColruyt) offer a weekly planner?

## Source appendix

| [n] | supports | publisher | pub date | accessed | confidence |
| --- | --- | --- | --- | --- | --- |
| [1] | Q2 | [Plan to Eat app guide](https://learn.plantoeat.com/help/adding-recipes-to-your-meal-plan) | 2026-10-05 | 2026-12-29 | medium |
| [2] | Q1, Q2, Q3, Q4 | [Plan to Eat website guide](https://learn.plantoeat.com/doc/getting-started-using-the-meal-planner) | 2025-11-13 | 2026-12-29 | medium |
| [3] | Q2, Q3 | [Plan to Eat drag guide](https://learn.plantoeat.com/doc/drag-recipes-onto-the-planner) | 2025-10-22 | 2026-12-29 | medium |
| [4] | Q1, Q2, Q3, Q4 | [Paprika 4 iOS guide](https://www.paprikaapp.com/help/v4/ios/meals/) | undated | 2026-12-29 | medium |
| [5] | Q1, Q2 | [AnyList help](https://help.anylist.com/articles/meal-planning-calendar-add-recipe) | undated | 2026-12-29 | medium |
| [6] | Q3 | [AnyList help](https://help.anylist.com/articles/meal-planning-calendar-move-recipe) | undated | 2026-12-29 | medium |
| [7] | Q1, Q4 | [Jow](https://jow.com/pages/legal-information/jow-how-does-it-work) | undated | 2026-12-29 | medium |
| [8] | Q1 | [Samsung Food App Store listing](https://apps.apple.com/gb/app/id1133637674) | undated | 2026-12-29 | medium |
| [9] | Q2, Q4 | [Samsung support](https://www.samsung.com/us/support/answer/ANS10006833/) | undated | 2026-12-29 | low |
| [10] | Q1 | [Albert Heijn](https://www.ah.nl/over-ah/app/mijn-ah-assistent) | undated | 2026-12-29 | low |
| [11] | Q1 | [In The Pocket, MyColruyt](https://www.inthepocket.com/work/mycolruyt) | undated | 2026-12-29 | low |
| [12] | Q5 | [JustUseApp reviews](https://justuseapp.com/en/app/1488928247/menu-planner-meal-plan/reviews) | undated | 2026-12-29 | low |
| [13] | Q1 | [Mealime support](https://support.mealime.com/article/151-getting-started-guide) | undated | 2026-12-29 | low |
