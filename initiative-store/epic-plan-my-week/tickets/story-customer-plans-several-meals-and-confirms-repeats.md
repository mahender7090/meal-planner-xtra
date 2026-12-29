---
id: 3
type: story
title: "Customer plans several meals and confirms repeats"
parent: epic-plan-my-week
covers: [REQ-08, REQ-09, REQ-16]
okrs: [OKR-1]
invariants: [INV-1, INV-3]
context:
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/DESIGN.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md
  - initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html
  - initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md
after: [1, 2]
refined: false
hitl: false
risk: medium
---

# Customer plans several meals and confirms repeats

## Description

A customer plans several meals, including several on one day, and is asked to confirm before the same recipe is saved twice on one day. It adds the question to both ways of adding a meal from S1 and S2.

- **Several meals:** different recipes on one day, and the same recipe on different days, save without a question.
- **Repeat question:** the same recipe on the same day, including a double tap, opens "Already planned" with "Add again" and "Cancel" before anything is saved.
- **Ways to add:** the + button on the recipe list and "Add to plan" on the recipe screen behave the same.

## Requirements

- **REQ-08 — Ask before a repeat:** WHEN the customer adds a recipe that is already planned on the chosen date, the planner shall show a dialog before saving.
- **REQ-08 — Dialog text:** The planner shall show the dialog title "Already planned", the text "[Recipe] is already planned on [Day]. Add it again?" and the buttons "Cancel" and "Add again", with the recipe name in Dutch.
- **REQ-08 — Both entry points:** WHEN the customer taps + on the recipe list or "Add to plan" on the recipe screen, the planner shall apply the same question.
- **REQ-08 — Double tap:** WHEN the customer taps + or "Add to plan" twice for the same selection, the planner shall show the dialog once.
- **REQ-08 — Nothing saved yet:** WHILE the dialog is open, the planner shall hold no new planned meal for that selection.
- **REQ-08 — No question otherwise:** WHEN the recipe is not yet planned on the chosen date, the planner shall save without a dialog.
- **REQ-09 — Add again:** WHEN the customer selects "Add again", the planner shall save an additional planned meal with its own identity and shall show the toast "Added to [day] [date]".
- **REQ-09 — Cancel:** WHEN the customer selects "Cancel", the planner shall close the dialog, stay on the screen and leave the saved plan unchanged.
- **REQ-09 — Back and outside tap:** WHEN the customer presses Back or taps outside the dialog, the planner shall act as for "Cancel".
- **REQ-09 — Save failure after Add again:** IF saving fails after "Add again", THEN the planner shall show "Problem saving the Meal. Please try again" and shall not show the extra meal.
- **REQ-16 (OKR-1) — First-use planning:** WHEN a first-time customer is asked to schedule three meals on three different days from the weekly view, the planner shall let the customer finish within three minutes without help.

## Invariants & Boundaries

- Binding invariants: `INV-1` (reference only), `INV-3` (saved means saved)
- Must not change: the stored meal keeps only identity, date and recipe `@id`; each added meal has its own identity.
- Out of this story: moving a meal onto a repeat (S4).

## Verification

Recipe ids start `urn:xtra:mealplanner:fixture:`. Week of Monday 4 January to Sunday 10 January 2027.

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-08 | Tue 5 Jan already holds `libelle-lekker-1991`; tap + on it for Tue 5 Jan | Dialog "Already planned": "Pompoenrisotto met pecorino is already planned on Tuesday 5 January. Add it again?" with "Cancel" and "Add again"; plan still holds one meal | Live app check |
| REQ-08 | Tap + on `libelle-lekker-79605` for Tue 5 Jan | Saved with no dialog; Tuesday shows two different meals | Live app check |
| REQ-08 | Tap + on `libelle-lekker-1991` for Wed 6 Jan | Saved with no dialog | Live app check |
| REQ-08 | On the recipe screen with Tuesday selected, tap "Add to plan" | The same dialog | Live app check |
| REQ-08 | Tap + twice quickly on one recipe for a day that holds it | One dialog; no meal saved before a choice | Test with a delayed storage write |
| REQ-08 | Tap + twice quickly on a recipe not yet on that day | One meal saved, then the dialog for the second tap | Test with a delayed storage write |
| REQ-09 | Select "Add again" | Toast shown; Tuesday shows two risotto rows; two records with different identities and the same date and recipe | Live app check; inspect stored data |
| REQ-09 | Select "Cancel", press Back, or tap outside | Dialog closes; plan unchanged; same screen | Live app check |
| REQ-09 | Failure switch on, select "Add again" | Banner "Problem saving the Meal. Please try again"; no extra meal | Live app check |
| REQ-16 (OKR-1) | A first-time tester adds three meals on three different days of the week of 4 Jan | Done within three minutes without help; target 8 of 10 testers | Observed first-use task |

Verify: In the week of 4 January 2027 a tester adds Pompoenrisotto met pecorino to Tuesday 5 January twice, sees the confirmation on the second add, selects "Add again" and sees two meals on Tuesday, then repeats the add and selects "Cancel" and still sees two.

## References

- parent — initiative-store/epic-plan-my-week/epic-plan-my-week.md, sections Requirements, OKRs, Notes (decisions on duplicate wording)
- rules — initiative-store/exercise/04-business-rules.md, rule BR4
- design — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/EXPERIENCE.md#component-patterns (Repeat dialog), #state-patterns (Repeat on one day), Flow 3
- mockup — initiative-store/epic-plan-my-week/ux-epic-plan-my-week/mockups/plan-my-week-screens.html, screen 7
- architecture — initiative-store/epic-plan-my-week/arch-epic-plan-my-week/arch-epic-plan-my-week.md (AD-6, Save flow)

## Notes

- Decision: 2026-12-29 — duplicate wording is set in the epic Notes (PO).
- Risk reason: medium because the double-tap case depends on writes running one at a time (AD-6); the delayed-write test is the check beyond the criteria.
- Note: REQ-16 is an observed task; the check needs testers.
