# Scope note: meal slots in the planner

**From:** Fien Denblinden, UX Designer, team santa
**For:** Product Manager, Product Owner (cc analyst, architect)
**Date:** 2026-12-29
**Status:** Proposal, needs a decision before the first slice is built
**Prototypes:** `ux/meal-slots-prototype.html` (v1, interactive mobile day view in the Xtra app style) and `ux/meal-slots-prototype-v2.html` (v2, same view with an illustrated empty state on days without meals and one call to action). Open them in a browser. No desktop view.

## 1. The request

The team wants to plan meals by time of day, not only by date. Proposed slots, in fixed order:

1. Breakfast
2. Morning snack
3. Lunch
4. Afternoon snack
5. Dinner

The product is meant for normal weeks as well as festive days. The supplied catalogue today only contains festive recipes (Hapje, Voorgerecht, Hoofdgerecht, Dessert).

## 2. Why this is a scope change

The exercise brief plans per date only. `02-scope-and-requirements.md` and `03-information-model.md` define a planned meal as "one recipe on one date". No file mentions meal times or slots (searched on 2026-12-29). Adding slots changes R1, R2, R3 and R5, the information model and business rules BR4 and BR5. It needs PM and PO approval.

## 3. Proposal

| Topic | Proposal |
|---|---|
| Slots | The five above. Fixed order, English labels. No times of day, because the brief has no time model. |
| Snack slots | Collapsed by default. A day shows Breakfast, Lunch and Dinner. Snacks appear when filled, or via a single "Add snack" row. This keeps the week readable and protects KR1 (3 meals in 3 minutes). |
| Evening snack | Not in the first slice. The slot is a separate field, so it can be added later without remodelling. |
| Several recipes per slot | Allowed. A festive dinner has four courses. Recipes in a slot are sorted Hapje, Voorgerecht, Hoofdgerecht, Dessert, with the course shown as a small label. This matches the PRD (INV-13, several meals per day). |
| Recipe choice | Any recipe can go in any slot. No filter on course, since a filter would be a hidden rule. |
| Information model | A planned meal gains a slot field next to its date and recipe `@id`. Nothing else is copied into the plan (storing is not showing). |

## 4. Evidence and its limits

The research is general market evidence, not Xtra customer data. It does not prove that Xtra customers want these slots.

- Planner apps usually default to breakfast, lunch, dinner and snack: [Skylight](https://skylight.zendesk.com/hc/en-us/articles/41418036777371), [FatSecret](https://www.fatsecret.com/fatsecret-app-help/getting-started-with-premium/how-to-set-up-custom-meals). Some use five slots with a morning and an afternoon snack: [Meal Planning (iOS)](https://apps.apple.com/us/app/id1448126488). [MyNetDiary](https://www.mynetdiary.com/help/logging-food/how-to-customize-meal-types) allows custom slots. [Mealime](https://support.mealime.com/article/99-do-you-offer-breakfast-lunch-snack-or-dessert-options) launched dinner-only. No app I found defaults to six slots.
- Belgium: a [VLAM survey](https://www.vlaanderen.be/vlam/press/van-fruit-tot-wafel-deze-tussendoortjes-eten-belgen-het-vaakst) says 43% of Belgians eat a snack in the morning on an average day and 62% in the afternoon and evening combined. VLAM is a marketing body, and afternoon and evening are not separated.
- A Nutella-linked [breakfast survey](https://www.slideshare.net/slideshow/nutella-results-belgianbreakfastsurveydef/14288521) rates breakfast very important for 75% of respondents, dinner 70%, lunch 59% and snacks 28%. It is a campaign sample, so it is only a weak signal.
- [Sciensano's national food consumption survey 2022-2023](https://www.sciensano.be/en/results-food-consumption-survey-2022-2023/food-habits/breakfast-frequency) is the best official source. I did not open its tables, so no figures from it are used here.
- US data on snacking ([NCBI](https://ncbi.nlm.nih.gov/books/NBK589773)) is not used for the Belgian case.

## 5. Impact

| Area | Effect |
|---|---|
| Requirements | R1: the week view shows slots. R2: adding a meal includes choosing a slot (default: Dinner). R3, R5: the slot is saved and shown. R4 (move and remove) gains "move to another slot", still outside the first slice. |
| Business rules | BR4 and BR5 need rewording ("same recipe on different dates" and "shows on the saved date" now also cover the slot). Questions 1 to 4 in `04-business-rules.md` (several meals per day, same recipe twice, double save) must be answered per slot. |
| Data model | One extra field on the planned meal. Architect to confirm storage and an ordering rule. |
| KR1 and KR2 | More choices per add flow. Test that three meals on three days can still be planned within three minutes, unaided. |
| Catalogue | No breakfast, lunch or snack recipes exist. Demos will mostly fill Dinner, with a Hapje or Dessert as snack. Breakfast and Lunch only become useful when the catalogue grows. |

## 6. Decisions needed

| # | Decision | Suggested owner | My proposal |
|---|---|---|---|
| D1 | Are slots in scope, and for the first slice or later? | PM and PO | In scope, first slice shows the five slots. |
| D2 | Is the product for normal weeks as well as festive days? | PM | Yes (stated by the team). Please confirm in the PRD. |
| D3 | May a slot hold several recipes? | PM and analyst | Yes, sorted by course. |
| D4 | Same recipe twice in the same slot: allowed? What does a double click on Save store? | Analyst, PO decides | Open. The prototype warns and lets the user add it again. Needs one agreed answer with a worked example. |
| D5 | Does a course filter or suggestion apply per slot? | PM | No filter in the first slice. |
| D6 | Is an evening snack wanted later? | PM | Later, based on pilot feedback. |

## 7. How to check it with customers

Run a short task test with 5 to 10 people on the prototype. Use KR1 and KR2 as the measures: plan three meals on three different days within three minutes without help, then find what is planned on a given day within 30 seconds. Also watch whether people look for the hidden snack slots and whether the empty slots confuse them.

## 8. Not covered

Moving and removing meals (R4), times of day, an evening snack, nutrition or allergy advice, and any recommendation by slot.
