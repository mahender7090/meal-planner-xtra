---
title: "Review: is Story 1 right-sized and ready to refine?"
status: draft
created: "2026-12-29"
author: Mary (Business Analyst), for Sofia (Product Owner)
sources:
  - initiative-store/epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/prd-epic-plan-my-week/prd-epic-plan-my-week.md
  - initiative-store/arch-spine-meal-planner/arch-spine-meal-planner.md
  - initiative-store/epic-plan-my-week/ux-epic-meal-planner/EXPERIENCE.md
  - initiative-store/exercise/02-scope-and-requirements.md
---

# Review: is Story 1 right-sized and ready to refine?

This is an analyst's input for the Product Owner. It changes no ticket. Sofia decides what to take.

## Verdict

**Story 1 is probably too big as one story.** The evidence is below. It is also not yet ready to build: a few gaps would make a builder guess.

## Size evidence

| Measure | Story 1 | Story 2, for comparison |
| --- | --- | --- |
| Requirements | 14 (REQ-01 to REQ-14) | 3 |
| Verification cases | 15 | none written yet |
| Screens in the design | Week, Add a meal, Recipe details | Move meal, Remove confirmation |
| Capabilities in the architecture | 5 (weeks, browse, schedule with rules, persist and failed save, recipe details) | 1 |
| Foundations it must also create | The app itself, a catalogue generator, a storage layer, a date module, and a failing-storage test setup | none new |
| OKRs moved | OKR-1 and OKR-2 | none |

- **The exercise's own first slice is thinner.** The brief says to build R1 to R3 and R5 for *one recipe on one date*, including persistence and opening the planned meal, and a second meal only "if time permits" ([02-scope-and-requirements.md](../exercise/02-scope-and-requirements.md)). Story 1 builds the whole epic apart from move and remove.
- **The epic is lopsided.** Story 1 holds 14 of 17 requirements and every OKR. Story 2 holds three.
- **The PRD warns against standalone setup stories**, so the scaffold has to sit inside a user journey. That points to cutting thin journeys, not to a separate setup story.

## Suggested split, for the PO to accept or change

| Slice | Outcome | Requirements | Why it stands alone |
| --- | --- | --- | --- |
| **S1a — Plan a meal and find it again** | A customer plans a recipe on a day, quits and reopens the app, and opens the meal | REQ-01, 02, 03, 04, 07, 12, 13, 14 | Includes the scaffold, storage and the demo path. It is the exercise's own first slice. It moves OKR-1 and OKR-2 on its own, since three meals on three different days need only REQ-04 repeated. |
| **S1b — Plan sensibly** | The planner refuses bad input and handles repeats | REQ-05, 06, 08, 09, 10, 11 | These are validation and repeat rules on top of S1a, and map to the same domain and controller code (AD-5, AD-6). |
| S2 | Change my mind | REQ-15 to REQ-17 (and REQ-18 if accepted) | Unchanged. |

Trade-off: after S1a, a second press of Save or a same-day duplicate is not yet blocked, so S1a is a demo increment, not a release. If that is unacceptable, keep REQ-09 and REQ-11 in S1a and move only REQ-05, 06, 08 and 10.

## Gaps to close before refining Story 1

1. **Photos have no requirement and no test.** Story 1's notes say each recipe shows a photo and the design bundles 11 of them, but REQ-03 and REQ-14 are silent, and the Verification table has no photo or fallback case. The rights and file source are open. Suggest: require only the fallback tile for now, and make photos a separate item.
2. **The restart check still talks about a browser.** The REQ-12 verification row says "quit and reopen the browser at the same address (normal window)", and the extra check mentions private windows. The notes say to read it as closing the app. The table itself should say it.
3. **REQ-13 cannot be checked in the live app.** The Verification table says "make storage fail, then save". The architecture does this with an injected failing store in Jest (AD-3). Change the check method to match.
4. **The architecture is not in the story's context list.** Add `arch-spine-meal-planner.md` so a builder reads the decisions (AD-1 to AD-7) with the story.
5. **Design assumptions A1 to A20 are unconfirmed** (OQ-10 in the PRD). Story 1 relies on A1 (opens on today's week), A2 (past days are plannable), A6 and A7 (save disabled until a recipe is chosen; cancel discards), A9 (the plan lives on one device only) and A11 (photos bundled). The PO should confirm them.
6. **"Without help" and "correctly name" are still undefined** (OQ-3, OQ-4), so OKR-1 and OKR-2 cannot be scored the same way twice.
7. **One technical risk touches an acceptance case.** The architecture is unsure that the iOS runtime handles `Europe/Brussels` around New Year. Story 1 already tests 3 January 2027 (week 2026-W53), which is the right case. Mark it as the first test to run.

## Business decisions this review surfaces

- Architecture AD-3 and design assumption A9 say the plan lives on one device with no sync. The sponsor still needs to confirm that this is acceptable (PRD OQ-5).
- The architecture defers "move a meal to another week" to the PO, which matches the PRD.

## What I did not check

- The story's team size and available time. Size is judged on scope and verifiability, not on capacity.
- Whether the verification cases all pass against the final design text. I read the story, the architecture and the design assumptions, not every line of EXPERIENCE.md.
