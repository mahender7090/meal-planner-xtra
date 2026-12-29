---
title: "First three screens: week view, add a meal, recipe details"
source: "UX design ux-week-add-details/ (prototype v4) for US-01, US-02, US-03, US-04, US-05, US-06, US-07 and US-08"
status: approved
created: "2026-12-29"
references:
  - initiative-collaborative-meal-planner/ux-week-add-details/prototype-v4.html
  - initiative-collaborative-meal-planner/ux-week-add-details/DESIGN.md
  - initiative-collaborative-meal-planner/ux-week-add-details/UX-SOLUTIONS.md
  - initiative-collaborative-meal-planner/pm-answers-to-architect-questions.md
  - solution-design-meal-planner/solution-design-meal-planner.md
---

# First three screens: week view, add a meal, recipe details

The IDs in this file are local to this spec. The look and the texts come from prototype v4.

## Intent & Invariants

The planner can use the meal planner in the browser: see a week, add a meal, and open the recipe of a meal.

- **INV-1:** The screens shall show a meal as saved only after the backend confirms it (US-07).
- **INV-2:** Screen text is in English. Recipe text stays in Dutch, exactly as in the catalogue.
- **INV-3:** The user app shall call only the BFF.
- **INV-4:** The source of a recipe is only text. The app never opens it.

**Out of scope**

- Moving, removing and choosing a meal, because they have no design yet.
- The choice "Add as: Chosen or Proposed". The PM decided to hide it in the first version, so a new meal is always chosen.
- The parts of the prototype that do nothing: the tab bar, "History", "Plan options" and the back arrow in the header.

## Requirements

**Week view**

- **REQ-01:** WHEN the app opens, it shall show the week of today and select today. Today comes from the clock of the device, in the time zone Europe/Brussels.
- **REQ-02:** The app shall show seven days, Monday to Sunday. The selected day shall show Breakfast, Lunch and Dinner, each with its meals. Each meal shall show its Dutch name, its course and its state.
- **REQ-03:** WHEN the user presses the arrow for the previous or the next week, the app shall show that week. IF that fails, THEN the app shall stay on the current week and say so.
- **REQ-04:** IF the plan is not available, or IF only the recipe names are missing, THEN the app shall show the message of the design for that case, with "Try again".

**Add a meal**

- **REQ-05:** The user shall pick a recipe from the list, which can be filtered by course, then a day of the open week, and then a meal time. The day and the meal time from which the user came are already selected.
- **REQ-06:** WHEN the backend confirms the meal, the app shall close the sheet, show the meal in the week and show a short confirmation.
- **REQ-07:** IF the same recipe is already in that meal time of that day, THEN the app shall say so and the add button shall be off.
- **REQ-08:** IF the backend does not save the meal, THEN the app shall say so, keep the choices of the user and offer "Try again". IF it is not certain that the meal is saved, THEN the app shall say that the user must check the week. A second attempt shall use the same meal id, so it never makes a second meal.

**Recipe details**

- **REQ-09:** WHEN the user opens a meal, the app shall show the day, the meal time, the state, the course, the portions, the ingredients, the preparation steps and the source.
- **REQ-10:** IF the recipe is not available, or is not in the catalogue, THEN the app shall say so, and that the meal is still planned.

**All screens**

- **REQ-11:** The app shall work on a phone and on a desktop, as in the design, and with the keyboard.
- **REQ-12:** `npm start` shall start everything. The user opens one address: `http://localhost:3003`.

## Design

- **App:** React with Vite in `mobile-app/`, as in design D15. The colours, sizes and class names come from the prototype.
- **Backend, two small additions:** the recipe list also gives the portions (`yield`), and each meal in the week view also gives its course (`category`).
- **Start:** `npm start` first builds the app. The BFF then serves the built files (design D14).
- **New packages:** `react`, `react-dom`, `vite`, `@vitejs/plugin-react` and `@fastify/static`, and for the tests `jsdom` and `@testing-library/react`.

## Verification

| Proves | How |
|---|---|
| REQ-01 to REQ-10, INV-1 | Tests of the app in a simulated browser, with a simulated BFF, also for each failure |
| Backend additions, REQ-12 | API tests |
| REQ-11, INV-2, and everything together | Live check in a real browser, at phone and desktop size: add a meal, reload, open the recipe, and stop the backend |
| INV-3, INV-4 | Code review |

## After the build

- The status "Blocked" of the test cases changes only after somebody runs the test scripts on the screens.
