---
title: "Meal Planner: High-Level Solution Design"
template: solution-design
version: 1.0.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
author: Anand (Architect, team santa)
sources:
  - initiative-store/exercise/01-lean-business-case.md
  - initiative-store/exercise/02-scope-and-requirements.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/04-business-rules.md
  - initiative-store/exercise/05-customer-journey.md
  - initiative-store/exercise/data/recipes/ (11 JSON-LD recipes)
---

# Meal Planner: High-Level Solution Design

> Very high-level draft, written before the PM and PO detail the stories. Items tagged `[ASSUMPTION: ...]` are not yet confirmed by the team.

## Table of Contents

- [Executive summary](#executive-summary)
- [Problem and constraints](#problem-and-constraints)
- [Options considered](#options-considered)
- [Proposed solution](#proposed-solution) (building blocks and numbered capabilities)
- [Integration and data flows](#integration-and-data-flows)
- [Operational and security posture](#operational-and-security-posture)
- [Rollout and risks](#rollout-and-risks)
- [Cost and effort](#cost-and-effort)
- [Open questions](#open-questions)

## Executive summary

A customer plans which recipe to cook on which day of an ISO week, leaves, and later finds the same plan. We propose a **browser-only single-page app**: no server, no installs, plan saved in the browser, recipes read from the bundled read-only catalogue. It is split into five blocks (UI, Planner logic, Week calendar, Plan store, Catalogue reader) so each can be built and tested alone. Eight numbered capabilities (C1 to C8) map to requirements R1 to R5. Slice 1 is C1 to C6 for one recipe on one date; C7 (move/remove) follows. `[ASSUMPTION: browser-only is acceptable]` is the main decision to confirm.

## Problem and constraints

**Problem:** Customers can find recipes but cannot decide and keep "what are we eating on Tuesday". The planner must show a week, schedule recipes, keep the plan, and show recipe details.

**Binding constraints (from the brief)**

| ID | Constraint | Source |
|---|---|---|
| K1 | "Today" is the device clock in Europe/Brussels. | R1 assumptions |
| K2 | Week = ISO year-week, Monday to Sunday (1 to 3 Jan 2027 are 2026-W53). | R1 assumptions |
| K3 | Demo week (4 Jan 2027) must not be hard-coded; previous/next week navigation required. | R1 assumptions |
| K4 | A planned meal stores a recipe `@id`, never a copy of the recipe. Details are read live from the catalogue. | R5, information model |
| K5 | Plan survives a full browser/app restart in a normal window (not incognito). | R3 |
| K6 | Screen text English; recipe content stays Dutch as supplied. | Language |
| K7 | Locked-down laptop: no installs beyond what is present. | Workstation |
| K8 | Invalid recipe or date is not saved and the customer is told; a failed save is never shown as saved; the last saved plan stays intact. | BR2, BR5, journey |

**Non-goals:** recipe authoring, generated plans, recommendations, allergy/nutrition advice, login, sharing, shopping lists, checkout, live recipe services, production deployment. Recipe source links are shown as text only, never fetched.

## Options considered

| Option | Strengths | Costs and risks | Fit with constraints |
|---|---|---|---|
| **0. Do nothing / paper note** | Zero effort. | Does not test the hypothesis; no demo. | Fails the brief. |
| **A. Browser-only SPA** (static files, browser storage) | No server or installs (K7); simplest restart story (K5); fastest first slice. | Plan lives in one browser on one device; clearing site data loses it; needs a way to serve or embed the catalogue. | Meets K1 to K8 `[ASSUMPTION]`. |
| **B. Local web app + backend** (`bff/`, `backend/`, file or SQLite) | Plan survives a cleared browser; matches repo folders; closer to a real product. | Needs a runtime (Node/Python) and a running process; more moving parts; install risk (K7). | Meets K5 more strongly, risks K7. |
| **C. Mobile app** (`mobile-app/`) | Native feel. | Tooling and signing blocked on a locked-down laptop; far out of proportion for one slice. | Fails K7. |

**Recommendation:** Option A. Keep the Plan store behind an interface so Option B can replace it later without touching the UI or planner logic.

## Proposed solution

### Building blocks

```mermaid
flowchart LR
  Customer([Customer]) --> UI

  subgraph Browser["Browser (single page app)"]
    UI["UI<br/>Week view · Recipe browser · Meal detail"]
    PL["Planner logic<br/>validate · schedule · move/remove"]
    CAL["Week calendar<br/>ISO weeks · Brussels today"]
    PS["Plan store<br/>save / load plan"]
    CR["Catalogue reader<br/>list · lookup by @id"]
    UI --> PL
    UI --> CR
    PL --> CAL
    PL --> PS
    PL --> CR
  end

  PS --> LS[("Browser storage<br/>plan only")]
  CR --> CAT[("Bundled catalogue<br/>11 recipes, read-only")]
```

| Block | Responsibility | Owns data | Does not |
|---|---|---|---|
| **UI** | Week view, recipe browser, planned-meal detail, messages. | Nothing persistent. | Contain rules or touch storage directly. |
| **Planner logic** | Enforce BR1 to BR6; create, move, remove planned meals; produce clear success/failure results. | Rules. | Know how storage works. |
| **Week calendar** | Today in Europe/Brussels; ISO week of a date; the 7 dates of a week; previous/next week. | Date rules (K1, K2). | Store anything. |
| **Plan store** | Save and load the plan; report save failures. Behind an interface so it can be swapped. | The meal plan (planned meals with recipe `@id`). | Hold recipe content (K4). |
| **Catalogue reader** | List recipes; look up one by `@id`; read-only. | Nothing (recipes are fixtures). | Write, or follow `isBasedOn` links. |

### Data ownership

| Data | Owner | Stored as |
|---|---|---|
| Recipe (`@id`, name, category, yield, ingredients, steps) | Catalogue (read-only) | Bundled JSON-LD, never modified |
| Meal plan (week, customer) | Plan store | Browser storage; one simulated customer |
| Planned meal (own id, date, recipe `@id`) | Plan store | Inside the plan; no recipe copy (K4) |

`[ASSUMPTION: one stable local id per planned meal, e.g. generated UUID, so the same recipe on two dates (BR4) stays two entries.]`

### Numbered capabilities

Capabilities are numbered so the PM, PO and developers can refer to them. Each maps to requirements and rules and to the blocks that deliver it.

| # | Capability | Requirement / rule | Blocks | Slice |
|---|---|---|---|---|
| **C1** | Show the 7 days of the open week with the meals planned on each (empty days allowed). | R1, BR3 | UI, Week calendar, Planner logic | 1 |
| **C2** | Open on the week containing today (Brussels); step to previous/next week. | R1, K1 to K3 | UI, Week calendar | 1 |
| **C3** | Browse the supplied recipes and select one. | R2 | UI, Catalogue reader | 1 |
| **C4** | Schedule the selected recipe on a date inside the open week; same recipe on several dates allowed. | R2, BR1, BR4 | UI, Planner logic, Plan store | 1 |
| **C5** | Save the plan and restore it on return to the same week, meals on the saved dates. | R3, BR5, K5 | Plan store, Planner logic | 1 |
| **C6** | Open a planned meal and see name, category, yield, ingredients and steps read live from the catalogue. | R5, K4 | UI, Catalogue reader | 1 |
| **C7** | Move or remove one planned meal without touching the recipe or other meals. | R4, BR6 | UI, Planner logic, Plan store | Next |
| **C8** | Validate and tell the customer: invalid recipe/date or failed save is not saved or shown as saved; last saved plan stays. | BR2, BR5, K8 | Planner logic, Plan store, UI | 1 |

```mermaid
flowchart TB
  subgraph S1["Slice 1: R1 to R3, R5"]
    C1[C1 Week view]
    C2[C2 Week navigation]
    C3[C3 Browse recipes]
    C4[C4 Schedule meal]
    C5[C5 Save and restore]
    C6[C6 Recipe details]
    C8[C8 Validation and feedback]
  end
  subgraph S2["Next slice: R4"]
    C7[C7 Move or remove]
  end
  C3 --> C4 --> C5
  C1 --> C6
  C8 -.guards.-> C4
  C5 --> C7
```

## Integration and data flows

**Happy path: schedule a meal and see it again (C2 to C6)**

```mermaid
sequenceDiagram
  actor U as Customer
  participant UI
  participant PL as Planner logic
  participant CR as Catalogue reader
  participant PS as Plan store

  U->>UI: open planner
  UI->>PL: week containing today
  PL->>PS: load plan for week
  PS-->>UI: planned meals (recipe @id + date)
  U->>UI: choose recipe, pick date, Save
  UI->>PL: schedule(recipe @id, date)
  PL->>CR: recipe exists?
  CR-->>PL: yes
  PL->>PL: date in open week? (BR1)
  PL->>PS: save planned meal
  PS-->>PL: saved
  PL-->>UI: success, updated week
  U->>UI: open planned meal
  UI->>CR: lookup by @id
  CR-->>UI: name, category, yield, ingredients, steps
```

**Failure paths (C8):** unknown recipe, date outside the week, or storage failure returns a clear message; nothing is shown as saved and the last saved plan stays intact. Pressing Save twice: not yet decided (see open questions).

**Consistency:** a single writer (the browser tab) and a single plan, so no distributed consistency issues. `[ASSUMPTION: two tabs open at once is out of scope for the demo.]`

## Operational and security posture

- **Auth / privacy:** none; one simulated customer, no personal data. Browser storage holds only recipe ids, dates and local ids.
- **Offline / outage:** runs with no network once loaded; no external calls (recipe source links are text only).
- **Telemetry:** none required for the demo. KR1 to KR3 are validated by observation, not instrumentation.
- **Abuse:** all input is a date and a catalogue id chosen from lists; still validate both (BR1, BR2) rather than trust the UI. Render recipe text as text, never as markup.
- **No AI/probabilistic components.**

## Rollout and risks

**Rollout:** demo build only; Slice 1 first, verified, then C7. No production deployment. Rollback is trivial: redeploy the previous static files; clearing site data resets the plan.

| # | Risk | Mitigation |
|---|---|---|
| T1 | Browsers block loading local JSON from `file://`, so the catalogue may not load by double-clicking `index.html`. | Embed the recipes in the app bundle, or serve the folder with a tool already present (e.g. Python is installed here). Decide before story 1. |
| T2 | ISO week/year errors around New Year (2026-W53). | Use a tested date routine; acceptance example on 1 to 3 Jan 2027. |
| T3 | Timezone: device clock vs Europe/Brussels near midnight. | Compute "today" explicitly in Europe/Brussels, never from raw UTC dates. |
| T4 | Browser storage cleared or incognito loses the plan. | State the restart rule in the demo; keep the Plan store swappable for Option B. |
| T5 | Rules decided silently by an agent (same-day duplicates, double save). | Leave as open questions for the analyst/PO; do not decide here. |

| Approver | Area | Status |
|---|---|---|
| Team santa architect (Anand) | Architecture | Draft |
| `[ASSUMPTION: PO / PM]` | Scope and capability list | Not yet reviewed |

## Cost and effort

Low. `[ASSUMPTION: a small team can build Slice 1 within the workshop.]` Main drivers: the week calendar rules (T2, T3), persistence and failure handling (C5, C8), and the recipe detail view (C6). No infrastructure or licence cost for Option A. Option B would add a runtime and a hosting question.

## Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | Confirm Option A (browser-only). Is the `bff/` + `backend/` layout expected? | Anand / facilitator | Before story 1 |
| Q2 | How is the catalogue loaded (embedded vs served), given T1? | Anand | Before story 1 |
| Q3 | Can a day hold more than one planned meal? Same recipe twice on one day? | Analyst / PO | Before C4 story |
| Q4 | Double Save: reject, ignore or add twice? | Analyst / PO | Before C4 story |
| Q5 | Is browser storage enough, or must the plan survive cleared site data? | PO | Before C5 story |
| Q6 | Who formally approves this design, if anyone? | Anand | Before sharing |
