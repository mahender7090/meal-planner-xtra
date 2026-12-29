# DESIGN v2: visual style of the meal planner

Applies to [prototype-v2.html](prototype-v2.html) and [all-screens-v2.html](all-screens-v2.html). Wording, states and behaviour are unchanged from v1; see [EXPERIENCE.md](EXPERIENCE.md). Colours and type are **placeholders**: no Xtra brand tokens were supplied, and no Xtra logo is used.

## Direction
A calm food-magazine feel: a deep teal header, warm paper background, serif headings and plain sans-serif text. Large rounded cards and pill buttons, easy to hit with a thumb.

## Tokens
| Role | Value | Use |
|---|---|---|
| Background | `#F7F3EC` | Page |
| Surface | `#FFFFFF` | Cards, panels |
| Ink | `#1E2A28` | Text |
| Muted | `#5A6663` | Secondary text |
| Primary | `#0E5C57` | Header, main buttons, selected items |
| Primary soft | `#E2F0EE` | Selected recipe, plus icon |
| Chosen | bar `#0E5C57`, chip `#DDF0EC` / `#0B4A46` | State "Chosen" |
| Proposed | bar `#D98A00`, chip `#FDEBC8` / `#6B3F00` | State "Proposed" |
| Suggested | bar `#8F88B5`, chip `#EDEAF5` / `#403A63`, dashed | State "Suggested" |
| Error | `#FDECEA` / `#8A1C14` | Failures |
| Notice | `#FFF4D6` / `#6A4800` | Notices |
| Focus ring | `#1D4ED8`, 3 px | Keyboard focus |

Type: headings `Georgia`, body `system-ui`. Sizes: page title 28, recipe name 29, section title 21, body 16, small 12 to 14. Radius: cards 16, buttons and chips fully round, header bottom 28, bottom sheet top 26.

## What changed from v1
| Area | v1 | v2 |
|---|---|---|
| Header | Light bar | Teal block with serif title and round week arrows |
| Day | White card per day | One row per day: big date on the left (today is a filled circle with "Today"), meals on the right |
| Meal | Outlined row | Card with a coloured edge per state, chip under the name, chevron |
| Add a meal | Text button in a dashed box | Text button with a plus circle |
| Recipe list | Plain rows | Cards with a category tag, yield and a round tick when selected |
| Choose a day | Drop-down | Seven day pills (Mon 4 … Sun 10), one tap |
| Add as | Square segmented control | Pill segmented control |
| Add panel | Flat strip | Bottom sheet with rounded top |
| Recipe details | Plain cards | Large serif name, 2×2 facts grid, dotted ingredient list, numbered steps in circles |
| Messages | Rectangle with "!" | Rounded panel with a round "!" icon, pill buttons |

## Accessibility kept
Contrast stays at 4.5:1 or better for text. Every control is at least 44 px. State is shown by icon, word and edge, never by colour alone. The date column is decorative (hidden from screen readers); each day keeps a real heading such as "Thursday 7 January, today". Day pills are buttons with full names ("Tuesday 5 January") and a pressed state.

## Open
- Replace the placeholder colours and fonts when Xtra brand tokens exist.
- Day pills are tight at 320 px width (about 44 px each); check on the smallest target phone.
- Not tested with a screen reader or on a real device.
