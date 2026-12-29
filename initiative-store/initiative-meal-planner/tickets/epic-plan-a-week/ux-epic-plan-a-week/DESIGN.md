---
version: alpha
name: Meal Planner
description: Fresh, friendly, mobile-first planner for Xtra customers. Mood "B. Fresh market" (chosen 2026-12-29).
colors:
  surface: "#F6FAF4"
  card: "#FFFFFF"
  ink: "#17301F"
  ink-muted: "#5C7364"
  border: "#D3E3D2"
  primary: "#2F7D4F"
  on-primary: "#FFFFFF"
  error: "#B3261E"
  focus: "#1B5E3A"
typography:
  heading: { fontFamily: system-ui, fontSize: 18px, fontWeight: 700, lineHeight: 24px }
  body: { fontFamily: system-ui, fontSize: 16px, fontWeight: 400, lineHeight: 24px }
  label: { fontFamily: system-ui, fontSize: 12px, fontWeight: 600, lineHeight: 16px, letterSpacing: 0.06em }
rounded: { card: 16px, control: 16px }
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", rounded: "{rounded.control}", height: 48px }
  button-secondary: { backgroundColor: "{colors.card}", textColor: "{colors.ink}", rounded: "{rounded.control}", height: 48px }
  meal-card: { backgroundColor: "{colors.card}", textColor: "{colors.ink}", rounded: "{rounded.card}", padding: 12px }
  empty-slot: { backgroundColor: "{colors.surface}", textColor: "{colors.ink-muted}", rounded: "{rounded.card}", padding: 12px }
---

# Meal Planner design tokens

Standalone token spec: no parent design system or brand exists yet. Epic `epic-change-your-mind` inherits this file read-only. Mockups: [mood-options.html](mockups/mood-options.html), mood B.

## Overview
Light, clean and appetising, like a good supermarket app. Green primary, white cards, soft rounded corners. One action per screen, thumb-reachable at the bottom.

## Colors
- `{colors.surface}` is the page background; `{colors.card}` holds meals and sheets.
- `{colors.primary}` is for the one main action per screen and the selected day.
- `{colors.error}` is for messages that something was not saved. Pair it with an icon and text, never colour alone.
- `{colors.ink-muted}` is for slot labels and empty states.

## Typography
System font only (no downloads). Dutch recipe names show exactly as the catalogue holds them. Never truncate a recipe name to one line; wrap it.

## Layout
Mobile first, 360 px minimum width, 16 px side margins. Touch targets at least 44 px. On wider screens the content column stays centred at 480 px max.

## Shape
`{rounded.card}` for cards and sheets, `{rounded.control}` for buttons and day chips.

## Do / Don't
- Do keep one primary button per screen.
- Do not show recipe images (INV-9).
- Do not use `{colors.error}` for the repeat-recipe question. It is a question, not an error.
