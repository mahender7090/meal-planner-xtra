---
title: "Change your mind: epic technical design"
template: arch-epic
label: "Epic Technical Design"
version: 1.1.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../epic-change-your-mind.md
  - ../ux-epic-change-your-mind/EXPERIENCE.md
  - ../../../arch-spine-meal-planner/arch-spine-meal-planner.md
  - ../../epic-plan-a-week/arch-epic-plan-a-week/arch-epic-plan-a-week.md
---

# Change your mind: epic technical design

## Table of Contents

- [Context and inherited spine](#context-and-inherited-spine)
- [Codebase grounding](#codebase-grounding)
- [Story seam contracts](#story-seam-contracts)
- [Data schema and migrations](#data-schema-and-migrations)
- [Component and state flows](#component-and-state-flows)
- [Invariants and decisions](#invariants-and-decisions)
- [Stack](#stack)
- [Spine impact and deferred](#spine-impact-and-deferred)
- [Open questions](#open-questions)

## Context and inherited spine

Epic ticket: [epic-change-your-mind](../epic-change-your-mind.md). UX: [EXPERIENCE.md](../ux-epic-change-your-mind/EXPERIENCE.md). Parent spine: [arch-spine-meal-planner](../../../arch-spine-meal-planner/arch-spine-meal-planner.md). Sibling design: [arch-epic-plan-a-week](../../epic-plan-a-week/arch-epic-plan-a-week/arch-epic-plan-a-week.md), which this design extends and does not change. Owned capability: CAP-2. Requirements: E02-REQ-01 to E02-REQ-08, all in one story (S1). This epic is built only after E01 story 1 is verified.

| Target | Bound | Design consequence |
| --- | --- | --- |
| OKR-3 | Passable: 4 of 10 pilot participants plan a second week | No instrumentation is built (parked in the initiative). E02-REQ-06 is already met by week stepping in E01. |
| INV-2 | Catalogue read-only | Move and remove touch only `planned_meal`. |
| INV-3, INV-4 | Valid recipe; date inside the week | A move stays inside the meal's own week. |
| INV-5 | Saved means saved | A failed change leaves the last saved plan, and the app shows it. |
| INV-7 | Change touches one entry | Every statement targets one row by id (AD-17). |
| INV-10 | Own identity | A move or an undo keeps the meal's id. |

Binding parent decisions, inherited read-only: spine AD-1 to AD-10. Sibling decisions in force: AD-11 (no optimistic UI), AD-12 (plan is the set of rows), AD-13 (one immediate transaction), AD-14 (contract carries confirm fields), AD-15 (backend week ids), AD-16 (catalogue at startup). Local decisions start at AD-17.

## Codebase grounding

No code exists yet, so there is nothing to ratify. This design builds on what the E01 design defines and that E01 story 1 will create: the `planned_meal` table, the `validateMeal` function, the error-code list and the GraphQL schema. If E01 is built differently from its design, this document must be re-checked.

## Story seam contracts

Additions only. Nothing in the E01 contract changes.

### Seam 1: GraphQL additions (mobile-app to bff)

Added to `bff/schema.graphql`:

```graphql
extend type Mutation {
  movePlannedMeal(input: MovePlannedMealInput!): MovePlannedMealPayload!
  removePlannedMeal(input: RemovePlannedMealInput!): RemovePlannedMealPayload!
  restorePlannedMeal(input: RestorePlannedMealInput!): RestorePlannedMealPayload!   # Undo of a removal
}

input MovePlannedMealInput {
  weekId: ID!
  mealId: ID!
  date: Date!
  slot: Slot!
  confirmed: Boolean          # true after the repeat prompt, and for Undo of a move
}
type MovePlannedMealPayload {
  meal: PlannedMeal           # set only when saved
  needsConfirmation: Boolean!
  userErrors: [UserError!]!
}

input RemovePlannedMealInput { weekId: ID!  mealId: ID! }
type RemovePlannedMealPayload { removedMealId: ID  userErrors: [UserError!]! }

input RestorePlannedMealInput {
  weekId: ID!
  mealId: ID!                 # the id the meal had before it was removed (INV-10)
  recipeId: ID!
  date: Date!
  slot: Slot!
}
type RestorePlannedMealPayload { meal: PlannedMeal  userErrors: [UserError!]! }
```

### Seam 2: HTTP additions (bff to backend)

| Call | Success | Notes |
| --- | --- | --- |
| `PATCH /weeks/{weekId}/meals/{mealId}` | `200 {status:"saved", meal}` or `200 {status:"needs-confirmation", reason:"SAME_RECIPE_SAME_DATE"}` | Body `{date, slot, confirmed}`. Moving to the same date and slot saves nothing and returns `saved` with the meal as it is. |
| `DELETE /weeks/{weekId}/meals/{mealId}` | `200 {status:"removed", mealId}` | Hard delete of one row. |
| `PUT /weeks/{weekId}/meals/{mealId}` | `201 {status:"saved", meal}` | Body `{recipeId, date, slot}`. Recreates a removed meal with its old id. Used only for Undo of a removal. |

Failures use the E01 pattern: `422 {status:"rejected", errors}`, `404`, `409`, `500 {status:"failed", errors:[{code:"SAVE_FAILED"}]}`.

New error codes (the E01 codes `DATE_OUTSIDE_WEEK`, `RECIPE_NOT_FOUND`, `SNACK_LIMIT_REACHED`, `INVALID_WEEK`, `INVALID_DATE` and `SAVE_FAILED` apply unchanged):

| Code | Rule | Status | Requirement |
| --- | --- | --- | --- |
| `MEAL_NOT_FOUND` | no meal with that id in that week | `404` | UX: "This meal is no longer planned." |
| `MEAL_ALREADY_EXISTS` | restore with an id that is in use | `409` | defensive |

### Seam 3: the shared rule function

E01's `validateMeal(weekId, date, slot, recipeId, existingMeals)` is reused without a signature change. For a move, the caller passes `existingMeals` without the meal being moved. That one choice gives the two behaviours the UX asks for:
- A meal moved within the same date does not trigger the repeat prompt for itself.
- The meal does not count against the snack limit of its own old slot.

## Data schema and migrations

None. No new table, column or migration. The existing `planned_meal` table holds everything:

| Operation | SQL effect |
| --- | --- |
| Move | `UPDATE planned_meal SET date = ?, slot = ? WHERE id = ? AND customer_id = ? AND week_id = ?` (one row; `created_at` unchanged) |
| Remove | `DELETE FROM planned_meal WHERE id = ? AND customer_id = ? AND week_id = ?` (one row) |
| Restore | `INSERT` with the old `id`, the old `created_at` is not kept; a new one is set |

The restored meal may sort after other meals in its slot. [ASSUMPTION: that ordering difference is acceptable.]

## Component and state flows

Move, with the repeat prompt and a failed save:

```mermaid
sequenceDiagram
  participant A as mobile-app
  participant B as bff
  participant K as backend
  A->>B: movePlannedMeal(weekId, mealId, date, slot)
  B->>K: PATCH /weeks/{weekId}/meals/{mealId}
  K->>K: BEGIN IMMEDIATE, load meal, validate without this meal, update
  alt meal not found
    K-->>B: 404 MEAL_NOT_FOUND
    B-->>A: userErrors, app shows the week with "no longer planned"
  else rule fails (snack limit, date outside week)
    K-->>B: 422
    B-->>A: userErrors, meal null
  else same recipe on target date, not confirmed
    K-->>B: 200 needs-confirmation
    B-->>A: needsConfirmation true, app opens the repeat sheet
  else moved
    K-->>B: 200 saved
    B-->>A: meal set
    A->>B: week(id) refetch, then show the Undo toast
  else write fails
    K-->>B: 500 SAVE_FAILED
    B-->>A: userErrors, app refetches and shows the last saved plan
  end
```

Remove: the app shows its own confirmation sheet first (E02-REQ-03 is a UI step). Only after "Remove" does it call `removePlannedMeal`. On success it refetches the week and shows the Undo toast.

Undo (see AD-19): the app keeps, in memory only, the meal's previous date and slot (for a move) or its full previous record (for a removal). The toast lasts 6 seconds. Undo of a move calls `movePlannedMeal` back to the old date and slot with `confirmed: true`. Undo of a removal calls `restorePlannedMeal`. If the toast closes or the customer opens another screen, the stored state is dropped.

Failure rule (E02-REQ-05): after any failed move, remove or undo, the app refetches the week and shows the saved plan, then shows the failure message from the UX document.

## Invariants and decisions

### AD-17 — Every change addresses one meal by id with a single-row statement

- **Binds:** E02
- **Prevents:** a move or removal touching other meals or recipes (INV-7, INV-2, E02-REQ-02, E02-REQ-04).
- **Rule:** Each statement filters on `id`, `customer_id` and `week_id` and changes at most one row. The backend never matches on recipe id or date to change or delete.
- **Why:** Removing one meal must keep another meal of the same recipe (E02-REQ-04).

### AD-18 — A move reuses `validateMeal` with the moved meal left out of the existing list

- **Binds:** E02
- **Prevents:** a second copy of the repeat and snack rules for moves.
- **Rule:** The move operation loads the meal, passes the week's other meals to `validateMeal`, and updates only if the result is ok. A move cannot leave the meal's own week (`DATE_OUTSIDE_WEEK`). The whole operation runs in one immediate transaction (AD-13).

### AD-19 — Undo is a move back or a restore, kept by the app for six seconds

- **Binds:** E02
- **Prevents:** a server-side undo history, soft-deleted rows, and an Undo that creates a new meal identity (INV-10).
- **Rule:**
  - The backend stores no undo state.
  - Undo of a move is a normal move back to the old date and slot, sent with `confirmed: true`. The snack limit still applies. The repeat prompt does not apply.
  - Undo of a removal is a restore with the old id (`PUT`). The snack limit applies. The repeat prompt does not apply.
  - If the snack limit blocks an Undo, the plan stays as it is, and the app shows the snack-limit message.
- **Why:** This follows the UX document's suggested answer. It needs no schema change. **Depends on the PO adding an Undo requirement** (see Open questions).

### AD-20 — Remove is a hard delete, and the confirmation is a UI step only

- **Binds:** E02
- **Prevents:** soft-deleted rows that later reappear in a week, and a backend flag nobody needs.
- **Rule:** `DELETE` removes the row. A second `DELETE` for the same id returns `404 MEAL_NOT_FOUND`, and the app shows "This meal is no longer planned." The backend does not ask for confirmation.

## Stack

None. This epic adds no dependency to the spine's [Stack](../../../arch-spine-meal-planner/arch-spine-meal-planner.md#stack).

## Spine impact and deferred

Spine impact:
- The Contract index rows for the GraphQL schema and the backend HTTP contract stay owned by E01. Extend both rows to read "E01 and E02", and point them to this document for the move, remove and restore additions.
- No spine `AD-n` changes. The restore call creates a meal with a client-supplied id. The spine says a planned meal gets its own generated id (AD-4, INV-10). That still holds for every new meal. Only a restore reuses an id, and the backend accepts it only as a valid UUID that is not in use.
- Epic ticket impact: the epic ticket has no Undo requirement, and its architecture note is missing. See the next section.

Deferred to `bmad-agent-dev` at build time: GraphQL resolver and route file layout, how the app holds undo state, the toast component, and the test files.

## Open questions

- **Undo needs a requirement.** The UX document says the epic has no requirement for Undo and suggests E02-REQ-09. Answer: PO. This design supports Undo without any schema change, so adding the requirement does not change the design. Needed before the story is detailed.
- **Undo and the snack limit.** AD-19 says a blocked Undo keeps the plan as it is and shows the snack-limit message. This matches the UX suggestion. Answer: PO to confirm.
- **Restored meal order.** A restored meal sorts after other meals in its slot (see Data schema). Answer: UX (Sally), if the order matters on screen.
