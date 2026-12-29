# Brief for Claude Design: error and edge-case messages

Copy everything below the line into Claude Design (claude.ai). Attach `prototype.html` and `error-messages-overview.html` from this folder as references. Save what it returns into `imports/` in this folder, and tell Sally so she can check it against `EXPERIENCE.md`.

---

Design a mobile-first, interactive visual of the **error and edge-case messages** of a weekly meal planner for Xtra customers. The messages are for three screens: **Week view**, **Add a meal** and **Recipe details**.

**Product.** A customer plans which recipe to cook on which day of one ISO week (Monday to Sunday). Screen text is English. Recipe names, categories, yields, ingredients and steps are Dutch and must never be translated or altered. No images, no illustrations of food.

**Style.** Calm, warm and practical. Neutral warm background (#FAF7F2), white cards, dark green primary (#1F6B4A), text #1F2A24. Failures use a soft red panel (#FCEAE8, text #8C1D18), notices use soft amber (#FFF6DD, text #6B4A00). Meal states are chips with icon and word, never colour alone: ✓ Chosen (green), ◔ Proposed (amber), ✎ Suggested (grey, dashed). No Xtra logo or brand marks. Targets at least 44 px, visible focus rings.

**Writing rules.** Every message says what happened, what it means for the plan, and what to do. No status codes or technical words. A failed action never shows the meal as saved, and the last saved plan stays visible.

**Show each message in context** on a 390 px wide phone frame, with a state switcher, for these cases:

Week view
1. Plan service down: "We can't show your plan right now." / "Your saved meals are safe. Please try again in a moment." [Try again]
2. Recipe names missing (amber): "Recipe names can't be loaded right now." / "Your meals are still planned on the right days." [Try again]. Each meal row reads "Recipe name unavailable" and keeps its chip.
3. One recipe left the catalogue: that row reads "Recipe no longer available"; no banner.
4. Invalid week in the address: "We can't open that week." / "Go to this week to see your plan." [Go to this week]
5. Stepping to another week failed: "We couldn't open 28 December – 3 January." / "You are still on 4–10 January." [Try again]

Add a meal
6. Saving failed: "We couldn't save this meal." / "It was not added, and the rest of your week is unchanged. Please try again." [Try again], selection kept.
7. Save not confirmed: "We couldn't confirm that your meal was saved." / "Check your week before you try again." [Back to my week] [Try again]
8. Recipe not in the catalogue: "We couldn't add this meal." / "That recipe is no longer available, so it was not added." [Choose another recipe]
9. Day not in this week: "We couldn't add this meal." / "That day is not in this week, so the meal was not added."
10. Recipe list cannot load: "We can't load the recipes right now." / "Nothing was added to your week." [Try again]
11. Recipe list empty (amber): "There are no recipes to choose from right now." [Back to my week]

Recipe details
12. Catalogue cannot be reached: "We can't load this recipe right now." / "Your meal is still planned on Tuesday 5 January. We just can't show the recipe at the moment." [Try again]
13. Recipe left the catalogue: "This recipe is no longer available." / "Your meal is still planned on Tuesday 5 January." [Back to my week]
14. Meal removed elsewhere: "This meal is no longer in your plan." [Back to my week]
15. Recipe with missing parts: empty sections say "Not provided"; the Source line is hidden.

**Real data to use.** Week 2027-W01, 4 to 10 January 2027, today is Thursday 7 January. Pompoenrisotto met pecorino (Hoofdgerecht, 4 personen) on Tuesday 5; Hindestoofpot met vijgen en chocolade (chosen) and Marmercake met chocoladeglazuur (proposed) on Thursday 7; Rudolfjes (suggested) on Saturday 9.

**Do not invent** new components, colours, extra screens, week-stepping behaviour, voting, or shopping lists. Do not show an error for an empty day: "Nothing planned yet" is normal.

**Return** a clickable prototype plus an exported HTML file, and list any state you had to guess.
