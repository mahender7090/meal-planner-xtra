# Open questions by role: Plan my week

Raised by the Product Owner on 2026-12-29. Each role: answer the questions under your name when you start your work, then record the answer as a dated `Decision:` in the ticket named in the "Lands in" column, and tell the Product Owner. None of these blocks the Product Owner from slicing epic 1 (`epic-plan-meals-on-a-week`) into stories.

## UX Designer (Sally, `bmad-agent-ux-designer`)

| # | Question | Why it matters | Lands in |
| --- | --- | --- | --- |
| UX-1 | What do the "already planned for that day" message (INV-8) and the "save failed" message (INV-5) say, and where do they appear? | The stories need a message in their acceptance checks; the exact wording and placement are a design call. | `epic-plan-meals-on-a-week`, Notes |
| UX-2 | When a customer removes a planned meal, is there a confirmation step? | Changes the remove flow and its acceptance check in E02. | `epic-change-my-plans`, Notes |
| UX-3 | How does the customer choose the new date when moving a meal, including a date in another week? | Shapes the move flow in E02. | `epic-change-my-plans`, Notes |

## Decided 2026-12-29 (PO)

UX-1 accepted as proposed. UX-2: ask once before removing. UX-3: day buttons with week arrows. UX-4: day first, then recipe. UX-5: add a plan-could-not-be-loaded state. ARCH-1 and ARCH-2 were settled by Winston in the architecture documents. Still open: UX-6 brand colours (facilitator or Xtra), before a demo.

## Architect (Winston, `bmad-agent-architect`)

| # | Question | Why it matters | Lands in |
| --- | --- | --- | --- |
| ARCH-1 | Which UI approach and local storage approach should the planner use, given the locked-down work laptop (no installs beyond what is present) and the need to survive a full browser or app restart in a normal window? | Persistence across restart (INV-5) and the catalogue lookup by `@id` (INV-7) shape the first story. Developers cannot start until this is settled. | `epic-plan-meals-on-a-week`, `arch-epic` companion |
| ARCH-2 | How does the planner give each planned meal its own identity (INV-4) and detect "same recipe, same date" (INV-8) when the customer presses Save twice? | Same input must give one outcome. | `epic-plan-meals-on-a-week`, `arch-epic` companion |

## Product Owner (the person who owns scope)

| # | Question | Why it matters | Lands in |
| --- | --- | --- | --- |
| PO-1 | **Answered 2026-12-29:** a planned meal can move to any other day, in the same or another week, with no restriction. | Recorded as a Decision in `epic-change-my-plans`. | `epic-change-my-plans`, Notes |
| PO-2 | **Answered 2026-12-29:** story 1 includes several meals per day, the duplicate rule and message, the same recipe on different dates, and invalid or failed saves. | Recorded as a Decision in `epic-plan-meals-on-a-week`. | `epic-plan-meals-on-a-week`, Notes |
