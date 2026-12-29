---
title: "Plan My Week — Meal Planner: Architecture Spine"
template: arch-spine
version: 1.1.0
status: final
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../prd-meal-planner/prd-meal-planner.md
  - ../../exercise/02-scope-and-requirements.md
  - ../../exercise/03-information-model.md
  - ../../exercise/04-business-rules.md
  - ../../exercise/data/README.md
  - ../../../AGENTS.md
---

# Plan My Week — Meal Planner: Architecture Spine

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants): what the PRD already fixes
- [Coupling radar](#coupling-radar): what both epics must agree on
- [Design paradigm and boundaries](#design-paradigm-and-boundaries): three components, who owns what
- [Invariants and decisions](#invariants-and-decisions): AD-1 to AD-10
- [Consistency conventions](#consistency-conventions): names, dates, errors, tests
- [Stack](#stack): pinned versions
- [Structural seed and operations](#structural-seed-and-operations): how it runs, folders, entities
- [Contract index](#contract-index): the two shared contracts
- [Capability map](#capability-map): capability to module
- [Explicitly deferred decisions](#explicitly-deferred-decisions): what waits for each epic's design
- [Open questions](#open-questions): none open; OQ-7 and OQ-10 settled

## Context and inherited invariants

This spine is the build contract for the two epics in the [PRD](../prd-meal-planner/prd-meal-planner.md): Weekly Planner (E01) and Change Your Plans (E02). The initiative has no ticket file on the team branch yet; the PRD is the driving document. The product is greenfield: the repository holds no application code.

Inherited from the PRD, cited by handle and id and not restated:

| What | Ids | Bound that the architecture must clear |
| --- | --- | --- |
| First-use scheduling | OKR-1 | Passable 6/10, Good 8/10: three meals on different days within 3 minutes, unaided |
| Retrieval | OKR-2 | Passable 7/10, Good 9/10: find a day's meal within 30 seconds after reopening |
| Repeat planning | OKR-3 | Passable 2/10, Good 4/10 over a two-week pilot; not measured by this build |
| Counter-metric | Save-error rate | 0 meals lost or falsely shown as saved |
| Week boundary, catalogue-only reference, empty days, independent identity, no false saves, isolated edits | INV-1 to INV-6 | Binary; every epic inherits them |
| Shared nouns | Meal plan, Planned meal, Recipe | Mealplanner holds plans and planned meals; the bundled catalogue holds recipes |
| Seam | Recipe catalogue, `initiative-store/exercise/data/recipes/*.recipe.jsonld` | Read-only; looked up by `@id` at display time; `data/pending/` excluded |

Repository rules from [AGENTS.md](../../../AGENTS.md): code and tests live in the component folders `bff/`, `backend/` and `mobile-app/` at the repository root, with tests next to the code they cover.

## Coupling radar

Swept from the PRD's `Saved for this epic` notes. Each signal below reaches both epics, or both components, and is settled by the decision named.

| Signal | Why it is cross-cutting | Settled by |
| --- | --- | --- |
| ISO year-week math, including 2026-W53 | The screen, the BFF and the backend all handle weeks; E02 moves meals between dates | AD-6 |
| "Today" is the device clock in Europe/Brussels | The device is the browser; the backend validates dates | AD-6 |
| Restart means a full quit and reopen at the same address | Fixes where the record lives and how the app is served | AD-4, AD-9 |
| Planned-meal identity (INV-4), needed by E02 | E01 creates the identity that E02 moves and removes | AD-7 |
| Recipe detail is read live by `@id`, never copied | Storage, BFF and screen could each keep a copy | AD-5 |
| Locked-down laptop, prefer no installs | React Native needs more than `npm install` to run: a simulator/emulator or Expo Go/a Dev Client | AD-1 (Expo keeps this to `npx expo start` plus Expo Go/a Dev Client; no local Xcode or Android Studio install), AD-2 |
| Screen text English, recipe content Dutch as in the catalogue | Every screen | Conventions |
| The analyst's answers on several meals per day, same recipe twice, double Save (PRD OQ-1 to OQ-4) | They decide the create contract and a possible uniqueness rule | Deferred to E01's design |

## Design paradigm and boundaries

A hybrid mobile application (iOS and Android) in three components that follows the backend-for-frontend (BFF) pattern. The screen is a React Native (Expo) app that talks only to the BFF over HTTP. The BFF shapes responses for the screen and calls the backend. The backend is a layered service: HTTP routes call domain rules, and domain rules call storage and the catalogue.

| Component | Folder | Owns | Must not |
| --- | --- | --- | --- |
| Screen | `mobile-app/` | Rendering the week, the recipe browser, recipe detail, messages; reading today's date | Call the backend; read recipe files; compute week membership; hold the plan as its record |
| BFF | `bff/` | The only address the screen uses; screen-shaped endpoints that compose backend calls into one response per view | Hold a business rule; store or cache plan or recipe data; read recipe files; open the database; serve any web page or static bundle |
| Backend | `backend/` | Every business rule (INV-1 to INV-6), week math, the plan store, the recipe catalogue reader, a resource API for the BFF | Shape a response for one screen; call any outside network address; write to the catalogue files |

```mermaid
flowchart LR
    UI["mobile-app/ (React Native / Expo)"] -->|"HTTP /api"| BFF["bff/ (Express, screen-shaped)"]
    BFF -->|"HTTP /v1"| API["backend/ api (Express routes)"]
    API --> DOM["backend/ domain (rules, week math)"]
    DOM --> STO["backend/ storage (SQLite file)"]
    DOM --> CAT["backend/ catalogue (reads recipe files)"]
    CAT -.->|read only| FIX[("exercise/data/recipes")]
```

Dependencies point one way, left to right. The backend's domain layer imports no Express type and no SQL, so a rule is testable without a server or a database. The BFF and the backend share no code; they meet only at the backend API contract.

**Auth, tenancy, audit.** None. One simulated customer, held as a constant in backend configuration (AD-8).

**Telemetry.** The OKRs are measured by moderated tasks, not by the product. The backend logs one line per save, move or remove attempt with its outcome, so the save-error counter-metric can be counted after a session.

## Invariants and decisions
Every decision below clears the OKR bounds: with 11 recipes held in memory, a local SQLite file and one extra local HTTP hop through the BFF, each request completes far inside the 3-minute (OKR-1) and 30-second (OKR-2) task limits, so no decision trades against them.

### AD-1 — Framework stack

- **Binds:** all
- **Prevents:** components built on incompatible tools; a native toolchain install that blocks the team.
- **Rule:** The screen is React Native, built and run through Expo (managed workflow with a Dev Client, not the bare workflow). The BFF and the backend are each Express with TypeScript. Storage is SQLite. Versions are pinned in [Stack](#stack).
- **Why:** Chosen on 2026-12-29, superseding the initial React+Vite web pick, to match the hybrid-app direction (iOS and Android) UX's `DESIGN.md` had already assumed; confirmed with the PO. Expo over bare React Native specifically because it needs no Xcode or Android Studio install on the laptop that writes code: `npx expo start` plus Expo Go (or a prebuilt Dev Client) is enough to run and iterate, keeping the PRD's "no installs beyond what's already present" assumption largely intact. Cost accepted: any full native build beyond Expo Go/a Dev Client's sandbox runs through EAS Build (cloud), not a local Xcode/Android Studio install. Unlike the original web stack, this has not yet been confirmed hands-on against the team's actual laptops — see Explicitly deferred decisions.

### AD-2 — SQLite through the better-sqlite3 package

- **Binds:** all
- **Prevents:** two database libraries, or raw SQL scattered outside the storage module.
- **Rule:** The backend reaches SQLite only through the `better-sqlite3` npm package, and only from `backend/src/storage/`. No component uses `node:sqlite`.
- **Why:** Chosen by the architect on 2026-12-29 over Node's built-in `node:sqlite`, which is still marked experimental in Node 22. Cost accepted: `better-sqlite3` is a native addon, so `npm install` must fetch a prebuilt binary for each laptop's platform or compile one with a C++ toolchain; the architect confirmed on 2026-12-29 that installs work on every team laptop. The install and a query were tested on the architect's workstation.

### AD-3 — BFF pattern, three components

- **Binds:** all
- **Prevents:** business rules split between two servers, and a screen that depends on the backend's resource shapes.
- **Rule:** Code lives in `mobile-app/`, `bff/` and `backend/`. The screen calls only the BFF. The BFF calls only the backend. The BFF holds no business rule and no state: it composes backend calls into one response per screen view and forwards writes. The backend validates every write as if no BFF existed. `mobile-app/` holds a React Native (Expo) hybrid app for iOS and Android; it serves no web page and ships no browser bundle.
- **Why:** Chosen by the architect on 2026-12-29 over a two-component design. It matches the repository layout and lets the backend API stay screen-neutral. Cost accepted: a second server process, a second contract, and one more thing to start for the demo.

### AD-4 — The backend is the system of record

- **Binds:** all
- **Prevents:** a plan that lives in one browser profile or in BFF memory, and a screen that shows a meal the backend never stored.
- **Rule:** The backend stores every plan and planned meal in one SQLite file. The BFF keeps no plan or recipe data between requests. The screen keeps no plan in `localStorage` or any other browser store. The screen shows a planned meal as saved only after the backend's confirmation reaches it through the BFF (INV-5); the screen applies no optimistic update.

### AD-5 — The plan stores a recipe reference only

- **Binds:** all
- **Prevents:** recipe content copied into the plan, and two readers of the recipe files.
- **Rule:** A planned meal stores the recipe `@id` and no other recipe field. The database has no recipe table. The backend's catalogue module loads `*.recipe.jsonld` from the recipes folder at start, read-only, and is the only code that reads those files. The backend resolves recipe detail from the catalogue at the moment of each request. The BFF joins recipe names onto planned meals for a view by asking the backend each time.
- **Why:** PRD recipe detail lookup (CAP-4) and the brief's "storing is not showing".

### AD-6 — One implementation of dates and weeks

- **Binds:** all
- **Prevents:** two builders computing ISO weeks differently, most visibly at 2026-W53.
- **Rule:** A date is a calendar date string `YYYY-MM-DD` with no time and no zone. A week is an ISO year-week string `YYYY-Www`. One backend module owns the conversion between them and the Monday-to-Sunday range. For a requested week the backend returns that week's seven dates and the previous and next week keys; the BFF passes them on, and neither the BFF nor the screen computes any. The screen's only date logic is reading today's calendar date in the `Europe/Brussels` time zone and asking for the week that contains it.
- **Why:** PRD week boundary (INV-1); the demo week is reached by stepping, never hard-coded.

### AD-7 — Planned-meal identity is backend-generated and opaque

- **Binds:** all
- **Prevents:** an identity derived from date and recipe, which would break independent identity (INV-4) and E02's move.
- **Rule:** The backend assigns each planned meal a random UUID at creation. No component derives, parses or reuses that identity. A move changes the date and keeps the identity.

### AD-8 — One simulated customer, no login

- **Binds:** all
- **Prevents:** half-built authentication.
- **Rule:** The backend holds one customer identifier as a configuration constant and attaches it to every plan. The BFF sends no customer identifier. No component implements login, sessions or user management.

### AD-9 — One address for the customer

- **Binds:** all
- **Prevents:** a screen with ambiguous or drifting API targets across simulator, emulator, and device, and a restart check with an unclear address.
- **Rule:** The BFF serves only the API, at `http://localhost:3000`; every BFF route for the screen starts with `/api`. The backend listens on `http://localhost:3001`; every backend route starts with `/v1`, and only the BFF calls it. The screen reads the BFF's base URL from one Expo config value, `EXPO_PUBLIC_API_URL`, and no other code constructs it: `http://localhost:3000/api` for the iOS simulator, `http://10.0.2.2:3000/api` for the Android emulator, and the development machine's LAN address for a physical device running Expo Go or a Dev Client.

### AD-10 — Failures are explicit and leave the plan intact

- **Binds:** all
- **Prevents:** a failed write that half-changes the plan, and screens that each invent error handling.
- **Rule:** The backend runs each write in one database transaction. The backend and the BFF both return failures in the error envelope in [Consistency conventions](#consistency-conventions). The BFF passes a backend error on with its code and message unchanged, and returns `BACKEND_UNAVAILABLE` when the backend does not answer. After any failed write the screen shows the message and reloads the week.
- **Why:** PRD no false saves (INV-5), isolated edits (INV-6), and the zero save-error counter-metric.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| Shared nouns in code | `MealPlan`, `PlannedMeal`, `Recipe`, exactly as the PRD names them; no synonyms such as `Entry` or `Dish` |
| Files | TypeScript, `kebab-case.ts`; React components `PascalCase.tsx`; a test sits beside its file as `<name>.test.ts` |
| Dates and weeks | `YYYY-MM-DD` and `YYYY-Www` strings everywhere, in the API, the database and the screen (AD-6); no `Date` object crosses the API |
| Identity | Planned meal: UUID string (AD-7). Recipe: the catalogue `@id`, unchanged |
| API style | JSON over HTTP. BFF: `/api`, one endpoint per screen view or action. Backend: `/v1`, resource nouns in the plural. No request reaches an outside address |
| Error envelope | `{ "error": { "code": "<STABLE_CODE>", "message": "<English sentence for the customer>" } }` with a 4xx or 5xx status; codes are upper snake case and never renamed once used |
| Mutation | The backend validates every write against INV-1 to INV-6 before storing; the screen may pre-check for comfort, and neither the screen nor the BFF is ever the only guard |
| Language | Screen text and error messages in English; recipe name and content rendered exactly as the catalogue holds them |
| Recipe source | `isBasedOn` rendered as plain text, never as a link, and never requested |
| BFF and backend TypeScript | Run directly by Node 22 type stripping; erasable syntax only (no `enum`, no parameter properties, no namespaces) |
| Tests | Backend and BFF: Node's built-in test runner. Screen: Jest with the `jest-expo` preset. Domain rules are tested without HTTP or a database; the BFF is tested against a stubbed backend |
| Screen TypeScript | Compiled by Expo/Metro (standard React Native toolchain), not run via Node type stripping |
| Logging | Backend: one line per write attempt with time, action, outcome, and error code when failed. BFF: one line per failed backend call. No recipe content in either |
| Configuration | Ports, the backend address used by the BFF, the database file path and the recipes folder path come from environment variables with defaults; no secret exists in this product |

## Stack

Versions read from the npm registry on 2026-12-29, from this workstation, and from the Expo and React Native release notes on 2026-12-29 (Expo SDK 59 was in beta that day; SDK 58 is the latest stable, and is what is pinned here). The team pins them in `package.json` and commits `package-lock.json`.

| Name | Version | Where | Note |
| --- | --- | --- | --- |
| Node.js | 22.23.4 | all | Present on the workstation; better-sqlite3 13 needs 22 or later |
| TypeScript | 7.1.2 | all | Type checking only; the BFF and the backend run through Node type stripping; the screen compiles through Expo/Metro |
| React, React Native | 19.2.3 / 0.88.x | `mobile-app/` | Via Expo SDK 58 (pins the React Native version) |
| Expo SDK | 58.x | `mobile-app/` | Managed workflow with a Dev Client; `npx expo start` for local iteration, Expo Go or the Dev Client to run |
| Jest (`jest-expo` preset) | per Expo SDK 58 | `mobile-app/` | Screen tests |
| Express | 5.3.0 | `bff/`, `backend/` | With `@types/express` 5.0.6 |
| better-sqlite3 | 13.2.0 | `backend/` | Native addon that bundles SQLite 3.54.1 (AD-2) |
| Node test runner | built in | `bff/`, `backend/` | `supertest` 7.3.2 if a route test needs it |

## Structural seed and operations

**Environments.** One: a developer laptop. Production deployment is out of scope in the PRD. No backup, scaling or cost envelope applies; there is no metered dependency.

**Running.**

| Purpose | What runs |
| --- | --- |
| Development | The backend on port 3001, the BFF on port 3000 (API only), and `npx expo start` serving the app to a simulator, emulator, or Expo Go on a device on the same network |
| Demo and restart check | The backend on port 3001, the BFF on port 3000 (AD-9), and the Expo app (Dev Client or Expo Go) running against that address |
| Reset | Stop the backend and delete the database file |

**Data.** The database is one file, `backend/data/mealplanner.db`, created at first start and excluded from version control. The file is what makes a plan survive a full restart (PRD persisted plan, CAP-3).

**Pre-ship checks.** Backend, BFF and screen tests pass; the restart check is run by hand by fully quitting and relaunching the Expo app (simulator, emulator, or Dev Client) against the same BFF address; the week of 4 January 2027 is reached by stepping and shows 3 January 2027 in 2026-W53.

**Directory scaffold.**

```text
backend/
  package.json
  src/
    server.ts            start, /v1 mount
    api/                 Express routes; no rules here
    domain/              week math, plan rules (INV-1 to INV-6)
    catalogue/           the only reader of the recipe files
    storage/             better-sqlite3 access; the only SQL in the product
  data/                  database file, not in version control
bff/
  package.json
  src/
    server.ts            start, static files of the built screen, /api mount
    views/               one route per screen view or action
    backend-client.ts    the only code that calls the backend
mobile-app/
  package.json
  app.json              Expo config, including EXPO_PUBLIC_API_URL
  App.tsx
  src/                   React Native components and the BFF client
```

**Core entities.** Names and relationships only; columns belong to E01's design.

```mermaid
erDiagram
    CUSTOMER ||--o{ MEAL_PLAN : "one per week"
    MEAL_PLAN ||--o{ PLANNED_MEAL : contains
    RECIPE ||--o{ PLANNED_MEAL : "referenced by @id"
```

`MEAL_PLAN` and `PLANNED_MEAL` live in SQLite. `RECIPE` lives only in the catalogue files (AD-5). `CUSTOMER` is a constant (AD-8).

## Contract index

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| Backend API (`/v1`): plans, planned meals, recipes, weeks | Not written | E01 | To be created with E01's epic design; E02 extends it with move and remove |
| Screen API (`/api`) served by the BFF | Not written | E01 | To be created with E01's epic design, after the UX design names the views |

## Capability map

| Capability | Epic | Screen | BFF | Backend | Governing decisions |
| --- | --- | --- | --- | --- | --- |
| Weekly view and navigation (CAP-1) | E01 | Week view, previous and next | Week view endpoint: week dates plus planned meals with recipe names | `domain/` week math, `api/` week read | AD-3, AD-6, AD-9 |
| Browse and schedule (CAP-2) | E01 | Recipe browser, day selection, save | Recipe list endpoint; forwards the save | `catalogue/`, `domain/` plan rules | AD-4, AD-5, AD-7, AD-10 |
| Persisted plan (CAP-3) | E01 | None beyond reloading the week | None; holds no state | `storage/` | AD-2, AD-4 |
| Recipe detail lookup (CAP-4) | E01 | Recipe detail view | Planned-meal detail endpoint | `catalogue/` | AD-5 |
| Edit a planned meal (CAP-5) | E02 | Move and remove actions | Forwards move and remove | `domain/` plan rules, `storage/` | AD-7, AD-10 |

## Explicitly deferred decisions

| Deferred | Owner | Revisit when |
| --- | --- | --- |
| Endpoint lists of the backend API and the screen API, request and response payloads, error code list | E01 epic design | E01 design starts |
| Table columns, keys and indexes | E01 epic design | E01 design starts |
| Whether the database enforces one meal per day, or forbids the same recipe twice on one day | E01 epic design | The analyst answers PRD OQ-1 and OQ-2 |
| What a second Save of the same input does, including any idempotency key | E01 epic design | The analyst answers PRD OQ-3 and OQ-4 |
| Screen layout, the order of choosing recipe and day, component breakdown | UX design, then E01 epic design | UX work starts |
| Move and remove contract, including a move to a date in another week | E02 epic design | E01 (R1 to R3, R5) is verified |
| Device-level end-to-end tests (e.g. Detox or Maestro) | E01 epic design | The team asks for them |
| Confirm `npx expo start` plus Expo Go or a Dev Client actually runs on every team laptop with no blocked install | Architect | Before E01 design starts, at the first local run |

## Open questions

None open. Settled on 2026-12-29 by the architect:

- **OQ-7 — Installs on team laptops (re-settled 2026-12-29):** The screen stack changed from React+Vite (web) to React Native via Expo, at the PO's request, to match UX's hybrid-app assumption. `npm install` for the backend and BFF, including the `better-sqlite3` native addon, still works on every team laptop (AD-2 stands). For the screen, the plan is Expo Go or a Dev Client via `npx expo start`, with no local Xcode or Android Studio install; unlike the original web stack, this has not yet been confirmed hands-on against the team's actual laptops — tracked under Explicitly deferred decisions.
- **OQ-10 — Initiative ticket:** The Product Owner creates the initiative and epic tickets from the PRD now, so that stories can cite this spine.

The analyst's questions on several meals per day, the same recipe twice on one day and a double Save stay open in the [PRD](../prd-meal-planner/prd-meal-planner.md) (OQ-1 to OQ-5); the decisions that wait on them are listed under [Explicitly deferred decisions](#explicitly-deferred-decisions).
