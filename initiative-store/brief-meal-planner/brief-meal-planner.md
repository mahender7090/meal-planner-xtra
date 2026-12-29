---
title: "Product Brief: Xtra Meal Planner (Plan my week)"
template: brief
label: "Product Brief"
version: 1.4.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/research-competitor-meal-planning/research-competitor-meal-planning.md
---

# Product Brief: Xtra Meal Planner (Plan my week)

## Executive summary
Xtra helps customers find recipes, but not decide what to cook on which day. The Meal Planner is a simple weekly view where a customer schedules recipes from Xtra's catalogue on days of a week, then returns later and finds the same meals on the same days. A planned meal opens to its recipe details, read live from the catalogue.

Weekly calendar planning is common among competitors, so it is table stakes rather than an edge. Xtra's edge is that the recipes are its own, so a plan can later connect to Xtra shopping. The size of the problem for Xtra customers is a hypothesis, not a measured fact.

The first release aims to show that planning is useful on its own, before shopping lists or checkout. It is judged on whether customers can plan three meals in three minutes, find them again within 30 seconds, and come back the next week.

## Problem
Finding a recipe answers "What could I cook?", not "What are we eating on Tuesday?" Customers who plan several meals have to remember their choices or keep a separate note ([01-lean-business-case.md](../exercise/01-lean-business-case.md)). Today Xtra gives them no place to turn recipe inspiration into a week they can revisit. This is a hypothesis, not a measured pain: no data on its size for Xtra customers exists yet, and the pilot is what tests it.

## Solution
A weekly planner on Xtra with these behaviours (from the epic, [epic-plan-my-week.md](../epic-plan-my-week/epic-plan-my-week.md)):

- Shows the seven days of the week that contains today, and lets the customer step to the previous or next week.
- Lists the supplied recipes and lets the customer save one on a day of the open week.
- Allows several different meals on one day, but not the same recipe twice on the same day ([decisions](../epic-plan-my-week/business-rule-decisions.md)).
- Keeps the plan, so the customer returns to the same week and sees the same meals.
- Opens a planned meal to its recipe details, read from the catalogue each time and never copied.
- Moving or removing a meal comes second.

## What makes it different
Competitor evidence ([research](../research-competitor-meal-planning/research-competitor-meal-planning.md)):

- **Common ground:** Plan to Eat, Paprika and AnyList all offer a week or month calendar where users schedule recipes by date. This is verified across three publishers. Weekly calendar planning is table stakes, not an edge.
- **Where they differ:** Jow and Albert Heijn lean on generated or suggested menus, and Mealime appears to build a batch of recipes rather than a dated plan. These findings rest on single or snippet-only sources.
- **Edge for Xtra:** the recipes are Xtra's own, so a plan made here can later connect to Xtra shopping. Competitors treat shopping as the payoff of planning (Paprika, Plan to Eat and Jow all link plans to lists or baskets), and Xtra is the one that can close that loop with its own products. The first release stays plain (no mealtimes, no generated menus) and reads recipe details live, so a plan never goes stale. Whether customers value this over competitors is untested.
- **Doing nothing:** customers keep using notes or memory.

## Who it serves
A customer who wants to decide what to cook on several days this week, before the weekly shop, and has not decided every meal yet ([02-scope-and-requirements.md](../exercise/02-scope-and-requirements.md), [05-customer-journey.md](../exercise/05-customer-journey.md)). For the exercise there is one simulated customer, and no further personas or segments are defined.

## Success criteria
Proposed validation targets for the fictional case, not current Xtra results ([epic](../epic-plan-my-week/epic-plan-my-week.md)):

| Measure | Target | How measured |
| --- | --- | --- |
| Participants who schedule three meals on different days within three minutes, without help | at least 8 of 10 | Observed first-use task |
| Participants who reopen the plan and name the meal on a given day within 30 seconds | at least 9 of 10 | Separate retrieval task |
| Pilot participants who plan in week one and also plan the following week | at least 4 of 10 | Two-week pilot; early signal only |

The exercise demonstrates the first two only. The third has no owning story yet.

## Scope
**In v1:** see the week, step between weeks, browse recipes, schedule a recipe on a day, persist the plan, open a planned meal's details. Moving or removing a meal is the next slice, built after the first is verified.

**Out:** recipe authoring, generated plans, recommendations, allergy or nutrition advice, real login, household sharing, shopping lists, checkout, live recipe services, production deployment.

**Rules that bound the build:** weeks are ISO year-weeks (Monday to Sunday), "today" is the device clock in Europe/Brussels, screen text is English and recipe content stays as in the catalogue, and a failed save is never shown as saved.

## Vision
A hope, not a commitment: if planning proves useful on its own, shopping lists built from the plan are the natural next step, since competitors treat the shopping list as the payoff of planning (Paprika, Plan to Eat and Jow). The epic defers this on purpose.

## Open questions
- Is a mealtime (breakfast, lunch, dinner) deliberately out, given most competitors offer it?
- Does the plan sync across devices, or only persist on one device? No competitor page read states this.
- What is the real size of the problem for Xtra customers?
