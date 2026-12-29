# Error and edge-case messages: every case found in the documentation

Status: draft, 2026-12-29. Sources: PRD v1.5.0, solution design v5.1, US-01 spec, analyst examples, handoff, PM answers, requirements workbook (user stories, business requirements, test cases).
Screen text is English. Recipe names stay Dutch, also inside messages.
**Wording marked (doc)** is quoted from the documents. All other wording is my proposal.
**Status:** ✅ designed in the prototype · ➕ not designed yet · ❓ blocked by an open decision.

## Writing rules for every message
1. Say **what happened**, **what it means for the plan**, and **what to do**. Never show status codes (400, 503) or technical terms.
2. A failure never changes what is shown as saved (BR5). The last saved plan stays on screen.
3. One failing capability shows one message; the rest of the screen keeps working (design: failure paths).
4. Errors use `role="alert"`. Every message with a way forward has a button ("Try again", "Back to my week").

## A. Week view (US-01, US-02)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| A1 | Planning service or identity service down, or no answer in time (503) | REQ-11 | **"We can't show your plan right now."** / "Your saved meals are safe. Please try again in a moment." [Try again]. No days shown. | ✅ |
| A2 | Recipe catalogue down: week loads, names empty, "names missing" flag | REQ-12 | Banner **"Recipe names can't be loaded right now."** / "Your meals are still planned on the right days." [Try again]. Each meal: "Recipe name unavailable" and keeps its state chip. | ✅ |
| A3 | Only **one** recipe id is unknown (recipe left the catalogue); others load fine | REQ-06, BR2 (not stated) | That meal shows **"Recipe no longer available"**; the others show names. No banner. | ➕ |
| A4 | Week in the address is invalid (`2027-W53`, `2027-W1`, `2027-w01`, `2027W01`, `2027-W00`) | REQ-03, REQ-10 (400) | **"We can't open that week."** / "Go to this week to see your plan." [Go to this week]. | ➕ |
| A5 | Stepping to another week fails to load | US-02 | Stay on the current week and show **"We couldn't open 28 December – 3 January. You are still on 4–10 January."** [Try again]. | ➕ |
| A6 | Loading takes too long | REQ-11 ("no answer in time") | After the wait limit, switch from the loading state to A1. The limit is not defined; ask the developer. | ➕ |
| A7 | Empty week | REQ-07, BR3, example 9.1 | **No message.** "Nothing planned yet" is normal, and looking at a week creates no plan. | ✅ |
| A8 | Week crossing New Year (1–3 January 2027 is 2026-W53) | INV-20, example 7.5 | No message. The label must say 2026-W53 and 28 December to 3 January. | ✅ |

