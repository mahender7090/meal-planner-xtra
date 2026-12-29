# PO decisions and merge hand-off, 2026-12-29

Made by the assistant for Sofia (Product Owner) after she asked it to take the best action on her behalf. Sofia can reverse any of them.

## Decisions

| # | Question | Decision | Reason |
| --- | --- | --- | --- |
| 1 | Move across weeks | Yes, to any week | The UX design already assumes it. Dates are plain calendar dates, so it costs little. |
| 2 | Recipe photos | Out. Text only. | The brief says the catalogue has no images. The photo source and Xtra's right to use photos are unknown. |
| 3 | REQ-18 confirm removal and Undo | Accepted, Undo for 5 seconds | Removal is easy to do by accident. The UX team already designed it. |
| 4 | OKR-3 repeat planning | Out of the exercise, unowned | The exercise cannot measure a two-week pilot. |
| 5 | Mary's gaps | Added as REQ-19 (Undo restores) and REQ-20 (failed move or remove) | They close two failure paths with no requirement. |
| 6 | Platform | Mobile app, iOS first, Android a stretch | Rajneesh's architecture, AD-1. |

## What this changes after the branches are combined

- **Story 1:** remove the photo decision and the photo-fallback tile that Sally and Mary added. Keep "Out: images (the catalogue has none)". Keep the mobile app wording and the approved (refined) mark.
- **Plan (tickets.toml):** story 2 covers REQ-15 to REQ-20. Add the UX `context` paths to both stories.
- **Story 2 (`story-change-my-mind.md`):** link the UX design in `context` and References.
- **Epic notes:** replace the "can move to a different week" open question with a Decision, and replace the photos decision with "photos out". Add "iOS first, Android a stretch".
- **Sally:** remove recipe photos and the photo-fallback tile from the design and prototype.
- **Mary:** her PRD's REQ-18 is accepted. Its "Changes to the parent" and open question list can be closed, and the PRD should say photos are out.

## For the facilitator

Sofia's branch cannot combine automatically with Mary's and Sally's. Two files conflict: `tickets/story-plan-a-meal-and-find-it-again.md` and `tickets/tickets.toml`. Please combine them using the section above. Sofia's branch as shared also holds three commits from Amelia that Sofia did not expect.
