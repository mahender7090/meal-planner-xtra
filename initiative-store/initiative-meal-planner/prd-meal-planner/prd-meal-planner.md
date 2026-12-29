---
title: "Plan My Week — Meal Planner"
template: prd
label: "Initiative PRD"
version: 1.5.0
status: final
created: "2026-12-29"
updated: "2026-12-29"
view: offer
mode: freeform
sources:
  - ../exercise/01-lean-business-case.md
  - ../exercise/02-scope-and-requirements.md
  - ../exercise/03-information-model.md
  - ../exercise/04-business-rules.md
  - ../exercise/05-customer-journey.md
  - ../exercise/data/README.md
  - ../.memlog.md
---

# Plan My Week — Meal Planner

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

Reader: Xtra's meal-planner delivery team (design, architecture, build), deciding what to build and in what order. Builds on the exercise's lean business case, scope, and business rules ([01](../exercise/01-lean-business-case.md), [02](../exercise/02-scope-and-requirements.md), [04](../exercise/04-business-rules.md)), and the Analyst's open questions recorded in [.memlog.md](../.memlog.md).

A customer who already knows they want to cook several specific things this week has no good way to turn that intent into a plan they can revisit: today they hold the choices in their head or keep a separate note, and can't check later what they decided. This is worst for someone planning multiple days at once, right before the weekly shop — exactly the moment Xtra wants to be useful, ahead of (not instead of) a shopping list or checkout. Finding a recipe already answers "what could I cook?"; this initiative answers "what are we eating on Tuesday?", and proves that planning alone is useful before Xtra builds anything that depends on it.

Serves: one simulated customer, deciding and revisiting meals for a selected week. Non-users for this delivery: anyone needing multi-person or household sharing, cross-device login, or allergy/nutrition guidance — explicitly out of scope below.

## OKRs

**Objective:** Make it easy for customers to decide what to cook this week and find those decisions again.

| ID | Measure | Today | Passable | Good | Excellent | How production measures it | Epics |
|---|---|---|---|---|---|---|---|
| **OKR-1 — First-use scheduling:** | % of first-time participants who schedule 3 meals on different days within 3 minutes, unaided | 0 (not built) | 6/10 | 8/10 | 9/10 within 2 min | Moderated first-use task from the weekly view; count completions within the time limit | E01 |
| **OKR-2 — Retrieval:** | % of participants who reopen the plan and correctly identify a specified day's meal within 30s | 0 (not built) | 7/10 | 9/10 | 10/10 within 15s | Separate retrieval task run after closing and reopening the planner | E01 |
| **OKR-3 — Repeat planning:** | % of pilot participants who plan week 1 and also schedule a meal for week 2 | 0 (not built) | 2/10 | 4/10 | 6/10 | Two-week pilot, counting repeat planners; early signal, not proof of sustained adoption | E01, E02 |

**Counter-metrics:**
- Save-error rate (meals rejected or lost to a failed save, per INV-2/INV-5) stays at 0 while chasing OKR-1 speed — a fast but unreliable save does not count as progress.
- This build cannot itself demonstrate OKR-3: the exercise "demonstrates the behaviour needed for KR1 and KR2... [and] does not validate these targets or measure repeat use" (business case). OKR-3 is carried here as the long-term hypothesis target; how the team will actually run the two-week pilot is an open question (see Deferred decisions).

## Scope and non-goals

**Now (first slice):**
- R1 — See the days of a selected week and what is planned on each, with a way to step to the previous/next week (the demo week is reachable but never hard-coded).
- R2 — Browse the supplied recipe catalogue and schedule a chosen recipe on a day in that week.
- R3 — Leave and return to the same week (including a full restart) and see saved meals on the correct days.
- R5 — Open a planned meal and see its recipe details (name, category, yield, ingredients, steps), read live from the catalogue by `@id`, never copied into the plan.
- Scoped to one recipe on one date for the demo itself; a second planned meal if time permits — the underlying model supports several.

**Later (next slice, after the first is verified):**
- R4 — Move or remove a planned meal without changing the original recipe. Write its story and acceptance criteria only once R1–R3/R5 are verified.

