---
tracker_id: ""
id: 2
type: story
title: "Change my mind"
parent: epic-plan-my-week
covers: [REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-20]
okrs: []
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6]
context:
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/arch-spine-meal-planner/arch-spine-meal-planner.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/mockups/meal-planner-xtra.html
after: [1]
refined: true
hitl: false
risk: low
---

# Change my mind

## Description

A customer changes plans in the mobile app by moving a planned meal to another date or removing it. Only that meal changes. The recipe and every other meal stay as they were. It builds on story 1 and uses its storage and rules.

- **Move:** to any date in any week. The date rules from story 1 still apply.
- **Remove:** the customer confirms, the meal goes, and Undo is offered for 5 seconds.

## Requirements

- **REQ-15 — Move a meal:** WHEN the customer moves a planned meal to another date in any week, the planner shall change that meal's date only.
- **REQ-16 — Remove a meal:** WHEN the customer removes a planned meal, the planner shall delete that meal only.
- **REQ-17 — Invalid move:** IF the chosen new date is invalid, THEN the planner shall leave the meal on its saved date and tell the customer why.
- **REQ-18 — Confirm removal, then undo:** WHEN the customer confirms removing a planned meal, the planner shall remove that meal and offer Undo for 5 seconds.
- **REQ-19 — Undo restores:** WHEN the customer chooses Undo within 5 seconds, the planner shall restore that meal on its previous date.
- **REQ-20 — Failed change:** IF saving a move or removal fails, THEN the planner shall show the meal as it was before and tell the customer why.

## Invariants & Boundaries

- Binding invariants: `INV-1` (details read, not copied), `INV-2` (catalogue untouched), `INV-3` (failed save is not shown as saved), `INV-4` (week and day rules), `INV-5` (language), `INV-6` (no source fetching).
- Must not change: the recipe, any other planned meal, and the story 1 rule that a recipe cannot be planned twice on one day.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-15 | Move Pompoenrisotto from Tue 5 Jan to Thu 7 Jan 2027 | Meal on Thu; nothing on Tue; other meals unchanged | Live app check |
| REQ-15 | Move Pompoenrisotto from Tue 5 Jan to Mon 11 Jan 2027 | Meal in week 2027-W02 on Mon 11 Jan; gone from 2027-W01 | Live app check |
| REQ-17 | Move a meal to a day that already holds the same recipe | Meal stays on saved date; message | Negative test |
| REQ-16, REQ-18 | Remove Rudolfjes on Tue 5 Jan and confirm | Only Rudolfjes removed; Undo shown for 5 seconds | Live app check |
| REQ-19 | Press Undo within 5 seconds | Rudolfjes back on Tue 5 Jan | Live app check |
| REQ-16, INV-2 | After a removal, open the recipe list | All 11 recipes still listed, unchanged | Live app check |
| REQ-20, INV-3 | Make storage fail, then move | Meal shown on its old date; message | Negative test |

Verify: Plan two meals, move one to another week, remove the other, undo the removal, fully quit and reopen the mobile app, and see the same result.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, section Requirements
- companion — initiative-store/epic-plan-my-week/business-rule-decisions.md

## Notes

- Decision: 2026-12-29 — move to any week; Undo is 5 seconds (made by the assistant for the PO, to confirm).
- Decision: 2026-12-29 — REQ-19 and REQ-20 come from Mary's gap list and are in the epic (made by the assistant for the PO, to confirm).
- Design: build the move and remove screens, states and messages as in `EXPERIENCE.md` and `DESIGN.md`.