## B. Add a meal (US-03, US-04, US-07)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| B1 | Saving fails | REQ-3.3, example 11.4 | **"We couldn't save this meal."** / "It was not added, and the rest of your week is unchanged. Please try again." Selection kept, [Try again]. | ✅ |
| B2 | No answer after pressing Save: the meal **may** have been saved | REQ-11, INV-23 | **"We couldn't confirm that your meal was saved."** / "Check your week before you try again." [Back to my week]. Trying again is safe: a second identical save creates one meal only (INV-23). | ➕ |
| B3 | Save pressed twice | INV-23, PM answer Q4, REQ-2.7 | **No message.** Button shows "Saving…" and is disabled; one meal only. | ✅ |
| B4 | Recipe not in the catalogue (example 8.2) | INV-8, BR2, REQ-2.3 | **"We couldn't add this meal."** / "That recipe is no longer available, so it was not added." (adapted from the analyst's rule 8.2: "no longer available" instead of "catalogue"). [Choose another recipe]. | ➕ |
| B5 | The buche in `pending/` selected (example 8.3) | BR2 | Never offered in the list, so no message from the screen. The server refuses with B4 if it arrives anyway. | ✅ |
| B6 | No recipe chosen (example 8.4) | analyst assumption | The add panel only appears after a recipe is picked, so this cannot happen. If a build shows the button earlier: **"Choose a recipe first."** | ✅ |
| B7 | Date outside the open week (examples 7.3, 7.4: 3 or 11 January in 2027-W01) | BR1, REQ-2.3 | The day select lists only the seven days, so this cannot happen from the screen. Server safety net: **"That day is not in this week, so the meal was not added."** | ✅ |
| B8 | Recipe list cannot load | REQ-11 | **"We can't load the recipes right now."** / "Nothing was added to your week." [Try again]. | ✅ |
| B9 | Recipe list loads but is empty | not documented | **"There are no recipes to choose from right now."** [Back to my week]. | ➕ |
| B10 | Same recipe, same day, **same slot** refused | REQ-2.7 (workbook), PO answer SD-Q4 | **"This recipe is already planned for dinner on Tuesday 5 January."** / "Choose another meal slot or another recipe." Nothing saved. | ❓ |
| B11 | Same recipe, same day | INV-23 (PRD) vs REQ-2.7 (workbook) | **Documents disagree.** The PRD allows it with no limit. The workbook and the PO allow it only in different slots. The design needs one answer (handoff Q22). | ❓ |
| B12 | Another browser tab already changed this week | INV-11 | No documented rule. If the server rejects the save: B1. | ➕ |
| B13 | A non-planner tries to add as Proposed or Chosen | D4, D8 | Should not be possible in the screen. Server refusal: **"Only the planner can do this."** | ➕ |

## C. Recipe details (US-08)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| C1 | Catalogue cannot be reached when opening a meal | REQ-12, REQ-4.3 | **"We can't load this recipe right now."** / "Your meal is still planned on Tuesday 5 January. We just can't show the recipe at the moment." [Try again]. | ✅ |
| C2 | The recipe is no longer in the catalogue | BR2 | **"This recipe is no longer available."** / "Your meal is still planned on Tuesday 5 January." [Back to my week]. Remove is offered once US-10 exists. | ➕ |
| C3 | The meal no longer exists (removed in another tab) | BR6 | **"This meal is no longer in your plan."** [Back to my week]. | ➕ |
| C4 | Recipe has no ingredients or no steps (like the title-only buche) | data README | The section shows **"Not provided"** instead of an empty box. Hide the Source line when there is no `isBasedOn`. | ➕ |
| C5 | Names missing in the week, user taps the meal | REQ-12 | Goes straight to C1. | ✅ |
| C6 | Tap on the source | INV-5 of the brief | It is plain text, so nothing happens and nothing is fetched. | ✅ |

## D. Move and remove (US-10, next slice)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| D1 | Move to a day outside the week (example 12.3) | BR1 | Not offered (only seven days). Safety net: **"Meals can only move within the same week."** The meal stays. | ➕ |
| D2 | Move or remove fails | BR5, BR6 | **"We couldn't move this meal. It is still on Wednesday 6 January."** (or "remove"). [Try again]. | ➕ |
| D3 | Remove a **proposed** meal while voting is open | INV-17, D9 | Confirm first: **"Removing this meal also deletes its votes."** [Remove] [Keep]. Voters see a notice (E4). | ➕ |
| D4 | Move a proposed meal | INV-17 | No message. Votes stay. | ➕ |

## E. Share and vote (E02, later)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| E1 | Link unknown, expired (7 days) or turned off | INV-16, D10 | **"This link is no longer active."** (doc). No plan data shown. | ➕ |
| E2 | Voting closed (hour over, planner closed it, or the planner chose) | INV-3, INV-24, REQ-8.5 | Read-only view with all votes by name and **"Voting has closed."** (doc). | ➕ |
| E3 | A vote is sent after the window closed | REQ-8.5 | **"Voting has closed. Your vote was not counted."** | ➕ |
| E4 | Planner removed a proposal while you were voting | INV-17, D9 | Notice until the window closes: **"The planner removed *recipe name*, so its votes were deleted."** | ➕ |
| E5 | Plan service unreachable on the vote page | D6 | **"We can't load the meals right now, so you can't vote yet."** [Try again]. | ➕ |
| E6 | Two voters with the same name | D11 | No message. Shown as "Sam" and "Sam (2)". | ➕ |
| E7 | Voter changes a vote | INV-2 | No message while the window is open. The new vote replaces the old one. | ➕ |
| E8 | Voter tries to add, suggest or productise | INV-5, REQ-8.6 | Those controls do not exist on the vote page. Server refusal if forced: **"You can only vote with this link."** | ➕ |
| E9 | Planner tries to reopen a closed window | D10 | **"Voting has closed and can't be reopened."** | ➕ |
| E10 | Nobody voted | INV-3a | Planner sees **"Nobody voted. You can choose a meal yourself."** | ➕ |
| E11 | Tie | INV-14 | **"These meals are tied. You decide."** Not an error. | ➕ |
| E12 | Suggest, approve or reject fails | D8 | Same pattern as B1: "We couldn't save this. Nothing changed." | ➕ |

## F. Productise and basket (E03, E04, later)
| # | Edge case | Source | Message and behaviour | Status |
|---|---|---|---|---|
| F1 | Plan changed after the list was made | D13 | **"Plan changed, refresh."** (doc). The list is never altered silently. | ➕ |
| F2 | Item with no matching product | INV-26, REQ-15.4 | Line marked **"no product found"** (doc). It is not sent to the basket, and the user is told. | ➕ |
| F3 | Unit does not match the pack unit | D13 | Same as F2. | ➕ |
| F4 | Basket unavailable | design, failure paths | **"We can't reach the basket right now. Your list is kept."** [Try again]. | ➕ |
| F5 | No chosen meals (only proposed or suggested) | D13 (chosen meals only) | **"Choose at least one meal to make a list."** | ➕ |
| F6 | People count is 0, negative, not a number or very large | not documented | No rule exists. Needs a decision from the PM (limits). | ❓ |
| F7 | Ingredient with no quantity (peper, nootmuskaat) | INV-18 | Shown as **"to taste"** (doc). Not an error. | ➕ |

## Documentation conflicts and gaps found
1. **Same recipe twice on one day:** PRD INV-23 allows it; the workbook REQ-2.7 and the PO allow it only in different slots; solution design Q4 still lists it as open; slots are open question 22. This decides B10 and B11.
2. **Wait limit** before a slow answer becomes an error is not defined (A6).
3. **People-count limits** are not defined (F6).
4. **Out-of-week messages** are a proposal from the analyst, still "to confirm with the team" (B4, B7).
5. **Wording** of "voting has closed" and "no longer active" is quoted from the design, not yet confirmed by the PM.
