# UI guidelines: mobile (iPhone, Android) and desktop

Status: draft v1, 2026-12-29. Built from web research and checked against `prototype-v2.html`.
**How sure is each rule?** ✅ read on the official page · 🔎 from search results only, not opened in full · ⚠️ our own choice, not a platform rule.

## 1. Touch and pointer targets
| Rule | Value | Source | Sure? |
|---|---|---|---|
| iOS minimum control size | 44 × 44 pt | Apple, "Formatting content" tips | 🔎 |
| Android minimum touch target | 48 × 48 dp, with 8 dp or more between targets; the icon may be 24 dp with padding making up the rest | Google accessibility help | 🔎 |
| WCAG 2.2 minimum (AA) | 24 × 24 CSS px, or enough spacing | W3C 2.5.8 | 🔎 |
| WCAG 2.2 enhanced (AAA) | 44 × 44 CSS px | W3C 2.5.5 | 🔎 |
| **Our rule** | **48 × 48 px on touch, at least 8 px between neighbouring targets.** 44 px is the floor only where space is truly tight. | the strictest of the four | ⚠️ |
| Desktop pointer | Keep 44 px for anything that must also work by touch. Pure mouse-only controls may be 32 px but never below 24 px. | WCAG | ⚠️ |

## 2. Safe areas: Dynamic Island, notch, home indicator, Android bars
- **What the platforms say.** Apple: a safe area is the part of a window not covered by hardware such as the Dynamic Island, or by a bar; respect it so nothing important is hidden ✅. Android: draw backgrounds under the system bars, but keep text and buttons inside the *system bar*, *system gesture* and *display cutout* insets; do not place tap or drag targets under gesture insets ✅.
- **Gesture navigation (Android, and the iPhone home indicator):** leave room at the bottom so people do not trigger the system gesture when they reach for a button ✅ (Android) / 🔎 (Apple).
- **No numbers to copy.** Neither official page gives pixel sizes for the Dynamic Island or gesture areas. Never hard-code them; always read them from the device (below).

**For our web prototype**
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```
```css
/* header: colour runs to the top edge, content stays below the island/status bar */
header.top { padding-top: max(20px, env(safe-area-inset-top)); }
/* side insets matter in landscape */
main, header.top { padding-left: max(18px, env(safe-area-inset-left));
                   padding-right: max(18px, env(safe-area-inset-right)); }
