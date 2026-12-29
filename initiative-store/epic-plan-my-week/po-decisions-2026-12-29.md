# PO decisions, 2026-12-29

Made by the assistant for Sofia (Product Owner) on her instruction to accept the team's changes. Sofia can reverse any of them.

| # | Question | Decision | Source |
| --- | --- | --- | --- |
| 1 | Move across weeks | Yes, to any week | UX proposal, accepted |
| 2 | Recipe photos | In, as REQ-19 in story 1. The photo-fallback tile is the minimum. Photo files and Xtra's right to use them are open. | UX proposal, accepted; Sally's REQ-19 |
| 3 | Confirm removal and Undo | Accepted: REQ-18 (confirm, then Undo for 5 seconds), REQ-20 (Undo restores) | UX proposal and Mary's PRD |
| 4 | Failed move or remove | REQ-21, from Mary's gap list | Mary's PRD |
| 5 | After Save | Return to the week and show the new meal | Brief, customer journey |
| 6 | Platform | Native mobile app, Expo React Native. iOS simulator first, Android a stretch. | Architecture AD-1, UX design |
| 7 | OKR-3 repeat planning | Out of the exercise, unowned | Brief |

## Requirement numbers

REQ-19 is Sally's recipe photos requirement, so Undo restores moved to REQ-20 and the failed move or remove to REQ-21. Story 2 covers REQ-15 to REQ-18, REQ-20 and REQ-21. Story 1 covers REQ-01 to REQ-14 and REQ-19. Mary's PRD still says REQ-18 is proposed and lists only REQ-01 to REQ-17; she should update it.

## Merge state

The team's changes are now in these local files: the epic, story 1, the plan, and the new PRD and UX design folders. Where the team and Sofia's versions differed, the team's version was kept, except for the old "browser" wording, which is replaced by "mobile app".

Git still sees the branches as unmerged, so the facilitator must combine them. Sofia's files already hold the combined result, so this should be a quick step.

## Review of the team's requests

| Request | Outcome | Reason |
| --- | --- | --- |
| Split story 1 (Mary) | Declined | The PO decided the first story covers Q1 to Q3 together, so the split would leave a very thin second slice. Revisit if story 1 proves too big. |
| Photos need a check (Mary gap 1) | Accepted | Fallback tile check added to story 1. |
| REQ-12 check says browser (gap 2) | Done | Wording says mobile app. |
| REQ-13 check method (gap 3) | Accepted | Now an automated test with an injected failing store. |
| Architecture in story context (gap 4) | Done | Both stories link it. |
| Design assumptions A1 to A20 (gap 5) | Accepted, with A11 only once photo rights are confirmed; A14 and A16 parked | They match the brief. |
| Define "without help" and "correctly name" (gap 6) | Defined in the epic notes | Needed to score OKR-1 and OKR-2 the same way twice. |
| New Year date test first (gap 7) | Noted in story 1 | |
| Single device, no sync (PRD OQ-5) | Accepted | One simulated customer. |

## Still open

- Photo source and Xtra's right to use the photos.
- OKR-3 owner (out of the exercise).
- Go or no-go rule and cost (sponsor).

## Follow-up for the plan (tickets.toml)

Sofia chose to keep Sally's version of `tickets/tickets.toml` unchanged to avoid a conflict. After the branches are combined, update two lines:
- Story 1, `verify`: "restart the browser" should read "restart the mobile app".
- Story 2, `covers`: add REQ-18, REQ-20 and REQ-21 so it matches `story-change-my-mind.md` and the epic. The coverage check flags this mismatch until then.
