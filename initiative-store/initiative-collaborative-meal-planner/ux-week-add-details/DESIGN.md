# DESIGN: visual system of the meal planner (v4)

Source of truth for the look of the user app. Applies to [prototype-v5.html](prototype-v5.html) (v4 is kept as the previous version). Behaviour, states and wording are in [UX-SOLUTIONS.md](UX-SOLUTIONS.md), which also gives the reasoning behind the choices.

**Status of the values.** The look follows the Xtra app reference (`meal-slots-prototype-v2.html`). The colours were estimated from that screenshot; no official Xtra token set was supplied. The primary teal was darkened for contrast (see Colour). No Xtra logo is used. Treat every value below as a token to swap when brand tokens arrive.

## 1. Principles
1. One thumb, one hand: every control is at least 44 x 44 px with at least 8 px between neighbours.
2. Calm and food-first: white surface, soft teal, grey section bars, rounded corners.
3. State is never colour alone: Chosen, Proposed and Suggested each have an icon, a word and a colour.
4. Screen text is English; recipe text is Dutch and is marked `lang="nl"`. No photos (the catalogue has none).
5. Nothing is hidden by a phone: safe areas are respected on top and bottom.

## 2. Colour
| Token | Value | Use | Contrast |
|---|---|---|---|
| `--ink` | `#2b3350` | Text, selected segment | 12.4:1 on white |
| `--mute` | `#5a617f` | Secondary text, labels | 6.1:1 on white, 5.3:1 on the grey bar |
| `--teal-d` (primary) | `#276b64` | Buttons, links, selected day pill, today marker | 6.2:1 white on it |
| `--teal-h` | `#1f5a54` | Button hover | 7.9:1 white on it |
| `--teal` | `#4ba59c` | Decoration only: dots, borders, tile icons, illustration | 2.9:1, never for text |
| `--tint` | `#e3f3f0` | Selected day, secondary button, tile background | primary on tint 5.4:1 |
| `--bar` | `#eceef6` | Section bar, segmented control background | |
| `--line` | `#dfe3ee` | Borders and dividers | |
| `--chosen` | chip `#dcf0ec` / text `#0b4a46`, dot `#276b64` | State Chosen | 8.5:1 |
| `--proposed` | chip `#fdebc8` / text `#6b3f00`, dot `#d98a00` | State Proposed | 7.7:1 |
| `--suggested` | chip `#edeaf5` / text `#403a63`, dot `#8f88b5`, dashed border | State Suggested | 8.8:1 |
| `--error` | bg `#fdecea`, text `#8a1c14`, border `#f0b8b2` | Failures | 8.1:1 |
| `--warn` | bg `#fff4e0`, text `#7a4300`, border `#ebd18a` | Notices | 7.3:1 |
| Scrim | `rgba(30,35,60,.5)` | Behind sheets | |
| Focus ring | 3 px `--ink`, 2 px offset | Keyboard focus on every control | |

Rule: text on white must be at least 4.5:1; all text pairs above are at least 5.3:1. Disabled button text `#3c4360` on `#c4cad8` is 5.9:1.

## 3. Typography
Font stack: `"Neue Haas Grotesk Display Pro"` (Medium 500 for titles and buttons, Roman 400 for body) with fallback `"Helvetica Neue", Helvetica, Arial, sans-serif`. The font files are not bundled; if they are not installed the fallback is used. Only weights 400 and 500 are used.

| Role | Size | Weight |
|---|---|---|
| Page title (h1) | 22 px (1.375 rem) | 500 |
| Sheet / pane title (h2) | 20 px (1.25 rem); pane 22 px | 500 |
| Empty-state title | 23 px (1.4375 rem) | 500 |
| Section heading in details | 17 px | 500 |
| Body, buttons | 16 px | 400 / 500 |
| Secondary, hints, bar text | 14 to 15 px | 400 |
| Smallest (chips, caps labels, tab labels) | 12 to 13 px | 500 / 400 |

All sizes are in `rem`, so they scale with the user's text size (tested at 100, 150 and 200%). Line height 1.4 for body. Recipe text lines stay under about 66 characters in the desktop pane.

## 4. Spacing, shape, elevation
- Grid: 8 px. Common steps: 4, 8, 12, 16, 24.
- Screen margins: 16 px on phone; 24 px on tablet and desktop; always at least the safe-area inset.
- Radius: 12 px (cards, buttons, inputs, tiles), 10 px (category buttons), fully round for chips, segmented control and round icon buttons, 24 px top corners on sheets, 34 px phone frame (prototype only).
- Elevation: only the sheet (over a scrim) and the toast. No other shadows.
- Dividers: 1 px `--line`.

