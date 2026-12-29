# Copy and accessibility review of the demo (v1.2)

Scope: every visible and spoken text in `prototype.html`, all three screens and all 23 states.
Method: read every string as a first-time customer, then measured contrast, heading structure, target size and control names in the browser. Result: no contrast below 6:1, one `h1` per screen and state, every control at least 44 px and named, no script errors.

## Copy changes
| # | Where | Before | After | Why |
|---|---|---|---|---|
| 1 | Week header | "Week 1 · 4–10 January 2027" and "2027-W01" | "4–10 January 2027" with "Week 1" underneath | The ISO code is a technical term. Dates are what people look for. |
| 2 | Week view, labels | Three chips with no explanation | "What do these labels mean?" opens a list: Chosen = you decided to cook this. Proposed = your household can vote on it. Suggested = someone else suggested it, it waits for your approval. | "Proposed" and "Suggested" sound alike and users cannot guess the difference. Collapsed so it does not push the days down. |
| 3 | Day with meals | "+ Add a meal" | "+ Add another meal" | Tells the user the day already has a meal. |
| 4 | Week arrows | "Previous week" / "Next week" | Spoken as "Previous week, 28 December to 3 January" / "Next week, 11 to 17 January" | A screen reader user learns where the arrow goes. |
| 5 | Add screen intro | none | "Choose a recipe, then pick the day." | Shows the order of the two steps. |
| 6 | Day hint | "Only days of Week 1 (4–10 January)." | "You can choose any day from 4 to 10 January." | Says what is possible instead of what is not. |
| 7 | Proposed help | "Open for your household to vote on." | "Your household can vote on it." | Shorter, same wording as the label list. |
| 8 | Recipe detail fact | "Serves" | "Portions" | The catalogue also says "25 stuks", and "Serves 25 stuks" reads wrongly. |
| 9 | Recipe detail source | "Source:" | "Based on:" | Plainer, and matches the data field `isBasedOn`. Still plain text, never a link. |
| 10 | Recipe not found (3 places) | "not in the catalogue" | "no longer available" | "Catalogue" is a system word. One phrase now used in the week row, the add message and the details message. |
| 11 | Details cannot load | "...The recipe details aren't saved in your plan, so they need the recipe catalogue." | "...We just can't show the recipe at the moment." | The explanation was about the system, not the user's next step. |
| 12 | Week step failed | "We couldn't open week 2026-W53. You are still on week 2027-W01." | "We couldn't open 28 December – 3 January. You are still on 4–10 January." | No codes in messages. |
| 13 | Prototype toast | "Week stepping is US-02 and is not part of these three screens." | "Week stepping isn't part of this prototype yet." | No ticket numbers in screen text. |

## Accessibility changes
| # | What | Change |
|---|---|---|
| 1 | Error and notice banners | A hidden "Error." or "Notice." is read first, so the type is not only a colour and an "!" icon. |
| 2 | Recipe list | Radio roles without arrow-key support replaced by buttons with a pressed state, which work with Tab, Space and Enter. |
| 3 | Day cards | Seven named regions made screen readers announce seven landmarks. They are now plain sections with a heading each. |
| 4 | Screen changes | Focus moves to the page title, and the browser tab title changes ("My meal plan", "Add a meal", "Recipe details"). |
| 5 | Recipe details | "Recipe details" is now the page `h1`; the recipe name is an `h2`. |
| 6 | Touch targets | Category chips and banner buttons raised from 40 to 44 px. |
| 7 | Meal rows | Spoken as "Pompoenrisotto met pecorino, chosen. Opens the recipe." |

## Checked and fine
- Contrast (ratio): body text 13.9, muted text 6.0, green on cream 6.0, Chosen 8.2, Proposed 6.6, Suggested 8.0, error 7.8, notice 7.5.
- Dutch recipe text is marked `lang="nl"`; screen text stays English.
- State is shown by icon and word, never by colour alone.
- Empty days say "Nothing planned yet" in normal text, not as an error.
- Reduced-motion setting is respected; focus rings are visible.

## Still open
1. **"Suggested" and "Proposed" depend on people the demo does not show** (a second user, voters). The explanations are written for the final product. Check them with a user test.
2. **Dutch category names** (Hapje, Voorgerecht, Hoofdgerecht, Dessert) are catalogue content and stay Dutch. English-only users may not know them. Add an English hint only if the team decides to.
3. **The reading order of the add screen on a phone**: the panel sits at the bottom after eleven recipes. Fine for a keyboard user; worth a test with a screen reader.
4. **Screen reader and real-device testing** has not been done. The checks above are measured in the browser only.