**Never (this initiative):**
- Recipe authoring or editing.
- Generated meal plans or recommendations.
- Allergy or nutrition advice.
- Real login or multi-person/household sharing.
- Shopping lists or checkout.
- Live recipe services (the catalogue is bundled and read-only; `isBasedOn` is attribution text, never a link the product follows or fetches).
- Production deployment.

This is greenfield — no existing product to compare against, so no "stays/changes/added" table.

## Invariants

- **INV-1 — Week boundary:** IF a planned meal's date falls outside the Monday–Sunday range of the week it is being added to, THEN the Mealplanner shall reject the save and shall not add the meal. *(BR1)*
- **INV-2 — Catalogue-only reference:** IF a planned meal's recipe reference does not match a recipe in the supplied catalogue, THEN the Mealplanner shall not save the planned meal and shall tell the customer what happened. *(BR2)*
- **INV-3 — Empty days are valid:** The Mealplanner shall treat a day with no planned meal as a valid, normal state. *(BR3)*
- **INV-4 — Independent identity:** The Mealplanner shall give each planned meal its own identity, even when two planned meals share the same recipe reference. *(BR4)*
- **INV-5 — No false saves:** IF a save operation fails, THEN the Mealplanner shall not display the planned meal as saved. *(BR5)*
- **INV-6 — Isolated edits:** WHEN a customer moves or removes a planned meal, the Mealplanner shall change only that planned meal and shall leave the referenced recipe and every other planned meal unchanged. *(BR6)*

## Shared nouns and seams

| Noun | What it is | Major states | System of record |
|---|---|---|---|
| Meal plan | One simulated customer's plan for one ISO year-week (Mon–Sun) | empty → partially filled → fully filled; viewed week can be past/current/future relative to "today" | Mealplanner |
| Planned meal | A decision to cook one recipe on one date within a plan's week | unsaved → saved → moved → removed *(E02)* | Mealplanner |
| Recipe | An immutable catalogue item: `@id`, name, category, yield, ingredients, steps | n/a — read-only fixture | Recipe catalogue (bundled JSON-LD under `data/recipes/`) |

```mermaid
stateDiagram-v2
    [*] --> Unsaved
    Unsaved --> Saved: save (valid date + recipe)
    Unsaved --> Unsaved: save rejected (INV-1/INV-2/INV-5)
    Saved --> Saved: reopened later (INV-3, R3)
    Saved --> Moved: move (E02)
    Saved --> Removed: remove (E02)
    Moved --> Saved
```

**Seam:** Recipe catalogue (`data/recipes/*.recipe.jsonld`) — bundled, read-only fixtures owned outside this initiative (supplied data). The Mealplanner looks up by `@id` at display time; it never calls out to a live recipe service and never follows `isBasedOn` as a link. `data/pending/` (the Christmas buche) is explicitly not part of this catalogue.

## Journeys

**UJ-1 — Decide what to cook this week** (the one simulated customer; [05-customer-journey.md](../exercise/05-customer-journey.md))

1. See the week — opens the planner, checks which days still need a meal. *(E01)*
2. Choose a meal — browses recipes, picks one that looks suitable. *(E01)*
3. Save it — confirms the date, adds the meal; sees whether it saved and where it landed. *(E01)*
4. Check the recipe — opens the planned meal to see what it takes to cook (name, yield, ingredients, steps). *(E01)*
5. Return later — reopens the week (including after a full restart) and finds the same meal on the same day. *(E01)*
6. Change plans — moves or removes a meal when plans change, without disturbing anything else. *(E02)*

```mermaid
flowchart LR
    A[See the week] --> B[Choose a meal]
    B --> C[Save it]
    C --> D[Check the recipe]
    D --> E[Return later]
    E --> F[Change plans]
```

## Capabilities Matrix