## 5. Touch targets and safe areas
- Minimum target: 44 x 44 px (WCAG 2.5.5 AAA). Never below 24 x 24 px (WCAG 2.5.8 AA). Android guidance is 48 dp; 44 px is our floor, 52 px for primary buttons.
- Gap between targets: 8 px.
- Day strip: 7 pills of at least 44 px with 8 px gaps (356 px). Below about 390 px width the strip scrolls sideways and keeps the selected day in view.
- Day pills in the Add sheet: 7 in a row from about 356 px of width, otherwise 4 + 3.
- Safe areas: `viewport-fit=cover`, `env(safe-area-inset-top/bottom/left/right)` used with `max()`. Top: the header row starts below the status bar / Dynamic Island. Bottom: the tab bar and sheets add the bottom inset so nothing sits in the iPhone home-indicator or Android gesture area. Do not put padding on fixed bars with a raw value; always `max(minimum, inset)`.
- The prototype toolbar can simulate iPhone (54 px top, 34 px bottom) and Android (28 px top, 24 px bottom). These numbers are illustrative, not official; verify on real devices.

## 6. Layout by width
| Width | Layout |
|---|---|
| Phone, under 600 px | One column. Day strip, grey day bar, meals, button above a tab bar. Add and Recipe details open as a bottom sheet (92% high). |
| Tablet, 600 to 1199 px | Same as phone, wider (max 768 px), 24 px margins, 7-column day strip. |
| Desktop, 1200 px and up | Two panes in a 1120 px container. Left: week bar, day strip, meals of the selected day. Right: sticky pane showing Add, Recipe details, or "Nothing open". Header on one row. Stacks to one column if the window is narrow. |

## 7. Components
Names match the class names in the prototype so developers can map them.