/* bottom sheet: keep buttons clear of the home indicator / gesture bar */
.panel { padding-bottom: max(22px, env(safe-area-inset-bottom)); }
```
- `viewport-fit=cover` is required, otherwise the insets stay 0 ✅ (Chrome, MDN). Use `max()` so a device with no inset still gets normal padding 🔎 (WebKit).
- For a **fixed** bottom bar, Chrome advises `bottom: env(safe-area-inset-bottom, 0px)` and warns that padding with the inset on a fixed bar can cause layout thrashing ✅. Our add panel is `sticky` inside the page, so plain padding is fine.
- Home-screen (installed) web apps on iOS have reported inset bugs (`safe-area-inset-bottom` returning 0) 🔎. **Test on a real iPhone**, in Safari and installed.
- Chrome on Android 135+ draws edge-to-edge only on small screens ✅, so a bottom bar can sit behind the gesture bar. Always pad it.

## 3. Spacing
- **8 px grid** for components and spacing, **4 px grid** for text and icons (Material) 🔎.
- **Screen margins:** 16 px on a compact phone, 24 px from 600 px up (Material 3, quoted via SAP) 🔎. Our v2 uses 18 px; use 16.
- **Between tappable things:** 8 px minimum; 12 to 16 px between cards.
- **Inside a card:** 12 to 16 px; between sections 24 px.
- iOS gives no numeric margin on the page I read ✅ ("no additional considerations for iOS"); use the same 16 px.

## 4. Typography
| Rule | Value | Sure? |
|---|---|---|
| iOS default / minimum text | 17 pt / 11 pt | ✅ (Apple typography) |
| macOS default / minimum | 13 pt / 10 pt; macOS has no Dynamic Type | ✅ |
| Web body text | 16 px or more, line height 1.4 to 1.65 (1.5 is a safe default) | 🔎 |
| Line length | 50 to 75 characters on desktop (about `max-width: 66ch`), 30 to 50 on phone | 🔎 design sources, not primary research |
| Weights | Regular, Medium, Semibold, Bold; avoid Thin and Light | ✅ (Apple) |
| Text size settings | The user may scale text (iOS Dynamic Type up to the AX5 sizes, Android font scale). Keep layouts working: allow wrapping, stack side-by-side items vertically when text grows, keep the hierarchy | ✅ (Apple) |
| Our scale ⚠️ | Page title 28, section title 20 to 22, body 16, small 14, **never below 12** | ⚠️ |

**Use `rem`, not `px`, for text and spacing**, so that browser and OS text-size settings are honoured. Use at most two type families (we use Georgia for headings and system-ui for text).

## 5. Layout across screen sizes
| Width | Class | Layout | Margin |
|---|---|---|---|
| under 600 px | compact (phone, portrait) | one column, full-width cards, bottom sheet for adding | 16 |
| 600 to 839 | medium (large phone landscape, small tablet) | one column, centred, max about 640 px | 24 |
| 840 to 1199 | expanded (tablet landscape, small laptop) | **two panes**: week on the left, details or add form on the right | 24 |
| 1200 and up | large (desktop) | two panes with a centred max width (about 1100 px) | 24+ |

Breakpoints are Android's window size classes ✅ (compact under 600, medium 600 to 839, expanded 840 to 1199, large 1200 to 1599, extra-large from 1600). Apple does the same with compact and regular size classes, and says to decide by size class, not device or orientation ✅. Keep the same functions at every size; change how much is visible ✅ (Apple). A phone in landscape can be medium width with a small height, so two panes may not fit there ✅ (Android).

## 6. Desktop specifics
- **Pointer and keyboard:** every control reachable by Tab, with a visible focus ring (`:focus-visible`); never remove the outline without a replacement 🔎. Hover and focus are different states and both need a design 🔎.
- **Hover:** a light background change on cards and buttons. Never put essential information only in a hover.
- **Space:** use the extra width for a second pane, not for stretched cards. Show recipe details beside the week instead of a new screen; show "Add a meal" as a side panel or dialog.
- **Skip link** ("Skip to the week") as the first focusable item 🔎.
- **Don't** put important controls at the bottom edge of a desktop window; people move windows partly off-screen ✅ (Apple, macOS).
- **Window resize and split-screen** change the size class while the app runs ✅, so never decide by device type.

## 7. On-screen keyboard (needed later: people count, search)
Our three screens have no text input, so this does not apply yet. It will for the E03 people count. By default Chrome resizes only the visual viewport when the keyboard opens, so a bottom sheet can end up behind it; `interactive-widget=resizes-content` in the viewport meta changes that 🔎 (Chrome 108+, Firefox 132+, not Chrome on iOS). Safari support was not confirmed. Plan a real-device test.

## Sources
- Apple: [Layout](https://developer.apple.com/design/human-interface-guidelines/layout) ✅ · [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) ✅ · [Formatting content (44 pt)](https://developer.apple.com/design/tips) 🔎
- Android: [Edge-to-edge design](https://developer.android.com/design/ui/mobile/guides/layout-and-content/edge-to-edge) ✅ · [Window size classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes) ✅ · [Touch target size](https://support.google.com/accessibility/android/answer/7101858) 🔎 · [Desktop pointer interactions](https://developer.android.com/design/ui/desktop/guides/interaction/pointer-interactions) 🔎
- Web: [Chrome edge-to-edge](https://developer.chrome.com/docs/css-ui/edge-to-edge) ✅ · [MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) ✅ (partly) · [WebKit, Designing websites for iPhone X](https://webkit.org/?p=7929) 🔎 · [Chrome, viewport resize behavior](https://developer.chrome.com/blog/viewport-resize-behavior) 🔎
- WCAG: [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/understanding/target-size-minimum.html) 🔎 · [2.5.5 Target Size (Enhanced)](https://w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) 🔎
- Spacing and type: [Material 2 layout](https://m2.material.io/design/layout) 🔎 · [Baymard, line length](https://baymard.com/research-articles/line-length-readability) 🔎

**Not found:** exact Dynamic Island and gesture-area dimensions (no official page gives them), Apple's own numeric margins, a recommended desktop maximum content width, and iOS Safari support for `interactive-widget`.

## Where the prototype (v2) can improve
Measured in the browser on `prototype-v2.html`.

| # | Finding | Evidence | Fix | Priority |
|---|---|---|---|---|
| 1 | **No safe-area support.** The teal header and bottom sheet would sit under the Dynamic Island, status bar and home indicator on a real phone. | viewport meta has no `viewport-fit=cover`; no `env(safe-area-inset-*)` anywhere | Section 2 snippet | **High** |
| 2 | **Day pills are too small on common phones.** | Width 35 px at 320, 41 px at 360 (typical Android), 45 px at 390; gap 6 px. Fails 44 at 360 and 48 on Android; passes 44 only from about 390 | Two rows (4 + 3) or a horizontal scroll with 48 px pills below 400 px; gap 8 px | **High** |
| 3 | **Targets under 48 px for Android.** | Most controls are 44 to 46 px; neighbours are 6 to 8 px apart | Raise touch targets to 48 px, gaps to 8 px | Medium |
| 4 | **Text does not scale.** | 0 `rem` units; all sizes in px | Convert text and spacing to `rem`; test at 200% text | Medium |
| 5 | **Desktop is only a wider phone.** | "Desktop" mode stretches the same one-column layout to 780 px | Two-pane layout from 840 px (week left, details or add form right); max width | **High** for the desktop version |
| 6 | **No hover, no skip link, no keyboard shortcuts.** | no `:hover` rules | Hover states, skip link; shortcuts later | Medium |
| 7 | **Smallest text is 11 to 12 px.** | 1 element at 11 px, 14 at 12 px (chips, pill labels) | 12 px minimum, ideally 13 | Low |
| 8 | **Screen margin is 18 px** | Guideline says 16 (compact) and 24 (medium and up) | Margin tokens per size class | Low |
| 9 | **Full-height assumptions.** | `.app` has `min-height: 780px` | Use `100dvh`; no fixed heights | Low |
| 10 | **Landscape phone not designed.** | side insets and short height untested | Side-inset padding; single column below 840 px | Medium |
| 11 | **Keyboard and sheet untested.** | no inputs yet | Test when the people count (E03) arrives | Later |
| 12 | **Never tested on real devices.** | browser only | Test on an iPhone with a Dynamic Island, a small Android (360 px), a gesture-navigation Android, and a laptop | **High** |

## Applied in prototype-v3.html

WCAG rule applied: every touch target is at least 44 px (2.5.5 AAA), never below 24 px (2.5.8 AA), with 8 px between targets.

- Safe areas: `viewport-fit=cover` plus `env(safe-area-inset-*)` with `max()`. The toolbar can simulate iPhone (Dynamic Island) and Android (gesture bar). The simulated inset values are illustrative, not official.
- Targets: day pills 4+3 on narrow phones and 7 columns from about 390 px, all buttons at least 44 px, week arrows 44 px.
- Units in rem, so text scales (tested at 100/130/150/200%). Minimum text 12-13 px. Margins 16 px.
- Desktop: two panes (week left, add/details right). Tablet: single column with 24 px margins.
- Hover states only where hover exists, a "Skip to the week" link, a landscape rule.
- Tested: 276 state x width x text-size combinations, 0 issues.
- Not tested: real iPhone/Android devices, screen reader, landscape, keyboard (`interactive-widget`).

## Prototype v4 (Xtra visual style)

v4 keeps every v3 rule (44 px targets, 8 px gaps, safe areas, rem, two-pane desktop) and swaps the look for the Xtra app reference: teal actions, grey section bars, a day strip with state dots, bottom sheets for Add and Recipe details, a tab bar (reference chrome only) and illustrated empty states (empty week, empty day, no recipes). The primary teal is darkened to #276b64 so white text reaches about 6:1; the lighter reference teal #4ba59c is decorative only. Meal slots are not included: that is still an open decision (handoff Q22).
Tested: 216 combinations of state, width (phone, tablet, desktop) and text size (100, 150, 200%), 0 issues.
