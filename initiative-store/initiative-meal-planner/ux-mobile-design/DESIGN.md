---
title: "Meal Planner — Mobile Design System"
template: design-md
status: direction-chosen
created: "2026-12-29"
owner: Rajwinder Singh (UX Designer, team Unkbuut)
direction: "A — Fresh Market (chosen by Rajwinder Singh, 2026-12-29; B and C kept as alternates in visual-directions.html)"
platforms: "Hybrid app, one codebase, iOS + Android (framework not yet decided)"
sources: ["../prd-meal-planner/prd-meal-planner.md"]
---

# Design system — Fresh Market

Platform-neutral tokens: usable from React Native, Flutter or a Capacitor web view. Names are the contract; values may be mapped to the chosen stack.

## Colour

| Token | Value | Use |
|---|---|---|
| bg | #FAF6EE | Screen background |
| surface | #FFFFFF | Cards, sheets, tab bar |
| ink | #1F2A1F | Primary text (contrast on bg ≈ 14:1) |
| ink-muted | #6B7568 | Secondary text (≈ 4.6:1 on bg; never below 12 sp) |
| accent | #2F7D4F | Primary actions, selected state, today marker |
| on-accent | #FFFFFF | Text on accent (≈ 5.1:1) |
| line | #D9D2C0 | Dividers, dashed empty-day outline |
| danger | #B3261E | Error text/icons (always paired with an icon and words) |
| success | #2F7D4F | Same as accent; confirmation always has a check icon + words |

Dark mode: out of scope for first slice; direction C tokens are the starting point if added.

## Typography

System fonts, so each platform feels native and nothing needs installing: SF Pro on iOS, Roboto on Android. Respect OS text-size settings (Dynamic Type / font scale up to 200%; layouts must wrap, not truncate recipe names).

| Role | Size / weight |
|---|---|
| Screen title (week range) | 22 / 700 |
| Recipe title (detail) | 24 / 700 |
| Card title (planned meal, recipe row) | 15 / 600 |
| Body (ingredients, steps) | 16 / 400, line-height 1.5 |
| Caption (category, yield) | 12 / 400, ink-muted |

## Shape, spacing, elevation

- Spacing scale (dp): 4, 8, 12, 16, 24. Screen side padding 16.
- Radius: cards 16, sheets 20 (top corners), buttons and chips fully round (pill).
- Elevation: cards flat on cream with no shadow; sheet and FAB get a soft shadow only.
- Minimum touch target 48×48 dp (Android guideline; exceeds iOS 44 pt).

## Components

- **Week header**: eyebrow "2027 · Week 1", title "4 – 10 Jan", previous/next week buttons (48 dp).
- **Day row**: weekday + date at left; planned meal card(s) or an empty-day prompt at right. Today has a 2 dp accent outline.
- **Planned meal card**: recipe name (Dutch, as in catalogue, wraps to 3 lines), caption "Category · yield".
- **Empty-day prompt**: dashed outline, "Nothing planned · tap to add". Empty is a normal state, not an error (INV-3).
- **Recipe row**: thumbnail block, name, category and yield. The catalogue has no images, so thumbnails are a category-coloured tile with the category initial; no photos are assumed.
- **Category chips**: All, Hapje, Voorgerecht, Hoofdgerecht, Dessert. Single select.
- **Add-to-day sheet**: bottom sheet with recipe summary, day picker (only the 7 days of the open week, which enforces INV-1 by construction) and one primary button "Add to <Day>".
- **Primary button**: accent fill, pill, 48 dp tall. **FAB** "＋ Add meal" on the Week screen.
- **Toast / banner**: confirmation ("Added to Tuesday 5 Jan ✓") for 4 s; error banner is persistent until dismissed.
- **Bottom tabs**: Week, Recipes.

## Platform adaptation (one design, two feels)

| Concern | iOS | Android |
|---|---|---|
| Back | Swipe from left edge + "‹" in header | System back gesture/button |
| Sheet | Detent bottom sheet, drag handle | Material modal bottom sheet |
| Pickers | Native date wheel not needed: custom day chips | Same chips |
| Safe areas | Respect notch and home indicator | Respect gesture bar and status bar |
| Haptics | Light impact on save | Standard confirm vibration |

Same tokens on both; only navigation gestures, sheet behaviour and haptics follow the platform.

## Do / don't

- Do keep recipe text exactly as in the catalogue (Dutch); chrome text is English.
- Don't use colour alone to say anything: saved, error and today all carry an icon or words.
- Don't show a recipe source link: `isBasedOn` is attribution text only, shown as plain text if at all.