| Component | Class | Anatomy and rules |
|---|---|---|
| App header | `header.top`, `.statusbar`, `.hdr` | Status bar (phone only, decorative), then back, title (h1), History, Plan options (round 44 px icon buttons), then the week bar. Back, History and Plan options are placeholders in the prototype. |
| Week bar | `.weekbar` | Previous and next arrows (44 px), centred label: bold date range, "Week 1" below. Arrow labels name the week they open. |
| Day strip | `.days`, `.day` | Weekday, day number, up to three state dots. Selected = tint background with teal border (`aria-pressed`). Today = number in primary, underlined, `aria-current="date"`. Label example: "Thursday 7 January, today, 2 meals planned". |
| Section bar | `.bar` | Grey bar: full date (h2) with "· Today" and the recipe count. |
| Meal-time bar | `.bar.slotbar`, `.addrow` | Lighter bar per meal time (h3: Breakfast, Lunch, Dinner) with its recipe count, then its rows, then a 44 px "Add to lunch" / "Add another to dinner" row. Empty meal times show the quiet (grey) add row. Recipes inside a meal time are sorted by course. |
| Course tag | `.cat-tag` | Small grey tag with the Dutch course name (Hapje, Voorgerecht, Hoofdgerecht, Dessert) on every recipe row and option. Describes the recipe, not the time of day. |
| Meal row | `.entry`, `.tile`, `.chip` | 56 px tile (dish icon, no photo), Dutch recipe name, state chip, chevron. Whole row is one button that opens details. |
| State chip | `.chip.chosen / .proposed / .suggested` | Icon + word: "✓ Chosen", "◔ Proposed", "✎ Suggested" (dashed border). One line, never wraps. |
| Label legend | `details.key` | "What do these labels mean?" explains the three chips. Suggested is split over two lines: "Someone else suggested it." / "It waits for your approval." |
| Primary button | `.btn` | Full width, 52 px high, primary background, white text, 12 px radius. Hover darker. Disabled = grey with dark text and a progress cursor. |
| Secondary button | `.btn.sec` | Tint background, primary text, 48 px high. |
| Link button | `.link` | Primary text, 44 px high ("Change"). |
| Close button | `.close` | Outlined pill, 44 px. |
| Bottom sheet | `.sheet`, `.scrim`, `.grab`, `.sheet-scroll` | Slides up over a scrim, rounded top, grab handle, title, scrolling content, `role="dialog"` and `aria-modal`. The page behind is `inert`. Escape, Close, Cancel and the scrim close it. |
| Course filter | `.cat` | Label "Filter recipes by course", then a wrapping row of outlined chips: All recipes, Hapje, Voorgerecht, Hoofdgerecht, Dessert. Selected = tint + teal border. Only filters the list; never sets the meal time. |
| Recipe option | `.opt` | Small tile, Dutch name, category tag, portions, round tick when selected. |
| Picked recipe | `.picked` | Tint card with the chosen recipe and a "Change" link; replaces the list once a recipe is picked on phone. |
| Day pills (form) | `.dpill`, `.dpills` | Weekday + number; selected = primary background, white text. |
| Segmented control | `.seg` | Always with a label and a hint. First slice: **Meal time** (Breakfast / Lunch / Dinner, chosen after the day). The second use, **Add as** (Chosen / Proposed), is hidden until sharing and voting (E02): meals are always added as Chosen. Selected = ink background. Wraps on narrow widths. Never used for the course filter. |
| Banner | `.banner.error / .warn` | Icon, bold title, one sentence, optional "Try again" button. Error uses `role="alert"`, warning `role="status"`; a hidden "Error." / "Notice." prefix is read by screen readers. |
| Empty state | `.empty` | Illustration, title, one sentence, one button. Variants: empty week, empty day, no recipes. |
| Skeleton | `.skel` | Grey shimmer blocks while loading; no shimmer if reduced motion is on. |
| Toast | `.toast` | Dark pill with a short confirmation. Also read through a polite live region. |
| Sheet actions | `.sheet-actions`, `.btnrow` | Fixed footer of a sheet or pane with the actions of that view. Recipe details: **Choose this meal** (primary, only on a proposed meal, with the hint "Other proposed meals on this day stay proposed."), then **Move** (secondary) and **Remove** (danger outline) side by side. |
| Danger button | `.btn.danger`, `.btn.danger.solid` | Outlined red (`#8a1c14` on white, 8.1:1) for the entry point "Remove"; solid red with white text only on the confirmation button "Remove meal". Never the first or default action. |
| Move sheet | `movePart()` | Card with the recipe and "Now: Thursday 7 January, dinner"; **New day** (day pills) and **Meal time** (segmented control), both prefilled with the current values; hint "Only this meal moves. Your other meals stay as they are."; Move meal is disabled until something changes. |
| Remove sheet | `removePart()` | Title "Remove this meal?", card with the meal and where it is, one sentence ("This takes the meal out of your plan. The recipe stays in the catalogue, and your other meals stay as they are."), solid red "Remove meal" and "Keep it". |
| Tab bar | `.tabs` | Home, Shop, Lists, Profile. Reference chrome only; not part of this slice, hidden from assistive tech in the prototype. |
| Details | `.facts`, `.fact`, `.ing`, `.steps`, `.source` | Fact tiles (Planned for, Status, Category, Portions), bulleted ingredients, numbered steps, source line "Based on: <url>". Missing parts show "Not provided". |

## 8. Motion
- Sheet opens: slide up 300 ms ease-out, scrim fades in 250 ms. Sheet closes: slide down 220 ms, then the week view returns.
- Desktop pane content: slides in from the right, 280 ms.
- Day change: meals fade in and rise 8 px, 220 ms.
- Toast fades in, 200 ms.
- Motion only runs when the view changes, not on every tap inside a sheet. With "reduce motion" on, all of it is off and views change at once.

## 9. Accessibility checklist
- One h1 per state; sheet and pane titles are h2. Focus moves to the sheet or pane title when it opens, and to the h1 when it closes. Focus stays on the control you used when the screen redraws.
- Skip link "Skip to the week". Escape closes a sheet.
- Every button has an accessible name that includes the day or recipe it acts on.
- State is announced in the label ("…, chosen. Opens the recipe.").
- `prefers-reduced-motion` respected. Text scales to 200% without overlap or sideways scroll.
- Tested in the prototype: 216 combinations of screen state x width (phone, tablet, desktop) x text size (100, 150, 200%): no horizontal overflow, every control at least 44 px, one h1.
- Not yet tested: real iPhone and Android devices, a screen reader, landscape, the on-screen keyboard.

## 10. Not decided yet
- Meal times are in the design (Breakfast, Lunch, Dinner; INV-28). Open: whether snack times are needed, and the PRD wording (handoff Q22). Course (filter) and meal time (when eaten) are kept apart, see [UX-SOLUTIONS.md](UX-SOLUTIONS.md).
- Real brand tokens and the Neue Haas Grotesk font files.
- Final illustration artwork (the empty-state drawing is a sketch).
- Approve / reject UI for suggested meals, and the return of the "Add as: Chosen | Proposed" control with E02.
