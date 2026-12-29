---
tracker_id: ""
id: 1
type: story
title: "Customers move or remove a planned meal"
parent: epic-change-my-plans
covers: [E02-REQ-01, E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08, E02-REQ-09, E02-REQ-10]
okrs: [OKR-3]
invariants: [INV-1, INV-4, INV-5, INV-6, INV-8]
context:
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md
  - initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
  - initiative-store/initiative-plan-my-week/arch-spine-plan-my-week/arch-spine-plan-my-week.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
after: ["1.1"]
refined: true
hitl: false
risk: low
---

# Customers move or remove a planned meal

## Description

A customer changes their mind about a meal already planned: they move it to another day or remove it. A move can go to any day, in the same week or another week. Only that meal changes; the recipe and every other meal stay as they were.

- **Move.** The meal keeps its identity and recipe and appears on the new date only.
- **Remove.** The planner asks once to confirm, then the meal leaves its day.
- **Refuse a duplicate.** A move that would put a recipe on a day that already holds it leaves the meal where it was and tells the customer.
- **Keep the result.** Changes survive a full restart; a failed save shows the last saved plan.

Needs story 1 of `epic-plan-meals-on-a-week` to be built and verified first. Screen text is English; recipe names stay in Dutch. Build only after that epic is verified.

## Requirements

- **E02-REQ-01 (OKR-3) — Move a meal:** WHEN the customer moves a planned meal to a chosen date, in the same week or in another week, the planner shall show the meal on the new date.
- **E02-REQ-01 — Leave the old day:** WHEN the customer moves a planned meal, the planner shall no longer show it on the old date.
- **E02-REQ-02 — Keep its identity:** WHEN a planned meal is moved, the planner shall keep the meal's identity and recipe reference unchanged.
- **E02-REQ-03 — Move to a busy day:** WHEN the customer moves a planned meal to a day that holds a different recipe, the planner shall show both meals on that day.
- **E02-REQ-04 — No duplicate by moving:** IF a move would put a recipe on a date that already holds that recipe, THEN the planner shall leave the meal on its old date.
- **E02-REQ-04 — Say so:** IF a move would put a recipe on a date that already holds that recipe, THEN the planner shall show a message that the recipe is already planned for that day.
- **E02-REQ-09 — Ask before removing:** WHEN the customer chooses to remove a planned meal, the planner shall ask the customer to confirm, naming the recipe and the day.
- **E02-REQ-05 — Remove a meal:** WHEN the customer confirms the removal, the planner shall remove that meal from its day.
- **E02-REQ-10 — Keep it:** IF the customer declines the removal, THEN the planner shall leave the planned meal unchanged.
- **E02-REQ-06 — Only that entry:** WHEN a planned meal is moved or removed, the planner shall leave the recipe record unchanged.
- **E02-REQ-06 — Other meals stay:** WHEN a planned meal is moved or removed, the planner shall leave every other planned meal unchanged.
- **E02-REQ-07 — Honest saving:** IF saving a move or a removal fails, THEN the planner shall show the plan as it was last saved.
- **E02-REQ-07 — Tell the customer:** IF saving a move or a removal fails, THEN the planner shall tell the customer the change failed.
- **E02-REQ-08 — Changes survive a restart:** WHEN the customer reopens the planner after fully quitting and restarting the browser or app in a normal window at the same address, the planner shall show the moved and removed meals as last saved.

## Invariants & Boundaries

- Binding invariants: `INV-1` (the new date belongs to the week the meal lands in), `INV-4` (own identity), `INV-5` (honest saving), `INV-6` (isolated change), `INV-8` (no duplicate on a day)
- Must not change: the recipe files in `initiative-store/exercise/data/recipes/`, which are read-only.
- Must not change: planning a meal and opening its recipe (epic 1).
- Out of this story: bulk edits, undo, copying a week.

## Verification

Starting plan, week of Monday 4 January 2027 (story 1's example): Tue 5 Jan holds *Pompoenrisotto met pecorino* and *Camembertkroketjes*; Thu 7 Jan holds *Pompoenrisotto met pecorino*.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-01 | Move *Camembertkroketjes* from Tue 5 to Fri 8 Jan | Fri 8 Jan shows it; Tue 5 Jan no longer does | Live app check |
| E02-REQ-01 | Move *Pompoenrisotto met pecorino* from Thu 7 Jan to Mon 11 Jan (next week) | Week of 11 Jan shows it on Mon 11; Thu 7 Jan is empty | Live app check |
| E02-REQ-01 | Move *Camembertkroketjes* from Tue 5 Jan to Sun 3 Jan (week before) | Week 2026-W53 shows it on Sun 3 Jan; Tue 5 Jan no longer does | Live app check |
| E02-REQ-02 | Move a meal, then inspect the stored data | Same identity and recipe `@id`; only the date changed | Inspect the stored data |
| E02-REQ-03 | Move the Thu 7 Jan *Pompoenrisotto met pecorino* to Fri 8 Jan, which holds *Camembertkroketjes* | Fri 8 Jan shows both meals | Live app check |
| E02-REQ-04 | Move the Thu 7 Jan *Pompoenrisotto met pecorino* to Tue 5 Jan, which already holds it | Meal stays on Thu 7 Jan; already-planned message shown | Live app check |
| E02-REQ-09 | Choose Remove on *Camembertkroketjes* on Tue 5 Jan | A question names *Camembertkroketjes* and Tuesday 5 January; the meal is still on its day | Live app check |
| E02-REQ-05 | Confirm the removal | Tue 5 Jan shows only *Pompoenrisotto met pecorino* | Live app check |
| E02-REQ-10 | Choose Remove, then decline | Meal still on its day, unchanged | Live app check |
| E02-REQ-06 | Remove or move one meal, then compare the other meals and the recipe file | Other meals identical to before; recipe file unchanged; the recipe is still in recipe browsing | Live app check; compare stored data and catalogue file |
| E02-REQ-07 | Make storage unavailable, then move or remove a meal | Plan shows as last saved; message says the change failed | Fault-injection check |
| E02-REQ-08 | Make the moves and the removal above, quit and reopen the browser or app in a normal window at the same address | Each week shows the moved and removed meals as last saved | Live app check |

Verify: Starting from the plan above, move *Camembertkroketjes* to Friday 8 January, move the Thursday *Pompoenrisotto met pecorino* to Monday 11 January, and try to move a *Pompoenrisotto met pecorino* onto a Tuesday that already holds it (see the message). Remove one meal after confirming. Quit the browser or app completely, reopen it in a normal window at the same address, and see exactly those changes in each week.

## References

- parent — initiative-store/initiative-plan-my-week/tickets/epic-change-my-plans/epic-change-my-plans.md, section Requirements
- design — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/EXPERIENCE.md (Move a meal to another week, Remove a meal, State Patterns), initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/DESIGN.md
- architecture — initiative-store/initiative-plan-my-week/arch-spine-plan-my-week/arch-spine-plan-my-week.md
- source — initiative-store/exercise/04-business-rules.md, BR6
- source — initiative-store/exercise/02-scope-and-requirements.md, Next slice to refine
- sibling — initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/tickets/story-customers-plan-and-keep-meals-on-a-week.md

## Notes

- Decision: 2026-12-29 — removing asks once to confirm (UX-2); moving reuses the day buttons with week arrows (UX-3); message wording is as in `EXPERIENCE.md` (UX-1).
- Open question: Epic 2 has no architecture companion yet. Owner: Winston, before the build (the spine defers move and remove behaviour to E02).
