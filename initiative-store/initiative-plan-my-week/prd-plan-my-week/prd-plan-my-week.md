---
title: "Plan my week: Initiative PRD"
template: prd
label: "Initiative PRD"
version: 1.5.0
description: "Outcomes, guardrails and the epic map for work with several capabilities."
agents: [bmad-agent-pm]
forbid_id_prefixes: [FR, REQ]
status: draft
created: "2026-12-29"
updated: "2026-12-29"
view: offer
mode: freeform
sources:
  - initiative-store/initiative-plan-my-week/initiative-plan-my-week.md
  - initiative-store/initiative-plan-my-week/open-questions-by-role.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md
  - initiative-store/initiative-plan-my-week/tickets/epic-change-my-plans/epic-change-my-plans.md
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
---

# Plan my week: Initiative PRD

## Table of Contents

- [Problem and users](#problem-and-users)
- [OKRs](#okrs)
- [Scope and non-goals](#scope-and-non-goals)
- [Invariants](#invariants)
- [Shared nouns and seams](#shared-nouns-and-seams)
- [Journeys](#journeys)
- [Capabilities Matrix](#capabilities-matrix)
- [Epic map](#epic-map)
- [Deferred decisions and risks](#deferred-decisions-and-risks)

## Problem and users
<!-- open -->

Reads the five exercise files and the [initiative ticket](../initiative-plan-my-week.md). This is a new feature on top of an existing recipe catalogue.

**Problem.** A recipe answers "What could I cook?" It does not answer "What are we eating on Tuesday?" Customers who plan several meals must remember their choices or keep a separate note. Xtra gives them no reason to come back before the shopping trip.

**What this is.** A weekly view where a customer schedules catalogue recipes on days, returns to the same week later, opens a planned meal to read its recipe, and changes their mind.

**Why it matters.** It proves that planning is useful on its own, without shopping lists or checkout. The first release tests one hypothesis: customers can plan without help, find the plan again, and plan another week.

**Who it serves.** One simulated Xtra customer who wants to decide what to cook on a few days before the weekly shop. They have not decided every meal yet. [ASSUMPTION: no real customer segment is named in the sources, so none is described here.]

**Non-users.** Households that share a plan, customers who want generated plans or shopping lists. All are out of scope (see Scope and non-goals).

## OKRs

**Objective.** Make it easy for customers to decide what to cook this week and find those decisions again.

The Good bands are the brief's targets. They are proposed validation targets for the fictional case, not current Xtra results. The brief gives one target per key result; the Passable and Excellent bands were proposed by the PM and confirmed by the user on 2026-12-29.

| ID | Measure | Today | Passable | Good | Excellent | How measured | Epics |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 **First plan, unaided** | Participants who schedule three meals on different days within three minutes, without help | None | 6 of 10 | At least 8 of 10 | 10 of 10 | Observe a first-use task from the weekly view; count completions within the time limit | E01 |
| OKR-2 **Find it again** | Participants who reopen the plan and name what is scheduled for a given day within 30 seconds | None | 7 of 10 | At least 9 of 10 | 10 of 10 | Separate retrieval task after closing the planner | E01 |
| OKR-3 **Plan a second week** | Pilot participants who plan a meal in week one and also plan one for the following week | None | 2 of 10 | At least 4 of 10 | 6 of 10 | Count repeat planners over a two-week pilot; early signal, not proof of adoption | E01, E02 (supports) |

**Counter-metrics.** None. The user decided on 2026-12-29 that none is needed. INV-5 already guards against lost or misplaced meals.

**Note on proof.** The exercise demonstrates the behaviour behind OKR-1 and OKR-2. It does not validate the targets or measure repeat use (OKR-3). The team explains how it would test the hypothesis with customers.

## Scope and non-goals
<!-- open -->

**In now**

- See a week, Monday to Sunday, and step to the previous or next week.
- Browse the 11 supplied recipes and schedule one on a day, several meals per day allowed.
- Keep the plan across a full restart of the browser or app.
- Open a planned meal and read its recipe (name, category, yield, ingredients, steps).
- Move or remove a planned meal (second epic, built after the first is verified).

**Later** [ASSUMPTION: none of these has a named trigger in the sources.]

- Shopping list from the plan. Would come in when planning is proven useful on its own.

**Never (this initiative)**

- Recipe authoring, generated meal plans, recommendations, allergy or nutrition advice.
- Real login, household sharing, checkout, live recipe services, production deployment.
- Recipe images (the catalogue has none) and following or fetching a recipe's `isBasedOn` link. Showing it as text is allowed.
- Bulk edits, undo history, copying a week.

**Size of the first release.** Two epics, one capability family. The first epic carries the riskiest path (save, persist, retrieve, show from the catalogue). The second waits until the first is verified. This looks small enough to finish and test fully.

## Invariants
<!-- open -->

Every epic obeys these. INV-1 to INV-6 restate the brief's business rules BR1 to BR6 in order. INV-7 comes from the information model. INV-8 is a decision of 2026-12-29.

- **INV-1 — Week bounds (BR1):** The planner shall run a week from Monday to Sunday and accept a meal only on a date inside the week it is added to.
- **INV-2 — Catalogue only (BR2):** IF a selected recipe is not in the supplied catalogue, THEN the planner shall not save the meal and shall tell the customer what happened.
- **INV-3 — Empty days (BR3):** The planner shall treat a day with no planned meal as valid.
- **INV-4 — Own identity (BR4):** The planner shall give each planned meal its own identity, including when the same recipe is planned on different dates.
- **INV-5 — Honest saving (BR5):** IF saving a meal fails, THEN the planner shall not show it as saved and shall leave the last saved plan intact.
- **INV-6 — Isolated change (BR6):** WHEN a planned meal is moved or removed, the planner shall change only that entry and shall not edit the recipe or any other planned meal.
- **INV-7 — Recipe by reference:** The planner shall store only the recipe `@id` with a planned meal and shall read name, category, yield, ingredients and preparation steps from the catalogue each time they are shown.
- **INV-8 — No duplicate on a day:** IF a request would plan a recipe on a date that already holds that recipe, THEN the planner shall add no second entry and shall show the customer a message that the recipe is already planned for that day.

## Shared nouns and seams
<!-- open -->

| Noun | What it is | States | Record held by |
| --- | --- | --- | --- |
| Meal plan | One customer's plan for one ISO week (Monday to Sunday). Can be empty. | Empty, has meals | The planner's local storage |
| Planned meal | One decision to cook one recipe on one date. Has its own identity, a date and a recipe `@id`. | Planned; moved; removed | The planner's local storage |
| Recipe | A reusable catalogue item. Has `@id`, name, category, yield, ingredients, steps. | Read-only | The supplied catalogue (`data/recipes/`) |
| Week | An ISO year-week. Dates 1 to 3 January 2027 belong to 2026-W53. | Past, current, future | Derived from the device clock (Europe/Brussels) |

```mermaid
erDiagram
    MEAL_PLAN ||--o{ PLANNED_MEAL : contains
    PLANNED_MEAL }o--|| RECIPE : "refers to by @id"
```

**Seams**

| System | What crosses | Owner of the other side |
| --- | --- | --- |
| Recipe catalogue (`data/recipes/*.recipe.jsonld`, 11 recipes) | Recipe `@id`, name and details, read only | Supplied fixture. No epic edits it. `data/pending/` is not part of it. |
| Device clock (Europe/Brussels) | "Today", which sets the week the planner opens on | The device |
| Browser or app local storage | Saved planned meals, kept across a full restart in a normal window | The team (undecided, see OQ-2) |

## Journeys
<!-- open -->

**UJ-1 — Decide what to cook this week.** A customer wants to choose a few meals before the weekly shop and has not decided every one. They open the planner and leave with a plan they can come back to.

```mermaid
flowchart LR
    A[See the week] --> B[Choose a recipe]
    B --> C[Pick a date]
    C --> D[Save]
    D --> E[Open a planned meal]
    E --> F[Return later]
    F --> G[Change plans]
    A:::e01
    B:::e01
    C:::e01
    D:::e01
    E:::e01
    F:::e01
    G:::e02
    classDef e01 fill:#dbeafe,stroke:#1e40af
    classDef e02 fill:#fde68a,stroke:#92400e
```

| Step | Carried by |
| --- | --- |
| See the week and what is planned | E01 |
| Choose a recipe, pick a date, save | E01 |
| Open a planned meal and read its recipe | E01 |
| Return later and find the same meals on the same days | E01 |
| Move or remove a meal | E02 |

If a date or recipe is invalid, or the save fails, the customer sees a clear message and the last saved plan stays intact (INV-1, INV-2, INV-5).

## Capabilities Matrix
<!-- open -->

[ASSUMPTION: CAP-1 to CAP-5 reuse the brief's R1 to R5 in order, so the ticket's ids stay traceable.]

| ID | Capability | Owning Epics | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 (R1) | See the days of a selected week and what is planned on each day | E01 | OKR-1, OKR-2 |
| CAP-2 (R2) | Browse the supplied recipes and schedule one on a day in that week | E01 | OKR-1 |
| CAP-3 (R3) | Leave the planner, return to the same week and see saved meals on the correct days | E01 | OKR-2, OKR-3 |
| CAP-4 (R4) | Move or remove a planned meal without changing the recipe | E02 | OKR-3 |
| CAP-5 (R5) | Open a planned meal and see its recipe details | E01 | OKR-1, OKR-2 |

## Epic map
<!-- open -->

### E01: Customers plan meals on a week and find them again
- Owns: CAP-1, CAP-2, CAP-3, CAP-5.
- Delivers: a customer schedules recipes on days of a chosen week, finds them on the same days after a restart, and reads each recipe.
- Done when: a customer schedules a recipe, restarts the browser or app, reopens the week and sees the meal on that date, and opens it to see the catalogue's details with nothing copied into the plan.
- Moves: OKR-1, OKR-2, OKR-3.
- Needs: nothing from another epic. Ticket: [epic-plan-meals-on-a-week](../tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md).

Saved for this epic:
- Story 1 is not a bare tracer. It includes several meals per day, the duplicate rule and message, the same recipe on different dates, and invalid or failed saves.
- R5 stays in E01 because opening a meal needs a saved meal.
- If a planned meal's recipe cannot be found when opened, tell the customer and leave the meal unchanged. (The user added this on 2026-12-29.)
- The planner opens on the week that contains today. It has a way to step to the previous or next week. The demo week of 4 January 2027 is never hard-coded.
- Screen text is English. Recipe content stays Dutch.

### E02: Customers change their plans
- Owns: CAP-4.
- Delivers: a customer moves a planned meal to any other day, in the same week or another, or removes it. No other meal and no recipe changes.
- Done when: a moved meal appears on its new date and not the old one, a removed meal disappears from its day, and the result survives a full restart.
- Moves: OKR-3 (supports).
- Needs: E01 verified first. Ticket: [epic-change-my-plans](../tickets/epic-change-my-plans/epic-change-my-plans.md).

Saved for this epic:
- A meal can move to any other day with no restriction. INV-1 then applies to the week the meal lands in.
- Moving a meal onto a date that already holds the same recipe is refused with the already-planned message.
- Moving onto a busy day with a different recipe shows both meals.

**First epic to take up: E01.** It carries the riskiest path first, and E02 depends on saved meals.

## Deferred decisions and risks
<!-- open -->

| ID | Decision or question | Who or which epic settles it | Needed by |
| --- | --- | --- | --- |
| OQ-1 | What do the already-planned message (INV-8) and the save-failed message (INV-5) say, and where do they appear? | Sally (UX) or the team, in E01 | Before E01 acceptance checks |
| OQ-2 | Which UI approach and local storage approach? Must work on a locked-down laptop (no installs) and survive a full restart in a normal window. | Winston (architect), E01 | Before E01 development starts |
| OQ-3 | How does the planner give each meal its own identity and detect "same recipe, same date" on a double Save? | Winston, E01 | Before E01 development starts |
| OQ-4 | Does removing a meal ask for confirmation? | Sally or the user, E02 | Before E02 stories are built |
| OQ-5 | How does the customer pick the new date when moving a meal, including a date in another week? | Sally, E02 | Before E02 stories are built |

**Risks to the whole**

| Risk | What is done about it |
| --- | --- |
| Local storage is lost on restart (private window, browser setting, locked-down laptop) | E01 builds persistence first. A restart means a full quit and reopen in a normal window; private windows do not count. |
| Week maths around New Year (1 to 3 January 2027 belong to 2026-W53) | Weeks are ISO year-week, Monday to Sunday, and tested on the demo week by stepping to it. |
| Ten participants is a small sample, and OKR-3 needs a two-week pilot the exercise cannot run | The exercise shows the behaviour only. The team states how it would test OKR-3 with customers. |
