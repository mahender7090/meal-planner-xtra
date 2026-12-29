---
title: "Meal Planner: architecture spine"
template: arch-spine
label: "Architecture Spine"
version: 1.0.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../initiative-meal-planner.md
  - ../../exercise/01-lean-business-case.md
  - ../../exercise/02-scope-and-requirements.md
  - ../../exercise/03-information-model.md
  - ../../exercise/data/README.md
---

# Meal Planner: architecture spine

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants)
- [Design paradigm and boundaries](#design-paradigm-and-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Consistency conventions](#consistency-conventions)
- [Stack](#stack)
- [Structural seed and operations](#structural-seed-and-operations)
- [Contract index](#contract-index)
- [Capability map](#capability-map)
- [Explicitly deferred decisions](#explicitly-deferred-decisions)
- [Open questions](#open-questions)

## Context and inherited invariants

Driving ticket: [initiative-meal-planner](../initiative-meal-planner.md). Lean standalone spine: one team, one simulated customer, no login, no production deployment.

| Ref | Handle | Bound that shapes architecture |
| --- | --- | --- |
| OKR-1 | Schedule 3 meals in 3 min | Passable 8 of 10. A save must feel immediate, so no slow round trips. |
| OKR-2 | Reopen and find a day in 30 s | Passable 9 of 10. The plan must reload exactly as saved. |
| OKR-3 | Repeat planning next week | Passable 4 of 10. Early signal only; no instrumentation is built. |
| INV-1, INV-2 | Reference, never copy; catalogue read-only | The plan stores only the recipe `@id`. |
| INV-3, INV-4 | Valid recipe only; date inside the week | Rejected on write, with a reason shown. |
| INV-5 | Saved means saved | A failed save leaves the last saved plan intact. |
| INV-6 | ISO week; Brussels "today" | One week implementation (AD-5). |
| INV-7, INV-10 | Change touches one entry; own identity per planned meal | Planned meals have their own ids. |
| INV-8, INV-9 | English UI, Dutch recipe content; text only | The BFF passes catalogue text through unchanged. |

No parent enterprise architecture exists and there is no codebase yet, so nothing is ratified from code.

## Design paradigm and boundaries

Paradigm: three thin layers with one-way dependencies. `mobile-app` calls `bff`, `bff` calls `backend`, and nothing calls upward. The backend is the only component that touches data.

```mermaid
flowchart LR
  M["mobile-app (React Native, Expo)"] -->|GraphQL over HTTP| B["bff (Fastify + Mercurius)"]
  B -->|HTTP JSON| K["backend (Fastify)"]
  K --> P[("plan store: SQLite")]
  K --> C[["recipe catalogue: read-only JSON-LD files"]]
```

| Component | Owns | Does not do |
| --- | --- | --- |
| backend/ | Catalogue reading, plan store, all validation (INV-3, 4, 5), ISO week logic, slot and snack rules | Screen-shaped responses |
| bff/ | GraphQL schema shaped for the screens; joins a planned meal to its recipe at read time (INV-1); maps backend errors to user messages | State, validation rules, week arithmetic |
| mobile-app/ | Screens, navigation, device clock (reads today), confirm prompts | Any storage of plans; any recipe or week logic |

Core entity ownership: the catalogue is owned by the supplied fixture (read-only). The meal plan and planned meals are owned by backend/. Auth and tenancy: none; the single simulated customer is the constant `demo-customer`. Telemetry hooks: none. KR1 and KR2 are measured by observing people, and KR3 needs a two-week pilot that is out of scope.

## Invariants and decisions

### AD-1 — Three components with a thin split [ADOPTED]

- **Binds:** all
- **Prevents:** the BFF turning into a second backend, or screens reaching data directly.
- **Rule:** The split above holds. The BFF is stateless. The backend alone reads the catalogue and writes the plan.
- **Why:** The stack is fixed by the team. For one customer, a thin split keeps three folders without three sets of business rules.

### AD-2 — Backend is the single authority for rules and data

- **Binds:** all
- **Prevents:** INV-3, INV-4 or the slot and snack rules being checked in two places and disagreeing.
- **Rule:** Every write is validated in backend/. The BFF and the app may pre-check for UX, but the backend's answer is final.
- **Why:** Rules in one place give the two epics one behaviour for add, move and remove.

### AD-3 — The BFF joins recipe details at read time

- **Binds:** all
- **Prevents:** recipe name, ingredients or steps being copied into the plan or cached in it (INV-1, INV-2).
- **Rule:** The backend returns planned meals as `{id, date, slot, recipeId}`. The BFF resolves `recipeId` to catalogue details on each request. The app never receives a stored copy.

### AD-4 — A planned meal is `{id, date, slot, recipeId}` and nothing else

- **Binds:** all
- **Prevents:** recipe data in the plan; two planned meals sharing an identity.
- **Rule:** Each planned meal gets its own generated id (INV-10). `recipeId` is the catalogue's `@id`. `slot` is one of `breakfast`, `lunch`, `dinner`, `snack`, and is mandatory (ticket decisions). The plan belongs to `demo-customer` and one ISO week.

### AD-5 — The backend computes weeks; the app sends only a date

- **Binds:** all
- **Prevents:** two ISO-week implementations disagreeing around 2026-W53 and 2027-W01 (INV-6, INV-4).
- **Rule:**
  - The app reads the device clock, formats today as `YYYY-MM-DD` in Europe/Brussels, and asks the backend for the week containing that date.
  - The backend returns the week id and its seven dates, Monday to Sunday.
  - Previous and next week are requested by week id from the backend. The demo week is never hard-coded.
  - Adds and moves send a date. The backend rejects any date outside the plan's week.
- **Why:** 1 to 3 January 2027 belong to 2026-W53. One implementation, with a unit test for that case, removes the risk.

### AD-6 — Plans are stored in SQLite through Node's built-in `node:sqlite`

- **Binds:** all
- **Prevents:** native-module installs on a locked-down laptop; half-written plans (INV-5).
- **Rule:** The backend persists plans in a single SQLite file under `backend/data/` (git-ignored). Each write is one transaction, so a failure leaves the last saved plan intact. If `node:sqlite` is not available on the team's Node version, fall back to a JSON file written by write-temp-then-rename, behind the same repository interface.
- **Why:** No extra package is needed, and storage survives a browser reload or app restart (R3).

### AD-7 — Errors are typed results, not exceptions

- **Binds:** all
- **Prevents:** the app parsing error strings, or a failed save appearing as saved (INV-5).
- **Rule:** Mutations return a payload with the saved item or a list of `userErrors` (`code`, English `message`). Only unexpected faults use GraphQL top-level errors. Confirm prompts (same-day repeat, remove) are a `needsConfirmation` result; the client resends with `confirmed: true`.

### AD-8 — The GraphQL schema file is the BFF contract

- **Binds:** all
- **Prevents:** the app and BFF drifting apart.
- **Rule:** `bff/schema.graphql` is written first and is canonical (schema-first). The app's operations are checked against it. Epic tech designs add to it and do not redefine it.

### AD-9 — One language, strict TypeScript, in all three components

- **Binds:** all
- **Prevents:** mixed JS and TS and untyped boundaries.
- **Rule:** TypeScript with `strict` on in bff/, backend/ and mobile-app/. Tests sit next to the code they cover (per AGENTS.md).

### AD-10 — Expo is the React Native shell, with a web target for demos

- **Binds:** all
- **Prevents:** a native toolchain being required on the laptop.
- **Rule:** The app is an Expo project run with Expo Go on a phone or `react-native-web` in a browser. Plans are stored server-side, so "restart" means reloading or relaunching against the same backend (R3). The BFF address comes from one config value, because a phone needs the laptop's network address.
- **Why:** The brief's restart test (same address, normal window) works in the browser, and a phone is a bonus. Confirmed by the team: the demo runs on both the browser and a phone with Expo Go. Native builds are not needed.
- **Consequences:**
  - The BFF listens on all network interfaces (not only localhost) so a phone on the same network can reach it.
  - The BFF allows cross-origin requests from the Expo web origin.
  - The app's BFF address is one setting. On web it is `localhost`; on a phone it is the laptop's network address.
  - The backend stays on localhost, because only the BFF calls it.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| Naming | Files `kebab-case.ts`; types `PascalCase`; GraphQL fields `camelCase`; enums as lowercase strings (`dinner`) in the backend and database; GraphQL enum values are uppercase (`DINNER`) and the BFF maps them. |
| IDs | Planned meal ids are UUID v4. Recipe references are the catalogue `@id`, unchanged. Week id is `YYYY-Www`, for example `2026-W53`. |
| Dates | Calendar dates travel as `YYYY-MM-DD`. No times are stored. "Today" is always computed in Europe/Brussels. |
| Language | UI text in English. Recipe text is shown exactly as the catalogue holds it, in Dutch. |
| Errors | Typed `userErrors` per AD-7. Codes are `UPPER_SNAKE` strings; messages are English. |
| Mutations | One planned meal per mutation. A change touches only that meal (INV-7). |
| Config | Ports, URLs and file paths come from environment variables with documented defaults. No secrets exist in this project. |
| Logging | One structured line per request; no personal data (there is none). |
| Tests | Next to the code. Unit tests for rules; one API test per mutation. [ASSUMPTION] |

## Stack

Versions marked **verified** were checked on the web on 2026-12-29. The rest are chosen here and resolved to the latest compatible release at install. Pin exact versions in each `package.json` and `package-lock.json`.

| Name | Version | Status |
| --- | --- | --- |
| Node.js | 26 LTS line; 26.15.1 is installed on the team PC (npm 11.21.3) | verified; `node:sqlite` smoke-tested on that install |
| TypeScript | current 5.x or newer | not verified |
| Fastify (backend and BFF) | current major | not verified; check at install |
| Mercurius (GraphQL on Fastify) | 16.x (16.14.3 reported 2026-12-15) | verified from one source |
| graphql (graphql-js) | current major supported by Mercurius | not verified |
| SQLite via `node:sqlite` | built into Node | availability to be confirmed (see Open questions) |
| Expo SDK | 58 (SDK 59 is in beta; stay on 58 until it is stable) | verified |
| React Native / React | 0.88 / 19.3, as set by Expo SDK 58 | verified |
| GraphQL client in the app | Apollo Client or urql, builder's choice | deferred |
| Test runner (backend, BFF) | Vitest | not verified |
| Test runner (app) | jest-expo with React Native Testing Library | not verified |

## Structural seed and operations

Deployment: local only. No production deployment is in scope. Each person runs the backend, the BFF and the app on their own machine.

```text
backend/    src/  (catalogue, plans, weeks, http)   data/ (git-ignored)   package.json
bff/        src/  schema.graphql  package.json
mobile-app/ src/  app.json  package.json
```

Each folder is an independent npm project. There is no shared workspace and no shared package. The only cross-component contract is HTTP JSON (backend to BFF) and `bff/schema.graphql` (BFF to app).

Catalogue: the backend reads `initiative-store/exercise/data/recipes/*.recipe.jsonld` at startup, and the path comes from config. It ignores `pending/`. Reading directly from `initiative-store/exercise/data/` is confirmed.

Operational envelope: one customer, 11 recipes, a handful of planned meals. No scaling, backup or cost rails are needed. Reliability comes from the INV-5 transaction rule.

Core entities (names and relationships only):

```mermaid
erDiagram
  MEAL_PLAN ||--o{ PLANNED_MEAL : contains
  PLANNED_MEAL }o--|| RECIPE : "references by @id"
```

Proposed commands, for the facilitator to add to AGENTS.md "Running and verifying". Each assumes `npm install` was run once in that folder. [ASSUMPTION: script names and ports are conventions to create when the folders are built]

| Folder | Run | Test | Default port |
| --- | --- | --- | --- |
| backend/ | `npm run dev` | `npm test` | 4001 |
| bff/ | `npm run dev` | `npm test` | 4000 |
| mobile-app/ | `npm start` (add `--web` for the browser) | `npm test` | Expo default |

Start order: backend, then BFF, then the app.

## Contract index

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| GraphQL schema (app to BFF) | draft | E01 (E02 adds move, remove, restore: [E02 tech design](../tickets/epic-change-your-mind/arch-epic-change-your-mind/arch-epic-change-your-mind.md#seam-1-graphql-additions-mobile-app-to-bff)) | `bff/schema.graphql`; first version in [the E01 tech design](../tickets/epic-plan-a-week/arch-epic-plan-a-week/arch-epic-plan-a-week.md#seam-1-graphql-mobile-app-to-bff) |
| Backend HTTP JSON (BFF to backend) | draft | E01 (E02 adds `PATCH`, `DELETE`, `PUT` on a meal: [E02 tech design](../tickets/epic-change-your-mind/arch-epic-change-your-mind/arch-epic-change-your-mind.md#seam-2-http-additions-bff-to-backend)) | [E01 tech design, Seam 2](../tickets/epic-plan-a-week/arch-epic-plan-a-week/arch-epic-plan-a-week.md#seam-2-http-json-bff-to-backend) |

## Capability map

| Capability | Epic | backend/ | bff/ | mobile-app/ | Governing decisions |
| --- | --- | --- | --- | --- | --- |
| CAP-1 Plan a week and find it again | E01 `epic-plan-a-week` | week lookup, add planned meal, list plan, catalogue read | week and plan queries, add mutation, recipe join | week view, recipe browse, add flow, meal detail | AD-2 to AD-8 |
| CAP-2 Change your mind | E02 `epic-change-your-mind` | move and remove | move and remove mutations | move and remove flows, confirm prompts | AD-2, AD-4, AD-7 |

## Explicitly deferred decisions

| Decision | Owner | Revisit when |
| --- | --- | --- |
| Exact GraphQL types, backend endpoints and payloads | E01 `arch-epic`, or the builder | E01 stories are built |
| SQLite table layout | E01 | first story that saves a meal |
| Same-day repeat and snack-limit rules in detail | E01 and E02 | stories that add or move a meal |
| App state management and navigation library | E01 | first screen is built |
| GraphQL client library | E01 | first query is built |
| Linting, formatting and CI | none yet | the team asks for it |
| KR3 instrumentation | out of scope | a pilot is planned |

## Open questions

- Resolved 2026-12-29: Node 26.15.1 is already installed on the team PC at `C:\Users\<user>\.local\node\node-v26.15.1-win-x64`, and `node:sqlite` works there. The JSON-file fallback in AD-6 is not needed on this PC. That folder is not on the default PATH, so a new terminal needs it added, or the commands must be run with the full path.
- Resolved 2026-12-29: the backend may read the catalogue straight from `initiative-store/exercise/data/recipes/`.
- Resolved 2026-12-29: the demo runs in a browser and on a phone with Expo Go (AD-10).