| ID | Capability | Owning Epics | OKRs Moved |
|---|---|---|---|
| **CAP-1** — Weekly view & navigation | Shows a selected week's days and what's planned; steps to previous/next week | E01 | OKR-1, OKR-2 |
| **CAP-2** — Browse & schedule | Browse the catalogue and schedule a chosen recipe on a day | E01 | OKR-1 |
| **CAP-3** — Persisted plan | Plan survives leaving and a full restart, on the correct days | E01 | OKR-2, OKR-3 |
| **CAP-4** — Recipe detail lookup | Opens a planned meal to its live catalogue detail by `@id` | E01 | OKR-1, OKR-2 |
| **CAP-5** — Edit a planned meal | Move or remove a planned meal in isolation | E02 | OKR-3 |

## Epic map

### E01: Weekly Planner
Owns CAP-1, CAP-2, CAP-3, CAP-4. Delivers the full plan-and-review loop: open a week, browse the catalogue, schedule a recipe on a date, reopen later (including after a restart) and see it still there, open it for full recipe detail. Checkable outcome: the customer schedules one meal (a second if time permits), closes and reopens the app, and finds it on the right day with its recipe detail visible. Moves OKR-1, OKR-2, and contributes the baseline OKR-3 needs. Needs nothing from E02.

**Saved for this epic:**
- ISO year-week math, including the turn-of-year edge case (1–3 Jan 2027 belong to 2026-W53, not 2027-W01).
- "Today" = device clock in Europe/Brussels; planner opens on the week containing today.
- "Restart" = fully quitting and reopening the browser/app at the same address in a normal (non-private) window.
- Screen text in English; recipe names/content stay exactly as in the catalogue (Dutch).
- Demo week of 4 Jan 2027 must be reachable via the week-stepper, never hard-coded.
- Assume a locked-down work laptop; prefer no installs beyond what's already present.
- BR1–BR6 acceptance examples, and the Analyst's OQ-1..OQ-5 answers (can a day hold >1 meal; same recipe twice same day; double-Save behaviour) are needed before or during this epic's story slicing.

### E02: Change Your Plans
Owns CAP-5. Delivers moving or removing a planned meal without touching the original recipe or any other planned meal. Checkable outcome: the customer removes or reschedules one planned meal and every other meal in the week is untouched. Moves OKR-3. Needs E01's planned-meal identity model (INV-4) to exist first.

**Saved for this epic:** Build only after E01 (R1–R3, R5) is verified, per the exercise's own sequencing; write its story and acceptance criteria at that point, not now.

**First epic: E01** — it is the exercise's explicit first slice, and nothing in E02 is testable without it. Confirmed with Rahul.

## Deferred decisions and risks

| ID | Decision/question | Owner | Needed by |
|---|---|---|---|
| **OQ-1** | Can a day contain more than one planned meal? | Analyst | Before E01 story slicing |
| **OQ-2** | Is the same recipe allowed twice on the same day? | Analyst | Before E01 story slicing |
| **OQ-3** | What happens if the customer presses Save twice? | Analyst | Before E01 story slicing |
| **OQ-4** | Do the OQ-2 and OQ-3 answers agree on what the planner receives/stores for the same input? If not, how does the product tell the cases apart, and who decides? | Analyst | Before E01 story slicing |
| **OQ-5** | Which of OQ-1..OQ-4 does the very first story need, and which can wait — with a worked example on real catalogue data (including the first/last day of a week and the days just outside it)? | Analyst / PO | Before E01 story slicing |
| **OQ-6** | How will the team actually test the OKR-3 repeat-use hypothesis with real customers (this build only demonstrates OKR-1/OKR-2 behaviour)? | PM | Before pilot planning; not a blocker for E01/E02 |

**Risks:**
- The ISO week/year edge case (2026-W53) is mis-implemented, silently breaking R1 at the turn of the year — mitigated by requiring the worked example in OQ-5 to include it.
- A developer treats `isBasedOn` as a live link rather than attribution text, breaking the "catalogue only, no live recipe services" boundary — mitigated by stating it explicitly in Scope and the Shared nouns seam above.
- OKR-3 stays unvalidated at delivery because this build cannot run the two-week pilot — mitigated by carrying OQ-6 openly rather than quietly dropping it.

No multi-team dated launch is in play for this exercise, so no delivery gates are tracked here.
