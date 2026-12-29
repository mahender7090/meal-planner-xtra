---
title: "US-01 Week view, backend part"
source: "User story US-01 in the requirements workbook (REQ-1.1, REQ-1.2, REQ-1.5; AC-MP-01 to AC-MP-03)"
status: draft
created: "2026-12-29"
references:
  - "initiative-collaborative-meal-planner/Meal Planner - Business Requirements Traceability.xlsx"
  - initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - solution-design-meal-planner/solution-design-meal-planner.md
  - exercise/02-scope-and-requirements.md
  - exercise/03-information-model.md
  - exercise/04-business-rules.md
---

# US-01 Week view, backend part

The IDs in this file are local to this spec. IDs from the PRD and the workbook have the prefix "PRD" or "PO".

## Intent & Invariants

The user app needs one call that returns the seven days of a week with the planned meals of each day. This spec delivers that call, the shared week calculation and the project setup that all later stories use. The screen follows when UX shares the design.

- **INV-1:** The system shall treat a week as an ISO year-week, Monday to Sunday (PRD INV-7, INV-20).
- **INV-2:** The server shall not decide which week is the current week. The device decides (PRD INV-19, design D12).
- **INV-3:** The planning service shall store the `@id` of a recipe and shall not store other recipe data (design K6).
- **INV-4:** The planning service shall keep its data in its own database file, and the data shall survive a restart of the service (design K11, D12).
- **INV-5:** The system shall not change the files in `initiative-store/exercise/`.

**In scope**

- One npm workspace, one start script and one test command.
- A shared package with the week calculation and the types.
- Three processes: the BFF, the planning service and the mocks (identity with the one planner, and the recipe catalogue).

**Out of scope**

- The screen (waits for UX) and the setting for a fixed "today" in the user app.
- Adding a meal through the API (US-03), the messages for an invalid meal (US-04) and a failed save (US-07).
- The buttons for the previous and next week (US-02). The API already accepts any valid week.
- The second simulated user, voting, the shopping list, the basket and the insights.

## Requirements

**Week calculation (shared package)**

- **REQ-01:** WHEN the week calculation receives a moment in time, the week calculation shall return the ISO year-week that contains the date of that moment in Europe/Brussels.
- **REQ-02:** WHEN the week calculation receives a valid year-week, the week calculation shall return its seven dates, Monday first.
- **REQ-03:** IF a year-week does not have the exact form `YYYY-Www` or does not exist in that year, THEN the week calculation shall reject it.

| Input | Result |
|---|---|
| 7 January 2027, 12:00 in Brussels | `2027-W01`, 4 to 10 January |
| 1, 2 and 3 January 2027 | `2026-W53` |
| 3 January 2027, 23:30 UTC (4 January, 00:30 in Brussels) | `2027-W01` |
| `2026-W53` | Accepted, 28 December to 3 January |
| `2027-W53`, `2027-W00`, `2027-W1`, `2027-w01`, `2027W01` | Rejected |

**Week view (BFF, `GET /api/weeks/{week}`)**

- **REQ-04:** WHEN the user app requests a valid week, the BFF shall return exactly seven days, Monday to Sunday, each with its date and its list of planned meals.
- **REQ-05:** WHEN a day has no planned meal, the BFF shall return that day with an empty list.
- **REQ-06:** WHEN a day has planned meals, the BFF shall return the id, the recipe `@id`, the recipe name and the state of each meal, in the order in which the meals were added.
- **REQ-07:** WHEN the user app requests a week that has no plan, the BFF shall return seven empty days and the system shall not create a plan.
- **REQ-08:** The BFF shall read the recipe names from the recipe catalogue at the time of the request.
- **REQ-09:** The BFF shall get the planner from the identity mock and shall not accept a planner from the client.
- **REQ-10:** IF the week is not valid, THEN the BFF shall return status 400 with a clear English message.
- **REQ-11:** IF the planning service or the identity mock is not available, THEN the BFF shall return status 503 with a clear English message.
- **REQ-12:** IF the recipe catalogue is not available, THEN the BFF shall return the week with an empty recipe name for each meal and a flag that says that the names are missing.

**Planning service and mocks**

- **REQ-13:** WHEN a plan with one meal on one day is saved, the planning service shall return that meal on its date, also after a restart of the service (PO AC-MP-03).
- **REQ-14:** The recipe mock shall serve the 11 recipes from `exercise/data/recipes/` and shall not serve the recipe in `pending/`.
- **REQ-15:** Each process shall have a health endpoint.
- **REQ-16:** WHEN a developer runs the start script, the system shall start the three processes on localhost.

## Verification

| Proves | How |
|---|---|
| REQ-01 to REQ-03, INV-1 | Unit tests with the dates in the table above, plus the days on which Brussels changes its clock |
| REQ-04 to REQ-09 | API tests against the BFF with the real planning service, a temporary database file and the real mocks |
| REQ-10 | API tests with each rejected form from the table |
| REQ-11, REQ-12 | API tests in which one process is stopped |
| REQ-13, INV-4 | Save a meal in the storage module, close the service, open it again on the same file, and read the week |
| INV-2 | The planning service and the BFF have no call that returns a current week. Review check |
| INV-3 | Test that reads the stored row and finds only the recipe `@id` |
| REQ-14 | API test on the recipe mock: 11 recipes, and no Christmas buche |
| REQ-15, REQ-16 | Live check: run the start script, call the three health endpoints and request `2027-W01` and `2026-W53` |
| INV-5 | `git status` shows no change in `initiative-store/exercise/` |

PO AC-MP-02 (the planner opens on the current week) is only partly proven here, by REQ-01. The screen must complete the proof.

## Assumptions to confirm

1. Adding a meal through the API waits for US-03. In US-01, only the tests save a meal, directly in the storage module.
2. If the recipe catalogue is not available, the user still sees the week, without the recipe names (REQ-12).
3. To look at an empty week does not create a plan (REQ-07).
4. The folders follow design D15: `backend/`, `bff/` and later `mobile-app/`. The shared package goes in `backend/shared/`.
