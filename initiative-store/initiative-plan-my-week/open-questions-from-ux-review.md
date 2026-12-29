# Open questions from the UX and requirements review: Plan my week

Raised by Radha Krishna Maddukuru (quality, security, performance and run readiness) on 2026-12-29, after reading the UX epic (EXPERIENCE.md, wireframes) against stories 1 and 2 and the move/remove story. Companion to `open-questions-by-role.md`. Each owner: answer under your name, record the answer as a dated `Decision:` in the ticket or UX file it affects, and tell the person who asked.

Reviewed: `ux-epic-plan-meals-on-a-week.md`, `EXPERIENCE.md`, `wireframes/plan-my-week-wireframes.html`, the three stories, the architecture spine. **Not reviewed:** `DESIGN.md` and `mockups/week-plan-prototype.html`.

Result: every requirement (E01-REQ-01 to 15, E02-REQ-01 to 08) maps to a screen, a state or a non-UI rule. The items below are gaps or conflicts inside that coverage.

## UX Designer (Sally)

| # | Question | Why it matters |
| --- | --- | --- |
| RV-UX-1 | The Week screen lists only the selected day's meals. Other days show a dot. Should each day tile show its meal names, so the week reads at a glance? | E01-REQ-01 says each planned meal is listed under its date, and OKR-2 needs a day's meal found in 30 seconds. |
| RV-UX-2 | Wireframe B1 truncates "Hasselbackaardappelen met gegrilde halloumi…", but EXPERIENCE.md says names must not truncate and must stay exactly as in the catalogue. How do long names wrap on the list, the meal card and the sheets, including at large text size? | Content must match the catalogue. Needs one rule that tests can check. |
| RV-UX-3 | Please add wireframes for: already planned on a Move (E02-REQ-04), recipe not in catalogue (E01-REQ-10), the confirmation notice, "couldn't load your plan" (if kept), and an empty week after stepping. | These states exist only as text. Testers and developers cannot compare them to a picture. |
| RV-UX-4 | When a double tap saves successfully and a second request returns "already planned", does the customer see a warning after a success? What does the screen show in that case? | A false warning after a good save would look like a failure (INV-5, INV-8). |
| RV-UX-5 | Is there a way to jump back to the current week after stepping away? | Not required, but affects the first-use time target (OKR-1). |
| RV-UX-6 | The day is chosen first, then the recipe (UX-4), but the brief's journey is recipe first, then date. Please confirm with the team and note the final order. | Changes the end-to-end test scripts. |

## Product Owner (Sofia / Rama)

| # | Question | Why it matters |
| --- | --- | --- |
| RV-PO-1 | Does removing a meal ask for confirmation (UX-2)? The UX proposes one confirmation. The move/remove story says to remove at once until decided. | The acceptance check and test differ. |
| RV-PO-2 | Do you want requirements for "couldn't load your plan" and "clock rolls into a new week while a sheet is open"? Neither is in any story. | Without a requirement, there is nothing to test or accept. |
| RV-PO-3 | The stories say "quit and reopen the browser or app in a normal window at the same address". The stack is now a React Native phone app, a GraphQL BFF and a .NET backend with SQLite. Please reword "restart" (the architecture spine says all three tiers). | Tests for E01-REQ-12 and E02-REQ-08 cannot be written to the current wording. |
| RV-PO-4 | Please confirm whether tapping a day to see its meals is acceptable for R1, or whether the week must show meal names on each day (see RV-UX-1). | Decides whether this is a design change or a story change. |
| RV-PO-5 | Requirement IDs repeat: E01-REQ-01, -05 and -08 each appear on two rows, and both stories carry `id: 1`. Can each row get its own ID? | A test cannot trace to one requirement. |
| RV-PO-6 | Story 1 has 12 requirement groups at medium risk. Do you want to split it (see the week, plan a meal, refuse bad input, keep the plan)? | Each part could be built, tested and accepted separately. |
| RV-PO-7 | There are no non-functional requirements (performance, security, availability, supported devices). Please agree targets or confirm the ones proposed in `test-strategy.md` sections 13 to 15. | Performance and security tests have no pass or fail line. |

## Architect (Winston / Rama)

| # | Question | Why it matters |
| --- | --- | --- |
| RV-ARCH-1 | The day picker offers only the seven days of the open week, so "outside the week" (E01-REQ-09) cannot occur through the UI. Confirm it is tested at BFF and backend level, and that the backend returns the outside-week outcome for any date. | Defines which layer this check lives in. |
| RV-ARCH-2 | Can the backend and BFF expose a way to make storage fail on demand (a test setting), and can the app accept an injected "today"? | Needed for fault-injection (E01-REQ-11, E02-REQ-07) and for fixed-date tests (2026-W53 boundary). |
| RV-ARCH-3 | Do Android and iOS emulators and the .NET and Node SDKs run on the locked-down work laptops? If not, what is the fallback for running the end-to-end check? | The demo and tests need a runnable environment. |
| RV-ARCH-4 | What are the targets for response time of the BFF and backend on localhost, and what is the log format? | Performance and run-readiness tests need them. |

## How to answer

Reply by adding a dated `Decision:` line under the matching ID in this file, or in the ticket named above, and tell Radha Krishna so the test strategy can be updated.
