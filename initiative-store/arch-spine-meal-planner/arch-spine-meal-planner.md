---
title: "Architecture Spine: Meal Planner (Plan my week)"
template: arch-spine
status: final
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - initiative-store/epic-plan-my-week/epic-plan-my-week.md
  - initiative-store/epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md
  - initiative-store/epic-plan-my-week/business-rule-decisions.md
  - initiative-store/exercise/03-information-model.md
  - initiative-store/exercise/data/README.md
---

# Architecture Spine: Meal Planner (Plan my week)

A lean build substrate for one small standalone app: an Expo React Native app in TypeScript, run first on the iOS simulator. It fixes only what two builders could get incompatibly wrong.

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants)
- [Design paradigm and boundaries](#design-paradigm-and-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Consistency conventions](#consistency-conventions)
- [Stack](#stack)
- [Structural seed and operations](#structural-seed-and-operations)
- [Capability map](#capability-map)
- [Explicitly deferred decisions](#explicitly-deferred-decisions)
- [Open questions](#open-questions)

## Context and inherited invariants

Driven by the standalone epic [Customers plan what to cook this week and find it again](../epic-plan-my-week/epic-plan-my-week.md) and its story [Plan a meal and find it again](../epic-plan-my-week/tickets/story-plan-a-meal-and-find-it-again.md) (S1, REQ-01 to REQ-14). The thin follow-on S2 (Change my mind, REQ-15 to REQ-17) is covered only where a seam must not block it. Rules and worked examples: [business-rule-decisions.md](../epic-plan-my-week/business-rule-decisions.md). Shared nouns: meal plan, planned meal, recipe ([information model](../exercise/03-information-model.md)).

| Inherited | Short handle | Binds the architecture how |
| --- | --- | --- |
| OKR-1 | Schedule three meals in under three minutes, 8 of 10 (Good) | The schedule flow stays short: pick a day, pick a recipe, save. Measured by observation, so no telemetry is built. |
| OKR-2 | Reopen and name a day's meal in 30 seconds, 9 of 10 (Good) | Saved meals are shown on the week view on open, with no extra step. |
| OKR-3 | Repeat planning (KR3) | Unowned and outside the exercise. |
| INV-1 | Details read, not copied | AD-2, AD-3 |
| INV-2 | Catalogue untouched | AD-2 |
| INV-3 | Failed save not shown as saved | AD-3 |
| INV-4 | ISO week, Brussels "today" | AD-4 |
| INV-5 | English screens, Dutch recipes | AD-7 |
| INV-6 | No source fetching | AD-7 |

No parent enterprise spine exists, and the repo has no code yet, so there are no brownfield conventions to ratify.

## Design paradigm and boundaries

**Paradigm:** a single on-device app with no server. A layered client where pure domain logic sits under thin React Native screens, and the two stores (catalogue, plan) hide behind small modules.

```mermaid
flowchart TD
  UI[Screens: week, recipe list, meal details] --> Ctl[Plan controller: save-once guard, result mapping]
  Ctl --> Dom[Domain: week and date rules, plan validation]
  Ctl --> PS[PlanStore interface]
  UI --> Cat[Catalogue module]
  Dom --> Cat
  PS --> AS[AsyncStorage adapter]
  Cat --> Gen[Generated catalogue data]
```

Dependency direction runs downward only. The domain layer imports nothing from React Native, Expo or storage.

| Boundary | Owns | Must not |
| --- | --- | --- |
| Catalogue module | The 11 recipes, lookup by `@id`, list by name | Write anything; expose `pending/`; fetch `isBasedOn` |
| Domain | ISO week and date maths, "today", validation of BR1, BR2 and the same-day duplicate rule | Touch storage or UI |
| PlanStore | Reading and writing the one plan document | Hold recipe details |
| Plan controller | Save-once guard, calling validate then store, returning a typed result | Render anything |
| Screens | Layout, English text, disabling Save | Contain rules |

**Core entity ownership:** planned meals are owned by PlanStore. Recipes are owned by the catalogue, and a planned meal refers to a recipe only by `@id`. There is no auth, tenancy or audit, because there is one simulated customer. **Telemetry:** none, because OKR-1 and OKR-2 are measured by observing people, not by app events.

## Invariants and decisions

### AD-1 — Expo managed app in TypeScript, in `mobile-app/` [ADOPTED]
- **Binds:** all
- **Prevents:** a bare React Native setup with hand-managed native projects, and plain JavaScript.
- **Rule:** the app is an Expo app with `strict` TypeScript in `mobile-app/`. The iOS simulator is the primary demo and verification target. Android is a stretch target.
- **Why:** the user chose Expo, React Native, TypeScript and the iOS simulator.

### AD-2 — Catalogue is bundled, read-only and generated from `recipes/*.recipe.jsonld` [ADOPTED]
- **Binds:** all
- **Prevents:** the planner changing a recipe (INV-2), listing `pending/` (REQ-03), and any runtime network use.
- **Rule:**
  - The only source is `initiative-store/exercise/data/recipes/*.recipe.jsonld`. A script run before start and test reads those files and emits one generated TypeScript or JSON module, which only the catalogue module imports.
  - The generated file is never edited by hand. A test asserts it holds 11 recipes and none from `pending/`.
  - Recipes are looked up by `@id` and shown by `name`.
- **Why:** Metro does not parse the `.jsonld` extension out of the box. Generating a module keeps one source of truth and avoids a custom Metro resolver for a single-team demo.

### AD-3 — Plans live in AsyncStorage behind a `PlanStore` interface, and a failed write is never shown as saved [ADOPTED]
- **Binds:** all
- **Prevents:** copying recipe details into the plan (INV-1), showing an unsaved meal as saved (INV-3), and screens calling AsyncStorage directly.
- **Rule:**
  - One AsyncStorage key holds one versioned JSON document containing a flat list of planned meals, each with `id`, `date` and `recipeId`. Nothing else about a recipe is stored.
  - A meal plan for a week is derived by filtering by date, not stored as a separate record.
  - On save the controller writes first. It updates what the screen shows only after the write resolves. On failure it leaves the last saved plan as it was and returns a failure result.
  - Tests inject a `PlanStore` that fails, to prove INV-3.
- **Why:** AsyncStorage survives an app quit and relaunch (REQ-12). The interface is what makes the failure test possible without breaking real storage.

### AD-4 — One date module owns "today", weeks and day identity [ADOPTED]
- **Binds:** all
- **Prevents:** week or day logic written twice, wrong year-week at New Year (2027-01-01 to 2027-01-03 belong to 2026-W53), and a hard-coded demo week.
- **Rule:**
  - A planned meal's date is a calendar date string `YYYY-MM-DD` with no time and no time zone.
  - "Today" comes from the device clock read in the Europe/Brussels time zone, through an injectable clock so tests can fix it.
  - The ISO year-week and its Monday to Sunday dates are computed by pure functions from the date string. The planner opens on the week containing today and steps one week back or forward.
- **Why:** INV-4. Storing plain dates removes time-zone drift from saved data. The device runtime's Brussels time-zone support is unverified (see Open questions).

### AD-5 — Business rules are pure functions in the domain layer
- **Binds:** all
- **Prevents:** BR1 (date inside the open week), BR2 (recipe in the catalogue) and the same-recipe-same-day rule being implemented differently on screen and in tests.
- **Rule:** validation takes the open week, the candidate date and recipe id, and the current planned meals. It returns either ok or a typed reason code, and screens map reason codes to English messages. A recipe planned on other days stays allowed (REQ-10).

### AD-6 — Save once is enforced twice
- **Binds:** S1
- **Prevents:** two meals from a fast double press (REQ-11).
- **Rule:** the Save button is disabled from the first press. The controller also ignores a second save while one is in flight. The same-day duplicate check stays as a backstop (decision 4 in the rule decisions).

### AD-7 — Language and source links
- **Binds:** all
- **Prevents:** Dutch UI strings, translated recipe content, and fetching a recipe source (INV-5, INV-6).
- **Rule:** all screen text comes from one English strings module. Recipe fields are rendered exactly as the catalogue holds them. `isBasedOn` may be shown as plain text and is never passed to `Linking` or fetched.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| Naming | Files `kebab-case.ts`. Types `PascalCase`. Planned meal field names `id`, `date`, `recipeId`. |
| Dates | `YYYY-MM-DD` strings. Weeks identified as `YYYY-Www` (for example `2027-W01`). |
| Recipe reference | The catalogue `@id` string, unchanged. |
| Planned meal id | Generated when saving, unique, opaque, never derived from the recipe or date. [ASSUMPTION: generated with Expo's crypto package, to be confirmed at scaffold.] |
| Errors | Domain and controller return typed result objects with a reason code. Only screens turn codes into text. |
| Tests | Domain and controller tests are plain Jest next to the code they cover. UI checks use the iOS simulator. |
| Strings | Only through the English strings module. |

## Stack

Verified against the npm registry and Expo's bundled module list on 2026-12-29. Install with `npx expo install` so Expo keeps compatible versions.

| Name | Version |
| --- | --- |
| Expo SDK (`expo`) | 58.1.5 |
| React Native | 0.88.2 (the SDK-58 pin, not the newer 0.89.1 on npm) |
| React | 19.3.0 |
| `@react-native-async-storage/async-storage` | 2.2.0 (the SDK-58 pin, not 3.2.1 on npm) |
| `jest-expo` | ~58.0.18 |
| `@testing-library/react-native` | 14.2.0 (latest on npm, compatibility to confirm at scaffold) |
| TypeScript | version Expo's template installs, `strict` on |
| Node (tooling) | 22.23.4 here, within Expo's required `^22.13.0` range |

Trade-off recorded under AD-1: React Native and Expo need npm installs that the locked-down laptop assumption warned about. npm reaches the registry from this machine, so the risk is accepted.

## Structural seed and operations

**Environments:** local development only. The app runs from `npx expo start` on the iOS simulator. No deployment, backend, cloud or backups, because the exercise excludes production deployment.

**Operational envelope:** one simulated customer, a handful of planned meals, and a fixed catalogue of 11 recipes. Storage size and speed are not constraints at this scale.

**Verification gates before the demo:**
- Jest passes for the date module, validation, controller and catalogue tests.
- On the iOS simulator, the S1 verify path runs: plan Pompoenrisotto on Tue 5 Jan 2027 by stepping weeks, fully kill and relaunch the app, return to 2027-W01 and open the meal.
- The failed-save and double-press cases from S1 pass.

**Directory scaffold:**

```text
mobile-app/
  app/ or src/screens/    screens (navigation choice deferred)
  src/domain/             date and week maths, validation
  src/catalogue/          catalogue module + generated data
  src/storage/            PlanStore interface + AsyncStorage adapter
  src/controller/         save-once guard, result mapping
  src/strings/            English strings
  scripts/                catalogue generator
```

```mermaid
erDiagram
  PLANNED_MEAL }o--|| RECIPE : "refers to by @id"
  PLANNED_MEAL { string id string date string recipeId }
  RECIPE { string id string name }
```

The planned meal is stored. The recipe lives only in the catalogue. A week's meal plan is derived.

## Capability map

| Story | Capability | Where it lives | Governing decisions |
| --- | --- | --- | --- |
| S1 | See and step between weeks (REQ-01, REQ-02, REQ-07) | Domain dates, week screen | AD-4 |
| S1 | Browse recipes (REQ-03) | Catalogue, recipe list screen | AD-2 |
| S1 | Schedule a meal and its rules (REQ-04 to REQ-06, REQ-08 to REQ-11) | Domain validation, controller, PlanStore | AD-3, AD-5, AD-6 |
| S1 | Return later and failed save (REQ-12, REQ-13) | PlanStore, AsyncStorage adapter | AD-3 |
| S1 | Recipe details (REQ-14) | Catalogue lookup, meal details screen | AD-2, AD-7 |
| S2 | Move and remove (REQ-15 to REQ-17) | Same PlanStore and domain validation | AD-3, AD-5 |

## Explicitly deferred decisions

| Deferred | Owner | Trigger to revisit |
| --- | --- | --- |
| Navigation library and screen layout (lean: Expo Router, three screens) | S1 builder, with Sally if UX is produced | Start of S1 build |
| Look and feel, accessibility, empty and error states | Sally (UX), else the S1 builder | Start of S1 build |
| Moving a meal to another week | Sofia, then S2 | Before refining S2 |
| Android as a target | Team | After S1 is verified on iOS |
| Planned meal id generation method | S1 builder | Scaffold |

## Open questions

- Resolved 2026-12-29: simulator runtimes iOS 16.2, 18.3, 26.2, 26.5, 27.0, 27.1 and 27.2 are installed, so the simulator itself is not a blocker. Still to confirm at scaffold: that the app launches on it. Fallback agreed with Rajneesh: if SDK 58 does not run, use the previous Expo SDK with its own pinned versions, and amend AD-1 and the Stack table.
- Does the Hermes `Intl` on iOS handle `Europe/Brussels` correctly around the New Year week? Who: Rajneesh, in the first date-module test (set today to 3 January 2027, expect 2026-W53). Needed by S1. Fallback agreed: a small hand-written Brussels offset rule inside the date module, with no change to other modules.
- Can a planned meal move to a different week? Who: Sofia. Needed by S2.
